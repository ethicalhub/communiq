"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { computeMatchesForUser } from "@/services/matchmaking/scorer";
import { createEventSchema } from "./schemas";

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function uniqueSlug(base: string): Promise<string> {
  const candidate = slugify(base);
  const existing = await db.event.findUnique({ where: { slug: candidate } });
  if (!existing) return candidate;
  return `${candidate}-${Date.now()}`;
}

export async function createEvent(formData: unknown) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return { error: "Not authenticated" };

  const profile = await db.profile.findUnique({
    where: { userId: session.user.id },
    select: { role: true },
  });
  if (profile?.role !== "ORGANIZER") return { error: "Only organizers can create events" };

  const parsed = createEventSchema.safeParse(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }

  const { topicIds, prompts, bannerUrl, startsAt, endsAt, ...rest } = parsed.data;
  const slug = await uniqueSlug(rest.title);

  const event = await db.event.create({
    data: {
      ...rest,
      slug,
      bannerUrl: bannerUrl || null,
      startsAt: new Date(startsAt),
      endsAt: new Date(endsAt),
      organizerId: session.user.id,
      status: "UPCOMING",
      topics: {
        create: topicIds.map((interestId) => ({ interestId })),
      },
      prompts: prompts?.filter(Boolean).length
        ? {
            create: prompts
              .filter(Boolean)
              .map((prompt, order) => ({ prompt, order })),
          }
        : undefined,
      members: {
        create: { userId: session.user.id },
      },
    },
  });

  return { slug: event.slug };
}

export async function joinEvent(eventId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return { error: "Not authenticated" };

  const existing = await db.eventMember.findUnique({
    where: { eventId_userId: { eventId, userId: session.user.id } },
  });
  if (existing) return { success: true, alreadyMember: true };

  await db.eventMember.create({
    data: { eventId, userId: session.user.id },
  });

  await db.engagementEvent.create({
    data: {
      userId: session.user.id,
      action: "EVENT_JOIN",
      entityType: "event",
      entityId: eventId,
      weight: 1.0,
    },
  });

  // Fire-and-forget — don't block the join response
  computeMatchesForUser(session.user.id).catch(() => {});

  return { success: true };
}
