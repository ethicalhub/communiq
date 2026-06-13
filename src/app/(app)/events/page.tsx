import Link from "next/link";
import { headers } from "next/headers";
import { Plus, Search } from "lucide-react";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { EventStatus } from "@/generated/prisma/enums";
import { Button } from "@/components/ui/button";
import { EventCard } from "@/components/shared/EventCard";
import { EmptyState } from "@/components/shared/EmptyState";

export const metadata = { title: "Events — Communiq" };

type StatusFilter = EventStatus | "ALL";

const VALID_STATUSES: EventStatus[] = [
  EventStatus.UPCOMING,
  EventStatus.LIVE,
  EventStatus.COMPLETED,
];

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const { status: statusParam = "ALL", q } = await searchParams;
  const session = await auth.api.getSession({ headers: await headers() });

  const profile = session?.user
    ? await db.profile.findUnique({
        where: { userId: session.user.id },
        select: { role: true },
      })
    : null;

  const isOrganizer = profile?.role === "ORGANIZER";

  const statusFilter: StatusFilter = VALID_STATUSES.includes(statusParam as EventStatus)
    ? (statusParam as EventStatus)
    : "ALL";

  const events = await db.event.findMany({
    where: {
      isPublic: true,
      status: statusFilter !== "ALL" ? (statusFilter as EventStatus) : undefined,
      title: q ? { contains: q, mode: "insensitive" } : undefined,
    },
    include: {
      topics: { include: { interest: { select: { name: true } } } },
      _count: { select: { members: true } },
    },
    orderBy: { startsAt: "asc" },
    take: 40,
  });

  const TABS: { label: string; value: string }[] = [
    { label: "All", value: "ALL" },
    { label: "Upcoming", value: EventStatus.UPCOMING },
    { label: "Live now", value: EventStatus.LIVE },
    { label: "Past", value: EventStatus.COMPLETED },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Discover events</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Find communities worth joining — not just events worth attending.
          </p>
        </div>
        {isOrganizer && (
          <Button asChild size="sm" className="gap-1.5">
            <Link href="/events/new">
              <Plus className="h-4 w-4" /> Create event
            </Link>
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <form method="GET" className="flex flex-1 items-center gap-2 rounded-lg border bg-background px-3">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Search events..."
            className="h-9 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <input type="hidden" name="status" value={statusFilter} />
        </form>
        <div className="flex items-center gap-1 rounded-lg border p-1">
          {TABS.map((tab) => (
            <Link
              key={tab.value}
              href={`/events?status=${tab.value}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                statusFilter === tab.value
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </div>
      </div>

      {events.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No events found"
          description={
            q
              ? `No events match "${q}". Try a different search.`
              : "No events yet. Be the first to create one!"
          }
          action={
            isOrganizer
              ? { label: "Create event", href: "/events/new" }
              : undefined
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard
              key={event.id}
              slug={event.slug}
              title={event.title}
              description={event.description}
              bannerUrl={event.bannerUrl}
              category={event.category}
              startsAt={event.startsAt}
              endsAt={event.endsAt}
              isPublic={event.isPublic}
              memberCount={event._count.members}
              status={event.status}
              topics={event.topics.map((t) => ({ name: t.interest.name }))}
            />
          ))}
        </div>
      )}
    </div>
  );
}
