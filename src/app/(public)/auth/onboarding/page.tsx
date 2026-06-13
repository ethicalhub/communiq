import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { OnboardingWizard } from "@/features/onboarding/components/OnboardingWizard";

export const metadata: Metadata = { title: "Set up your profile" };

export default async function OnboardingPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/auth/sign-in");

  const profile = await db.profile.findUnique({
    where: { userId: session.user.id },
  });

  if (profile?.onboardingCompleted) redirect("/home");

  const interests = await db.interest.findMany({
    orderBy: { category: "asc" },
  });

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold tracking-tight">Set up your profile</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          This helps us connect you with the right people and communities
        </p>
      </div>
      <OnboardingWizard userName={session.user.name} interests={interests} />
    </div>
  );
}
