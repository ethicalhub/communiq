/**
 * Demo seed — upgrades the first user to ORGANIZER and creates 3 sample events
 * with topics, prompts, discussions, and a second demo attendee.
 *
 * Run: bun src/db/seed-demo.ts
 */

import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { randomBytes } from "crypto";
import "dotenv/config";

function cuid() {
  return randomBytes(16).toString("base64url").slice(0, 24);
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const db = new PrismaClient({ adapter });

// ── helpers ──────────────────────────────────────────────────────────────────

function slug(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .trim();
}

function daysFromNow(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
}

// ── interest IDs we'll reference (from the seed-interests run) ──────────────

async function getInterestIds(names: string[]): Promise<string[]> {
  const rows = await db.interest.findMany({
    where: { name: { in: names } },
    select: { id: true, name: true },
  });
  const map = Object.fromEntries(rows.map((r) => [r.name, r.id]));
  return names.map((n) => map[n]).filter(Boolean);
}

// ── main ─────────────────────────────────────────────────────────────────────

async function main() {
  // 1. Find the first real user
  const organizer = await db.user.findFirst({ orderBy: { createdAt: "asc" } });
  if (!organizer) {
    console.error("No users found. Sign up first, then run this script.");
    process.exit(1);
  }
  console.log(`Using organizer: ${organizer.name} (${organizer.email})`);

  // 2. Upgrade their profile to ORGANIZER
  await db.profile.upsert({
    where: { userId: organizer.id },
    create: {
      userId: organizer.id,
      role: "ORGANIZER",
      title: "Founder",
      company: "Communiq Labs",
      bio: "Building communities worth belonging to.",
      location: "San Francisco, CA",
      onboardingCompleted: true,
    },
    update: {
      role: "ORGANIZER",
      title: "Founder",
      company: "Communiq Labs",
      bio: "Building communities worth belonging to.",
      location: "San Francisco, CA",
      onboardingCompleted: true,
    },
  });
  console.log("✓ Upgraded to ORGANIZER");

  // 3. Seed organizer's interests
  const organizerInterestNames = [
    "Artificial Intelligence",
    "Product Management",
    "Community Building",
    "Startups",
    "Full-stack Development",
  ];
  const organizerInterestIds = await getInterestIds(organizerInterestNames);
  await db.userInterest.deleteMany({ where: { userId: organizer.id } });
  await db.userInterest.createMany({
    data: organizerInterestIds.map((interestId) => ({ userId: organizer.id, interestId })),
    skipDuplicates: true,
  });
  console.log(`✓ Set ${organizerInterestIds.length} interests for organizer`);

  // 4. Create a second demo user (attendee)
  const attendee = await db.user.upsert({
    where: { email: "alex.demo@communiq.app" },
    create: {
      id: cuid(),
      name: "Alex Rivera",
      email: "alex.demo@communiq.app",
      emailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    update: {},
  });
  await db.profile.upsert({
    where: { userId: attendee.id },
    create: {
      userId: attendee.id,
      role: "ATTENDEE",
      title: "Senior Product Manager",
      company: "Horizon Tech",
      bio: "PM obsessed with developer tooling and AI-native products. Always looking for the next great co-founder.",
      location: "New York, NY",
      networkingGoals: "Find engineers who want to build AI-first products",
      learningFocus: "Scaling PLG motions and LLM product strategy",
      onboardingCompleted: true,
    },
    update: {},
  });

  const attendeeInterestIds = await getInterestIds([
    "Artificial Intelligence",
    "Product Management",
    "Product-led Growth",
    "Large Language Models",
    "Community Building",
    "Startups",
  ]);
  await db.userInterest.deleteMany({ where: { userId: attendee.id } });
  await db.userInterest.createMany({
    data: attendeeInterestIds.map((interestId) => ({ userId: attendee.id, interestId })),
    skipDuplicates: true,
  });
  console.log(`✓ Created demo attendee: ${attendee.name}`);

  // 3rd demo user — speaker
  const speaker = await db.user.upsert({
    where: { email: "priya.demo@communiq.app" },
    create: {
      id: cuid(),
      name: "Priya Mehta",
      email: "priya.demo@communiq.app",
      emailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    update: {},
  });
  await db.profile.upsert({
    where: { userId: speaker.id },
    create: {
      userId: speaker.id,
      role: "SPEAKER",
      title: "ML Engineer",
      company: "DeepScale AI",
      bio: "Turning research papers into production systems. LLMs, RAG, and multimodal models.",
      location: "Austin, TX",
      onboardingCompleted: true,
    },
    update: {},
  });
  const speakerInterestIds = await getInterestIds([
    "Large Language Models",
    "Machine Learning",
    "MLOps",
    "Generative AI",
    "Systems Design",
    "Backend Engineering",
  ]);
  await db.userInterest.deleteMany({ where: { userId: speaker.id } });
  await db.userInterest.createMany({
    data: speakerInterestIds.map((interestId) => ({ userId: speaker.id, interestId })),
    skipDuplicates: true,
  });
  console.log(`✓ Created demo speaker: ${speaker.name}`);

  // ── Events ────────────────────────────────────────────────────────────────

  // Event 1: AI Builders Summit (upcoming, public)
  const aiTopicIds = await getInterestIds([
    "Artificial Intelligence",
    "Large Language Models",
    "Generative AI",
    "Product Management",
    "MLOps",
  ]);
  const event1Slug = "ai-builders-summit-2026";
  const event1 = await db.event.upsert({
    where: { slug: event1Slug },
    create: {
      slug: event1Slug,
      title: "AI Builders Summit 2026",
      description:
        "Two days of deep dives into building production-grade AI products. Practitioners only — no buzzwords, no fluff. We'll cover LLM architectures, RAG pipelines, evals, product strategy, and the messy reality of shipping AI to real users.\n\nExpect small-group breakouts, live demos, and unscheduled hallway conversations that become your next collaboration.",
      category: "Summit",
      bannerUrl: null,
      status: "UPCOMING",
      startsAt: daysFromNow(14),
      endsAt: daysFromNow(15),
      timezone: "America/Los_Angeles",
      isPublic: true,
      networkingIntent:
        "Connect engineers building LLM apps with PMs who know how to ship them — and investors who want to fund the best ones.",
      communityGoals:
        "Become the reference community for serious AI practitioners. No hype, only signal.",
      organizerId: organizer.id,
      topics: {
        create: aiTopicIds.map((interestId) => ({ interestId })),
      },
      prompts: {
        create: [
          { prompt: "What's the hardest engineering problem you've solved with LLMs?", order: 0 },
          { prompt: "What eval framework are you using, and do you actually trust it?", order: 1 },
          { prompt: "Which AI product released in the last 6 months impressed you most, and why?", order: 2 },
        ],
      },
      members: {
        create: [
          { userId: organizer.id },
          { userId: attendee.id },
          { userId: speaker.id },
        ],
      },
    },
    update: {},
  });
  console.log(`✓ Event: ${event1.title}`);

  // Event 2: Product-led Growth Intensive (live)
  const plgTopicIds = await getInterestIds([
    "Product Management",
    "Product-led Growth",
    "Product Strategy",
    "Growth",
    "Startups",
    "B2B SaaS",
  ]);
  const event2Slug = "plg-intensive-2026";
  const event2 = await db.event.upsert({
    where: { slug: event2Slug },
    create: {
      slug: event2Slug,
      title: "PLG Intensive 2026",
      description:
        "A one-day workshop for B2B SaaS founders and PMs who want to master product-led growth. We'll tear apart real products, run live experiments, and build your PLG playbook from scratch.\n\nSmall cohort — max 40 people. Every attendee gets a 20-minute hot seat.",
      category: "Workshop",
      bannerUrl: null,
      status: "LIVE",
      startsAt: daysFromNow(-1),
      endsAt: daysFromNow(0),
      timezone: "America/New_York",
      isPublic: true,
      networkingIntent: "Match founders with growth advisors and PMs with complementary skill sets.",
      communityGoals: "Leave with an actionable PLG experiment backlog and at least two accountability partners.",
      organizerId: organizer.id,
      topics: {
        create: plgTopicIds.map((interestId) => ({ interestId })),
      },
      prompts: {
        create: [
          { prompt: "What's your biggest PLG bottleneck right now — activation, retention, or expansion?", order: 0 },
          { prompt: "Share one growth experiment that surprised you with its results.", order: 1 },
        ],
      },
      members: {
        create: [
          { userId: organizer.id },
          { userId: attendee.id },
        ],
      },
    },
    update: {},
  });
  console.log(`✓ Event: ${event2.title}`);

  // Event 3: Design Systems Community (past)
  const dsTopicIds = await getInterestIds([
    "Design Systems",
    "UX Design",
    "Frontend Engineering",
    "TypeScript",
    "Accessibility",
  ]);
  const event3Slug = "design-systems-community-q1-2026";
  const event3 = await db.event.upsert({
    where: { slug: event3Slug },
    create: {
      slug: event3Slug,
      title: "Design Systems Community — Q1 2026",
      description:
        "A quarterly gathering for design system practitioners. Tokens, component APIs, multi-brand theming, docs-as-code — we cover the full stack from Figma to production.",
      category: "Meetup",
      bannerUrl: null,
      status: "COMPLETED",
      startsAt: daysFromNow(-30),
      endsAt: daysFromNow(-30),
      timezone: "UTC",
      isPublic: true,
      networkingIntent: "Connect designers and engineers who own the design system at their company.",
      communityGoals: "Share tokens-to-code workflows and component API patterns.",
      organizerId: organizer.id,
      topics: {
        create: dsTopicIds.map((interestId) => ({ interestId })),
      },
      prompts: {
        create: [
          { prompt: "What's one component you've built that you're genuinely proud of?", order: 0 },
          { prompt: "How do you handle dark mode and theming in your system?", order: 1 },
        ],
      },
      members: {
        create: [
          { userId: organizer.id },
          { userId: speaker.id },
        ],
      },
    },
    update: {},
  });
  console.log(`✓ Event: ${event3.title}`);

  // ── Discussions ───────────────────────────────────────────────────────────

  // Discussion on event 1
  const disc1 = await db.discussion.upsert({
    where: { id: "demo-disc-1" },
    create: {
      id: "demo-disc-1",
      eventId: event1.id,
      authorId: attendee.id,
      title: "Which eval framework are you using in production?",
      isQuestion: true,
    },
    update: {},
  });

  // Check if posts exist before creating
  const existingPost = await db.discussionPost.findFirst({
    where: { discussionId: disc1.id, authorId: attendee.id },
  });

  if (!existingPost) {
    const post1 = await db.discussionPost.create({
      data: {
        discussionId: disc1.id,
        authorId: attendee.id,
        content:
          "We've been using a mix of LLM-as-judge and hardcoded unit evals, but I'm not confident either is catching real regressions. Curious what the room is doing — especially for open-ended generation tasks.",
      },
    });
    await db.discussionPost.create({
      data: {
        discussionId: disc1.id,
        authorId: speaker.id,
        parentId: post1.id,
        content:
          "We moved away from LLM-as-judge for anything latency-sensitive. The variance was too high. Now we do deterministic evals for anything we can spec, and use human preference scoring (small panel, weekly) for the rest. Expensive but the only thing we actually trust.",
      },
    });
    await db.discussionPost.create({
      data: {
        discussionId: disc1.id,
        authorId: organizer.id,
        parentId: post1.id,
        content:
          "Braintrust has been good for us — mainly because the dataset management and version control story is solid. The eval library itself is fine. Worth trying if you haven't.",
      },
    });
  }

  // Pinned discussion on event 1
  await db.discussion.upsert({
    where: { id: "demo-disc-2" },
    create: {
      id: "demo-disc-2",
      eventId: event1.id,
      authorId: organizer.id,
      title: "Welcome + how to get the most out of this community",
      isPinned: true,
    },
    update: {},
  });

  // Discussion on event 2
  const disc3 = await db.discussion.upsert({
    where: { id: "demo-disc-3" },
    create: {
      id: "demo-disc-3",
      eventId: event2.id,
      authorId: attendee.id,
      title: "PLG bottleneck: activation or retention — which are you fighting?",
      isQuestion: true,
    },
    update: {},
  });

  const existingDisc3Post = await db.discussionPost.findFirst({ where: { discussionId: disc3.id } });
  if (!existingDisc3Post) {
    await db.discussionPost.create({
      data: {
        discussionId: disc3.id,
        authorId: attendee.id,
        content:
          "For us it's activation by a mile. Users sign up, poke around for 20 minutes, never come back. We've done onboarding flows, tooltips, empty-state CTAs — nothing moves the needle past ~18% day-7 retention. Would love to hear what actually worked for others.",
      },
    });
  }

  console.log("✓ Seeded discussions and posts");

  // ── Match scores ──────────────────────────────────────────────────────────

  // organizer ↔ attendee (high match — same events + shared interests)
  const orgAttendeeMatch = await db.matchScore.upsert({
    where: { sourceUserId_targetUserId: { sourceUserId: organizer.id, targetUserId: attendee.id } },
    create: {
      sourceUserId: organizer.id,
      targetUserId: attendee.id,
      score: 82,
      explanation: "Both attended 2 events · 5 shared interests",
      suggestedOpener:
        "Hey Alex — looks like we're both at AI Builders Summit. I saw your question about eval frameworks and had similar frustrations. Worth comparing notes over coffee?",
      signalBreakdown: [
        { type: "SHARED_EVENT", weight: 20, description: "Both attended 2 events" },
        { type: "SHARED_INTEREST", weight: 30, description: "5 shared interests" },
        { type: "SHARED_DISCUSSION", weight: 4, description: "Both active in 1 discussion" },
      ],
      reasons: {
        create: [
          { signalType: "SHARED_EVENT", weight: 20, description: "Both attended 2 events" },
          { signalType: "SHARED_INTEREST", weight: 30, description: "5 shared interests" },
          { signalType: "SHARED_DISCUSSION", weight: 4, description: "Both active in 1 discussion" },
        ],
      },
    },
    update: {},
  });

  // organizer ↔ speaker
  await db.matchScore.upsert({
    where: { sourceUserId_targetUserId: { sourceUserId: organizer.id, targetUserId: speaker.id } },
    create: {
      sourceUserId: organizer.id,
      targetUserId: speaker.id,
      score: 71,
      explanation: "Both attended 2 events · 2 shared interests",
      suggestedOpener:
        "Hi Priya — your background in LLM infra at DeepScale is exactly what our community needs more of. Would love to hear about how you handle serving latency at scale.",
      signalBreakdown: [
        { type: "SHARED_EVENT", weight: 20, description: "Both attended 2 events" },
        { type: "SHARED_INTEREST", weight: 12, description: "2 shared interests" },
      ],
      reasons: {
        create: [
          { signalType: "SHARED_EVENT", weight: 20, description: "Both attended 2 events" },
          { signalType: "SHARED_INTEREST", weight: 12, description: "2 shared interests" },
        ],
      },
    },
    update: {},
  });

  // attendee ↔ organizer (reverse)
  await db.matchScore.upsert({
    where: { sourceUserId_targetUserId: { sourceUserId: attendee.id, targetUserId: organizer.id } },
    create: {
      sourceUserId: attendee.id,
      targetUserId: organizer.id,
      score: 79,
      explanation: "Both attended 2 events · 5 shared interests",
      suggestedOpener: null,
      signalBreakdown: [
        { type: "SHARED_EVENT", weight: 20, description: "Both attended 2 events" },
        { type: "SHARED_INTEREST", weight: 30, description: "5 shared interests" },
      ],
      reasons: {
        create: [
          { signalType: "SHARED_EVENT", weight: 20, description: "Both attended 2 events" },
          { signalType: "SHARED_INTEREST", weight: 30, description: "5 shared interests" },
        ],
      },
    },
    update: {},
  });

  console.log("✓ Seeded match scores");
  console.log("\n🎉 Demo seed complete!");
  console.log(`\nSign in as: ${organizer.email}`);
  console.log("You are now an ORGANIZER — visit /events to see your communities.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
