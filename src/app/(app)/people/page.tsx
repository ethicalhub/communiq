import Link from "next/link";
import { headers } from "next/headers";
import { Search, Users } from "lucide-react";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/EmptyState";
import { ConnectButton } from "@/features/connections/components/ConnectButton";

export const metadata = { title: "People — Communiq" };

type RoleFilter = "ALL" | "ATTENDEE" | "ORGANIZER" | "SPEAKER";

export default async function PeoplePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; role?: string; event?: string }>;
}) {
  const { q, role: roleParam, event: eventId } = await searchParams;
  const session = await auth.api.getSession({ headers: await headers() });

  const roleFilter: RoleFilter =
    ["ATTENDEE", "ORGANIZER", "SPEAKER"].includes(roleParam ?? "")
      ? (roleParam as RoleFilter)
      : "ALL";

  // People from events the current user joined (or all if no events)
  const myEventIds = session?.user
    ? (
        await db.eventMember.findMany({
          where: { userId: session.user.id },
          select: { eventId: true },
        })
      ).map((e) => e.eventId)
    : [];

  const people = await db.user.findMany({
    where: {
      id: session?.user ? { not: session.user.id } : undefined,
      ...(myEventIds.length > 0 && !eventId
        ? { eventMemberships: { some: { eventId: { in: myEventIds } } } }
        : {}),
      ...(eventId ? { eventMemberships: { some: { eventId } } } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { profile: { title: { contains: q, mode: "insensitive" } } },
              { profile: { company: { contains: q, mode: "insensitive" } } },
            ],
          }
        : {}),
      ...(roleFilter !== "ALL" ? { profile: { role: roleFilter } } : {}),
      profile: { isNot: null },
    },
    include: {
      profile: true,
      userInterests: {
        include: { interest: { select: { name: true } } },
        take: 3,
      },
      matchesAsTarget: session?.user
        ? {
            where: { sourceUserId: session.user.id },
            select: { score: true },
            take: 1,
          }
        : false,
    },
    orderBy: { createdAt: "asc" },
    take: 48,
  });

  // Fetch connection statuses for all returned people in one query
  const connectionMap: Record<
    string,
    { status: "none" | "connected" | "pending_sent" | "pending_received"; connectionId?: string }
  > = {};

  if (session?.user && people.length > 0) {
    const connections = await db.connection.findMany({
      where: {
        OR: [
          { fromUserId: session.user.id, toUserId: { in: people.map((p) => p.id) } },
          { toUserId: session.user.id, fromUserId: { in: people.map((p) => p.id) } },
        ],
      },
      select: { id: true, fromUserId: true, toUserId: true, status: true },
    });

    for (const conn of connections) {
      const otherId =
        conn.fromUserId === session.user.id ? conn.toUserId : conn.fromUserId;
      if (conn.status === "ACCEPTED") {
        connectionMap[otherId] = { status: "connected", connectionId: conn.id };
      } else if (conn.fromUserId === session.user.id) {
        connectionMap[otherId] = { status: "pending_sent", connectionId: conn.id };
      } else {
        connectionMap[otherId] = { status: "pending_received", connectionId: conn.id };
      }
    }
  }

  const ROLES: { label: string; value: string }[] = [
    { label: "Everyone", value: "ALL" },
    { label: "Attendees", value: "ATTENDEE" },
    { label: "Organizers", value: "ORGANIZER" },
    { label: "Speakers", value: "SPEAKER" },
  ];

  function buildHref(overrides: Record<string, string | undefined>) {
    const params = new URLSearchParams();
    const merged = { q, role: roleParam, event: eventId, ...overrides };
    for (const [k, v] of Object.entries(merged)) {
      if (v) params.set(k, v);
    }
    const str = params.toString();
    return `/people${str ? `?${str}` : ""}`;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">People</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {myEventIds.length > 0
            ? "Co-attendees from your events — people worth knowing."
            : "Browse everyone on Communiq."}
        </p>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <form method="GET" className="flex flex-1 items-center gap-2 rounded-lg border bg-background px-3">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Search by name, title, or company..."
            className="h-9 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          {roleParam && <input type="hidden" name="role" value={roleParam} />}
          {eventId && <input type="hidden" name="event" value={eventId} />}
        </form>
        <div className="flex items-center gap-1 rounded-lg border p-1">
          {ROLES.map((r) => (
            <Link
              key={r.value}
              href={buildHref({ role: r.value === "ALL" ? undefined : r.value })}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                roleFilter === r.value
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {r.label}
            </Link>
          ))}
        </div>
      </div>

      {people.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No people found"
          description={
            q
              ? `No results for "${q}".`
              : myEventIds.length === 0
              ? "Join an event to discover co-attendees."
              : "No people match this filter."
          }
          action={
            myEventIds.length === 0
              ? { label: "Browse events", href: "/events" }
              : undefined
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {people.map((person) => {
            const profile = person.profile;
            const initials = (person.name ?? "?")
              .split(" ")
              .map((n) => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2);
            const matchScore =
              person.matchesAsTarget && person.matchesAsTarget.length > 0
                ? Math.round(person.matchesAsTarget[0].score)
                : null;
            const connInfo = connectionMap[person.id] ?? { status: "none" as const };

            return (
              <div
                key={person.id}
                className="flex flex-col rounded-xl border bg-card p-4 transition-shadow hover:shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <Link href={`/people/${person.id}`} className="flex items-center gap-3 min-w-0">
                    <Avatar className="h-10 w-10 shrink-0">
                      <AvatarImage src={profile?.avatarUrl ?? undefined} />
                      <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-sm">{person.name}</p>
                      {(profile?.title || profile?.company) && (
                        <p className="truncate text-xs text-muted-foreground">
                          {[profile.title, profile.company].filter(Boolean).join(" · ")}
                        </p>
                      )}
                    </div>
                  </Link>
                  {matchScore !== null && (
                    <Badge
                      variant="outline"
                      className="shrink-0 border-emerald-200 bg-emerald-50 text-emerald-700 text-xs"
                    >
                      {matchScore}%
                    </Badge>
                  )}
                </div>

                {profile?.bio && (
                  <p className="mt-3 line-clamp-2 text-xs text-muted-foreground leading-relaxed">
                    {profile.bio}
                  </p>
                )}

                {person.userInterests.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {person.userInterests.map(({ interest }) => (
                      <Badge key={interest.name} variant="secondary" className="text-xs">
                        {interest.name}
                      </Badge>
                    ))}
                  </div>
                )}

                {session?.user && (
                  <div className="mt-4 flex gap-2">
                    <ConnectButton
                      targetUserId={person.id}
                      initialStatus={connInfo.status}
                      connectionId={connInfo.connectionId}
                    />
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/people/${person.id}`} className="flex-1 text-center">
                        View profile
                      </Link>
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

