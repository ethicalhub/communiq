import { Target, Users, MessageSquare } from "lucide-react";
import { db } from "@/lib/db";

type Event = {
  id: string;
  description?: string | null;
  networkingIntent?: string | null;
  communityGoals?: string | null;
  organizer: { name: string | null; image: string | null };
};

export async function EventOverviewTab({
  event,
  isOrganizer,
}: {
  event: Event;
  isOrganizer: boolean;
}) {
  const prompts = await db.organizerPrompt.findMany({
    where: { eventId: event.id },
    orderBy: { order: "asc" },
  });

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        {event.description && (
          <section>
            <h2 className="mb-2 font-semibold">About</h2>
            <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
              {event.description}
            </p>
          </section>
        )}

        {prompts.length > 0 && (
          <section>
            <h2 className="mb-3 font-semibold">Discussion prompts</h2>
            <div className="space-y-2">
              {prompts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-start gap-3 rounded-lg border bg-muted/30 p-3"
                >
                  <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <p className="text-sm">{p.prompt}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <div className="space-y-4">
        {(event.networkingIntent || event.communityGoals) && (
          <div className="rounded-xl border bg-card p-4 space-y-4">
            {event.networkingIntent && (
              <div>
                <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <Users className="h-3.5 w-3.5" />
                  Networking intent
                </div>
                <p className="text-sm text-muted-foreground">{event.networkingIntent}</p>
              </div>
            )}
            {event.communityGoals && (
              <div>
                <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <Target className="h-3.5 w-3.5" />
                  Community goals
                </div>
                <p className="text-sm text-muted-foreground">{event.communityGoals}</p>
              </div>
            )}
          </div>
        )}

        <div className="rounded-xl border bg-card p-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Organized by
          </p>
          <div className="flex items-center gap-3">
            {event.organizer.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={event.organizer.image}
                alt={event.organizer.name ?? ""}
                className="h-8 w-8 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-xs font-medium">
                {event.organizer.name?.charAt(0) ?? "?"}
              </div>
            )}
            <span className="text-sm font-medium">{event.organizer.name}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
