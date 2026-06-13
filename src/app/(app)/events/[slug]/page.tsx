import { notFound } from "next/navigation";
import { headers } from "next/headers";
import Link from "next/link";
import {
  CalendarDays,
  Users,
  Globe,
  Lock,
  MessageSquare,
  BookOpen,
  Settings,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EventOverviewTab } from "@/features/events/components/EventOverviewTab";
import { EventPeopleTab } from "@/features/events/components/EventPeopleTab";
import { JoinEventButton } from "@/features/events/components/JoinEventButton";
import { DiscussionList } from "@/features/discussions/components/DiscussionList";
import { NewDiscussionToggle } from "@/features/events/components/EventDiscussionsTab";

type Tab = "overview" | "people" | "discussions" | "sessions" | "resources";

function formatDate(d: Date | null | undefined) {
  if (!d) return null;
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(d);
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = await db.event.findUnique({ where: { slug }, select: { title: true } });
  return { title: event ? `${event.title} — Communiq` : "Event — Communiq" };
}

export default async function EventHubPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { slug } = await params;
  const { tab: tabParam = "overview" } = await searchParams;
  const activeTab = ["overview", "people", "discussions", "sessions", "resources"].includes(
    tabParam
  )
    ? (tabParam as Tab)
    : "overview";

  const session = await auth.api.getSession({ headers: await headers() });

  const event = await db.event.findUnique({
    where: { slug },
    include: {
      organizer: { select: { id: true, name: true, image: true } },
      topics: { include: { interest: { select: { name: true } } } },
      _count: { select: { members: true, discussions: true } },
    },
  });

  if (!event) notFound();

  const isMember = session?.user
    ? !!(await db.eventMember.findUnique({
        where: { eventId_userId: { eventId: event.id, userId: session.user.id } },
      }))
    : false;

  const isOrganizer = session?.user?.id === event.organizerId;

  const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: "overview", label: "Overview", icon: BookOpen },
    { id: "people", label: "People", icon: Users },
    { id: "discussions", label: "Discussions", icon: MessageSquare },
    { id: "sessions", label: "Sessions", icon: CalendarDays },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      {/* Banner */}
      {event.bannerUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={event.bannerUrl}
          alt={event.title}
          className="mb-6 h-52 w-full rounded-xl object-cover"
        />
      ) : (
        <div className="mb-6 h-52 w-full rounded-xl bg-linear-to-br from-primary/10 to-primary/5" />
      )}

      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          {event.category && (
            <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              {event.category}
            </p>
          )}
          <h1 className="text-2xl font-bold tracking-tight">{event.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            {event.startsAt && (
              <span className="flex items-center gap-1">
                <CalendarDays className="h-4 w-4" />
                {formatDate(event.startsAt)}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              {event._count.members} members
            </span>
            <span className="flex items-center gap-1">
              {event.isPublic ? (
                <Globe className="h-4 w-4" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              {event.isPublic ? "Public" : "Private"}
            </span>
          </div>
          {event.topics.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {event.topics.map((t) => (
                <Badge key={t.interest.name} variant="secondary" className="text-xs">
                  {t.interest.name}
                </Badge>
              ))}
            </div>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {isOrganizer && (
            <Button variant="outline" size="sm" asChild>
              <Link href={`/events/${slug}/settings`} className="gap-1.5">
                <Settings className="h-4 w-4" /> Manage
              </Link>
            </Button>
          )}
          {!isOrganizer && session?.user && (
            <JoinEventButton eventId={event.id} isMember={isMember} />
          )}
          {!session?.user && (
            <Button size="sm" asChild>
              <Link href="/auth/sign-in">Join event</Link>
            </Button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6 border-b">
        <nav className="-mb-px flex gap-1">
          {TABS.map(({ id, label, icon: Icon }) => (
            <Link
              key={id}
              href={`/events/${slug}?tab=${id}`}
              className={`flex items-center gap-1.5 border-b-2 px-3 pb-3 pt-1 text-sm font-medium transition-colors ${
                activeTab === id
                  ? "border-foreground text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
              {id === "discussions" && event._count.discussions > 0 && (
                <span className="ml-0.5 rounded-full bg-muted px-1.5 py-0.5 text-xs">
                  {event._count.discussions}
                </span>
              )}
            </Link>
          ))}
        </nav>
      </div>

      {/* Tab content */}
      {activeTab === "overview" && (
        <EventOverviewTab event={event} isOrganizer={isOrganizer} />
      )}
      {activeTab === "people" && (
        <EventPeopleTab eventId={event.id} currentUserId={session?.user?.id} />
      )}
      {activeTab === "discussions" && (
        <div className="space-y-4">
          <NewDiscussionToggle
            eventId={event.id}
            eventSlug={slug}
            isMember={isMember}
          />
          <DiscussionList eventId={event.id} eventSlug={slug} />
        </div>
      )}
      {activeTab === "sessions" && (
        <div className="text-sm text-muted-foreground">
          Sessions schedule coming soon.
        </div>
      )}
    </div>
  );
}
