"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { onboardingSchema } from "./schemas";

export async function completeOnboarding(formData: unknown) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return { error: "Not authenticated" };

  const parsed = onboardingSchema.safeParse(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }

  const { role, interestIds, linkedinUrl, website, ...profileData } = parsed.data;

  await db.profile.upsert({
    where: { userId: session.user.id },
    create: {
      userId: session.user.id,
      role,
      linkedinUrl: linkedinUrl || null,
      website: website || null,
      ...profileData,
      onboardingCompleted: true,
    },
    update: {
      role,
      linkedinUrl: linkedinUrl || null,
      website: website || null,
      ...profileData,
      onboardingCompleted: true,
    },
  });

  if (interestIds.length > 0) {
    await db.userInterest.deleteMany({ where: { userId: session.user.id } });
    await db.userInterest.createMany({
      data: interestIds.map((interestId) => ({
        userId: session.user.id,
        interestId,
      })),
      skipDuplicates: true,
    });
  }

  return { success: true };
}
