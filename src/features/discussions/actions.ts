"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function createDiscussion(data: {
  eventId: string;
  title: string;
  body: string;
  isQuestion?: boolean;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return { error: "Not authenticated" };

  if (!data.title.trim()) return { error: "Title is required" };

  const isMember = await db.eventMember.findUnique({
    where: { eventId_userId: { eventId: data.eventId, userId: session.user.id } },
  });
  if (!isMember) return { error: "Join the event to start a discussion" };

  const discussion = await db.discussion.create({
    data: {
      eventId: data.eventId,
      authorId: session.user.id,
      title: data.title.trim(),
      isQuestion: data.isQuestion ?? false,
    },
  });

  if (data.body.trim()) {
    await db.discussionPost.create({
      data: {
        discussionId: discussion.id,
        authorId: session.user.id,
        content: data.body.trim(),
      },
    });
  }

  await db.engagementEvent.create({
    data: {
      userId: session.user.id,
      action: "DISCUSSION_POST",
      entityType: "discussion",
      entityId: discussion.id,
      weight: 1.5,
    },
  });

  return { id: discussion.id };
}

export async function createPost(data: {
  discussionId: string;
  content: string;
  parentId?: string;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return { error: "Not authenticated" };

  if (!data.content.trim()) return { error: "Post cannot be empty" };

  const discussion = await db.discussion.findUnique({
    where: { id: data.discussionId },
    select: { eventId: true },
  });
  if (!discussion) return { error: "Discussion not found" };

  const isMember = await db.eventMember.findUnique({
    where: { eventId_userId: { eventId: discussion.eventId, userId: session.user.id } },
  });
  if (!isMember) return { error: "Join the event to reply" };

  const post = await db.discussionPost.create({
    data: {
      discussionId: data.discussionId,
      authorId: session.user.id,
      content: data.content.trim(),
      parentId: data.parentId ?? null,
    },
  });

  await db.engagementEvent.create({
    data: {
      userId: session.user.id,
      action: "DISCUSSION_POST",
      entityType: "discussion_post",
      entityId: post.id,
      weight: 1.0,
    },
  });

  return { id: post.id };
}

export async function toggleReaction(data: {
  discussionPostId: string;
  type: "LIKE" | "FIRE" | "INSIGHTFUL" | "QUESTION";
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return { error: "Not authenticated" };

  const existing = await db.reaction.findFirst({
    where: {
      discussionPostId: data.discussionPostId,
      userId: session.user.id,
      type: data.type,
    },
  });

  if (existing) {
    await db.reaction.delete({ where: { id: existing.id } });
    return { removed: true };
  }

  await db.reaction.create({
    data: {
      type: data.type,
      userId: session.user.id,
      discussionPostId: data.discussionPostId,
    },
  });

  return { added: true };
}
