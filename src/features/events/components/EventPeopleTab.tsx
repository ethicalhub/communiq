import { Users } from "lucide-react";
import { db } from "@/lib/db";
import { EmptyState } from "@/components/shared/EmptyState";

export async function EventPeopleTab({
  eventId,
  currentUserId,
}: {
  eventId: string;
  currentUserId?: string;
}) {
  const members = await db.eventMember.findMany({
    where: { eventId },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          image: true,
          profile: {
            select: { title: true, company: true, role: true },
          },
        },
      },
    },
    orderBy: { joinedAt: "asc" },
    take: 50,
  });

  if (members.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="No members yet"
        description="Be the first to join this event community."
      />
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {members.map(({ user }) => {
        const isYou = user.id === currentUserId;
        return (
          <div
            key={user.id}
            className="flex items-center gap-3 rounded-xl border bg-card p-3"
          >
            {user.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.image}
                alt={user.name ?? ""}
                className="h-10 w-10 rounded-full object-cover shrink-0"
              />
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-medium">
                {user.name?.charAt(0) ?? "?"}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate font-medium text-sm">
                {user.name}
                {isYou && (
                  <span className="ml-1.5 rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
                    you
                  </span>
                )}
              </p>
              {user.profile && (
                <p className="truncate text-xs text-muted-foreground">
                  {[user.profile.title, user.profile.company].filter(Boolean).join(" · ")}
                </p>
              )}
              {user.profile?.role && (
                <p className="mt-0.5 text-xs font-medium capitalize text-muted-foreground">
                  {user.profile.role.toLowerCase()}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
