import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { MatchCard } from "@/components/shared/MatchCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { Users, CalendarDays, MessageSquare, BookOpen } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default async function HomePage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;

  const [matches, recentEvents, activeDiscussions] = await Promise.all([
    db.matchScore.findMany({
      where: { sourceUserId: session.user.id },
      orderBy: { score: "desc" },
      take: 6,
      include: {
        targetUser: {
          include: {
            profile: true,
            userInterests: { include: { interest: true }, take: 3 },
          },
        },
        reasons: { orderBy: { weight: "desc" }, take: 3 },
      },
    }),
    db.eventMember.findMany({
      where: { userId: session.user.id },
      orderBy: { joinedAt: "desc" },
      take: 4,
      include: {
        event: {
          include: { _count: { select: { members: true, discussions: true } } },
        },
      },
    }),
    db.discussion.findMany({
      where: {
        event: {
          members: { some: { userId: session.user.id } },
        },
      },
      orderBy: { updatedAt: "desc" },
      take: 4,
      include: {
        author: { select: { name: true, image: true } },
        event: { select: { title: true, slug: true } },
        _count: { select: { posts: true } },
      },
    }),
  ]);

  const profile = await db.profile.findUnique({
    where: { userId: session.user.id },
    select: { role: true },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">
          Good to see you, {session.user.name.split(" ")[0]}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Here are people and conversations worth your attention today.
        </p>
      </div>

      {/* People you should meet */}
      <section className="mb-12">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">People you should meet</h2>
          </div>
          <Link href="/people" className="text-sm text-muted-foreground hover:text-foreground">
            See all
          </Link>
        </div>

        {matches.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {matches.map((match) => (
              <MatchCard key={match.id} match={match} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Users}
            title="No matches yet"
            description="Join events and engage with sessions to start seeing people you should meet."
            action={{ label: "Browse events", href: "/events" }}
          />
        )}
      </section>

      {/* Active communities */}
      <section className="mb-12">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">Your communities</h2>
          </div>
          <Link href="/events" className="text-sm text-muted-foreground hover:text-foreground">
            Browse all
          </Link>
        </div>

        {recentEvents.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {recentEvents.map(({ event }) => (
              <Link key={event.id} href={`/events/${event.slug}`}>
                <Card className="h-full transition-colors hover:border-border hover:bg-muted/30">
                  <CardContent className="p-4">
                    <Badge
                      variant={event.status === "LIVE" ? "default" : "secondary"}
                      className="mb-2 text-xs"
                    >
                      {event.status === "LIVE" ? "Live" : event.status === "COMPLETED" ? "Completed" : "Upcoming"}
                    </Badge>
                    <p className="line-clamp-2 font-medium text-sm">{event.title}</p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {event._count.members} members · {event._count.discussions} discussions
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={CalendarDays}
            title="No communities yet"
            description="Join your first event to start building connections."
            action={{ label: "Browse events", href: "/events" }}
          />
        )}
      </section>

      {/* Active discussions */}
      <section className="mb-12">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">Active discussions</h2>
          </div>
        </div>

        {activeDiscussions.length > 0 ? (
          <div className="space-y-2">
            {activeDiscussions.map((d) => {
              const name = d.author.name ?? "?";
              const initials = name.split(" ").map((n: string) => n[0]).join("").slice(0, 2);
              return (
                <Link key={d.id} href={`/events/${d.event.slug}/discussions/${d.id}`}>
                  <div className="flex items-center gap-3 rounded-lg border border-border/40 px-4 py-3 hover:border-border hover:bg-muted/30 transition-colors">
                    <Avatar className="h-8 w-8 shrink-0">
                      <AvatarImage src={d.author.image ?? undefined} />
                      <AvatarFallback className="text-xs">{initials.toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{d.title}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        in {d.event.title} · {d._count.posts} replies
                      </p>
                    </div>
                    {d.isPinned && <Badge variant="secondary" className="shrink-0 text-xs">Pinned</Badge>}
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={MessageSquare}
            title="No discussions yet"
            description="Join an event to see and participate in discussions."
          />
        )}
      </section>
    </div>
  );
}
