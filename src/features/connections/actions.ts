"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function sendConnectionRequest(toUserId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return { error: "Not authenticated" };
  if (session.user.id === toUserId) return { error: "Cannot connect with yourself" };

  const existing = await db.connection.findFirst({
    where: {
      OR: [
        { fromUserId: session.user.id, toUserId },
        { fromUserId: toUserId, toUserId: session.user.id },
      ],
    },
  });

  if (existing) {
    if (existing.status === "ACCEPTED") return { error: "Already connected" };
    if (existing.status === "PENDING") return { error: "Request already sent" };
  }

  await db.connection.create({
    data: { fromUserId: session.user.id, toUserId, status: "PENDING" },
  });

  await db.notification.create({
    data: {
      userId: toUserId,
      type: "CONNECTION_REQUEST",
      title: "New connection request",
      body: `${session.user.name} wants to connect with you`,
      entityType: "user",
      entityId: session.user.id,
    },
  });

  return { success: true };
}

export async function acceptConnectionRequest(connectionId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return { error: "Not authenticated" };

  const conn = await db.connection.findUnique({ where: { id: connectionId } });
  if (!conn) return { error: "Connection not found" };
  if (conn.toUserId !== session.user.id) return { error: "Unauthorized" };
  if (conn.status !== "PENDING") return { error: "Not a pending request" };

  await db.connection.update({
    where: { id: connectionId },
    data: { status: "ACCEPTED" },
  });

  await db.notification.create({
    data: {
      userId: conn.fromUserId,
      type: "CONNECTION_ACCEPTED",
      title: "Connection accepted",
      body: `${session.user.name} accepted your connection request`,
      entityType: "user",
      entityId: session.user.id,
    },
  });

  return { success: true };
}

export async function declineConnectionRequest(connectionId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return { error: "Not authenticated" };

  const conn = await db.connection.findUnique({ where: { id: connectionId } });
  if (!conn) return { error: "Connection not found" };
  if (conn.toUserId !== session.user.id) return { error: "Unauthorized" };

  await db.connection.delete({ where: { id: connectionId } });
  return { success: true };
}

export async function removeConnection(otherUserId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return { error: "Not authenticated" };

  await db.connection.deleteMany({
    where: {
      OR: [
        { fromUserId: session.user.id, toUserId: otherUserId },
        { fromUserId: otherUserId, toUserId: session.user.id },
      ],
    },
  });

  return { success: true };
}

export async function getConnectionStatus(otherUserId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return { status: "none" as const };

  const conn = await db.connection.findFirst({
    where: {
      OR: [
        { fromUserId: session.user.id, toUserId: otherUserId },
        { fromUserId: otherUserId, toUserId: session.user.id },
      ],
    },
    select: { id: true, status: true, fromUserId: true },
  });

  if (!conn) return { status: "none" as const };
  if (conn.status === "ACCEPTED") return { status: "connected" as const, connectionId: conn.id };
  if (conn.fromUserId === session.user.id) return { status: "pending_sent" as const, connectionId: conn.id };
  return { status: "pending_received" as const, connectionId: conn.id };
}
