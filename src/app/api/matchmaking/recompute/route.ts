import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { computeMatchesForUser } from "@/services/matchmaking/scorer";

export async function POST() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await computeMatchesForUser(session.user.id);
  return NextResponse.json({ ok: true });
}
