import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { CreateEventWizard } from "@/features/events/components/CreateEventWizard";

export const metadata = { title: "Create Event — Communiq" };

export default async function NewEventPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/auth/sign-in");

  const profile = await db.profile.findUnique({
    where: { userId: session.user.id },
    select: { role: true },
  });

  if (profile?.role !== "ORGANIZER") {
    redirect("/home");
  }

  const interests = await db.interest.findMany({
    orderBy: [{ category: "asc" }, { name: "asc" }],
    select: { id: true, name: true, category: true },
  });

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Create an event</h1>
        <p className="mt-1 text-muted-foreground">
          Build a community, not just a one-off gathering.
        </p>
      </div>
      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <CreateEventWizard interests={interests} />
      </div>
    </div>
  );
}
