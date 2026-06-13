import Link from "next/link";
import { MessageSquare, HelpCircle, Pin } from "lucide-react";
import { db } from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/EmptyState";

function timeAgo(date: Date) {
  const secs = Math.floor((Date.now() - date.getTime()) / 1000);
  if (secs < 60) return "just now";
  if (secs < 3600) return `${Math.floor(secs / 60)}m ago`;
  if (secs < 86400) return `${Math.floor(secs / 3600)}h ago`;
  return `${Math.floor(secs / 86400)}d ago`;
}

export async function DiscussionList({
  eventId,
  eventSlug,
}: {
  eventId: string;
  eventSlug: string;
}) {
  const discussions = await db.discussion.findMany({
    where: { eventId },
    include: {
      author: { select: { name: true, image: true } },
      _count: { select: { posts: true } },
    },
    orderBy: [{ isPinned: "desc" }, { updatedAt: "desc" }],
  });

  if (discussions.length === 0) {
    return (
      <EmptyState
        icon={MessageSquare}
        title="No discussions yet"
        description="Start a conversation to kick things off."
      />
    );
  }

  return (
    <div className="divide-y rounded-xl border">
      {discussions.map((d) => (
        <Link
          key={d.id}
          href={`/events/${eventSlug}/discussions/${d.id}`}
          className="flex items-start gap-3 p-4 hover:bg-muted/40 transition-colors"
        >
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
            {d.isQuestion ? (
              <HelpCircle className="h-4 w-4" />
            ) : (
              <MessageSquare className="h-4 w-4" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium leading-tight">{d.title}</span>
              {d.isPinned && (
                <Badge variant="secondary" className="gap-0.5 text-xs">
                  <Pin className="h-2.5 w-2.5" /> Pinned
                </Badge>
              )}
              {d.isQuestion && (
                <Badge variant="outline" className="text-xs">
                  Question
                </Badge>
              )}
            </div>
            <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
              <span>{d.author.name}</span>
              <span>·</span>
              <span>{timeAgo(d.createdAt)}</span>
              <span>·</span>
              <span className="flex items-center gap-1">
                <MessageSquare className="h-3 w-3" />
                {d._count.posts}
              </span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
