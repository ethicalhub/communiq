import { db } from "@/lib/db";

type Signal = {
  type: string;
  weight: number;
  description: string;
};

const WEIGHTS = {
  SHARED_EVENT: 10,
  SHARED_INTEREST: 6,
  SHARED_DISCUSSION: 4,
  TOPIC_SIMILARITY: 3,
  ENGAGEMENT_SIMILARITY: 2,
};

async function computeSignals(sourceId: string, targetId: string): Promise<Signal[]> {
  const signals: Signal[] = [];

  // Shared events
  const [sourceEvents, targetEvents] = await Promise.all([
    db.eventMember.findMany({ where: { userId: sourceId }, select: { eventId: true } }),
    db.eventMember.findMany({ where: { userId: targetId }, select: { eventId: true } }),
  ]);
  const sourceEventIds = new Set(sourceEvents.map((e) => e.eventId));
  const sharedEvents = targetEvents.filter((e) => sourceEventIds.has(e.eventId));
  if (sharedEvents.length > 0) {
    signals.push({
      type: "SHARED_EVENT",
      weight: WEIGHTS.SHARED_EVENT * Math.min(sharedEvents.length, 3),
      description: `Both attended ${sharedEvents.length} event${sharedEvents.length > 1 ? "s" : ""}`,
    });
  }

  // Shared interests
  const [sourceInterests, targetInterests] = await Promise.all([
    db.userInterest.findMany({ where: { userId: sourceId }, select: { interestId: true } }),
    db.userInterest.findMany({ where: { userId: targetId }, select: { interestId: true } }),
  ]);
  const sourceInterestIds = new Set(sourceInterests.map((i) => i.interestId));
  const sharedInterests = targetInterests.filter((i) => sourceInterestIds.has(i.interestId));
  if (sharedInterests.length > 0) {
    signals.push({
      type: "SHARED_INTEREST",
      weight: WEIGHTS.SHARED_INTEREST * Math.min(sharedInterests.length, 5),
      description: `${sharedInterests.length} shared interest${sharedInterests.length > 1 ? "s" : ""}`,
    });
  }

  // Shared discussions
  const [sourceDPosts, targetDPosts] = await Promise.all([
    db.discussionPost.findMany({
      where: { authorId: sourceId },
      select: { discussionId: true },
      distinct: ["discussionId"],
    }),
    db.discussionPost.findMany({
      where: { authorId: targetId },
      select: { discussionId: true },
      distinct: ["discussionId"],
    }),
  ]);
  const sourceDiscIds = new Set(sourceDPosts.map((p) => p.discussionId));
  const sharedDiscussions = targetDPosts.filter((p) => sourceDiscIds.has(p.discussionId));
  if (sharedDiscussions.length > 0) {
    signals.push({
      type: "SHARED_DISCUSSION",
      weight: WEIGHTS.SHARED_DISCUSSION * Math.min(sharedDiscussions.length, 4),
      description: `Both active in ${sharedDiscussions.length} discussion${sharedDiscussions.length > 1 ? "s" : ""}`,
    });
  }

  return signals;
}

function totalScore(signals: Signal[]): number {
  const raw = signals.reduce((sum, s) => sum + s.weight, 0);
  return Math.min(Math.round(raw), 100);
}

function buildExplanation(signals: Signal[]): string {
  if (signals.length === 0) return "New connection — start a conversation!";
  return signals
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 2)
    .map((s) => s.description)
    .join(" · ");
}

export async function computeMatchesForUser(userId: string) {
  // Get all co-attendees from shared events
  const userEvents = await db.eventMember.findMany({
    where: { userId },
    select: { eventId: true },
  });
  if (userEvents.length === 0) return;

  const eventIds = userEvents.map((e) => e.eventId);
  const coAttendees = await db.eventMember.findMany({
    where: { eventId: { in: eventIds }, NOT: { userId } },
    select: { userId: true },
    distinct: ["userId"],
  });

  const targetIds = coAttendees.map((a) => a.userId);

  for (const targetId of targetIds) {
    const signals = await computeSignals(userId, targetId);
    if (signals.length === 0) continue;

    const score = totalScore(signals);
    const explanation = buildExplanation(signals);

    const matchScore = await db.matchScore.upsert({
      where: { sourceUserId_targetUserId: { sourceUserId: userId, targetUserId: targetId } },
      create: {
        sourceUserId: userId,
        targetUserId: targetId,
        score,
        explanation,
        signalBreakdown: signals,
      },
      update: {
        score,
        explanation,
        signalBreakdown: signals,
        updatedAt: new Date(),
      },
    });

    // Upsert reasons
    await db.matchReason.deleteMany({ where: { matchScoreId: matchScore.id } });
    await db.matchReason.createMany({
      data: signals.map((s) => ({
        matchScoreId: matchScore.id,
        signalType: s.type as never,
        weight: s.weight,
        description: s.description,
      })),
    });
  }
}
