import { notFound } from "next/navigation";
import { headers } from "next/headers";
import Link from "next/link";
import { ArrowLeft, HelpCircle, MessageSquare } from "lucide-react";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { PostComposer } from "@/features/discussions/components/PostComposer";
import { ReactionBar } from "@/features/discussions/components/ReactionBar";

function timeAgo(date: Date) {
  const secs = Math.floor((Date.now() - date.getTime()) / 1000);
  if (secs < 60) return "just now";
  if (secs < 3600) return `${Math.floor(secs / 60)}m ago`;
  if (secs < 86400) return `${Math.floor(secs / 3600)}h ago`;
  return `${Math.floor(secs / 86400)}d ago`;
}

export default async function DiscussionThreadPage({
  params,
}: {
  params: Promise<{ slug: string; discussionId: string }>;
}) {
  const { slug, discussionId } = await params;
  const session = await auth.api.getSession({ headers: await headers() });

  const discussion = await db.discussion.findUnique({
    where: { id: discussionId },
    include: {
      event: { select: { id: true, slug: true, title: true } },
      author: { select: { id: true, name: true, image: true } },
      posts: {
        where: { parentId: null },
        include: {
          author: { select: { id: true, name: true, image: true } },
          replies: {
            include: {
              author: { select: { id: true, name: true, image: true } },
              reactions: { select: { type: true, userId: true } },
            },
            orderBy: { createdAt: "asc" },
          },
          reactions: { select: { type: true, userId: true } },
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!discussion || discussion.event.slug !== slug) notFound();

  const isMember = session?.user
    ? !!(await db.eventMember.findUnique({
        where: { eventId_userId: { eventId: discussion.event.id, userId: session.user.id } },
      }))
    : false;

  const isAuthenticated = !!session?.user;
  const currentUserId = session?.user?.id;

  function buildReactionCounts(
    reactions: { type: string; userId: string }[],
    userId?: string
  ) {
    const map: Record<string, { type: string; _count: number; userReacted: boolean }> = {};
    for (const r of reactions) {
      if (!map[r.type]) map[r.type] = { type: r.type, _count: 0, userReacted: false };
      map[r.type]._count++;
      if (userId && r.userId === userId) map[r.type].userReacted = true;
    }
    return Object.values(map);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
        <Link
          href={`/events/${slug}?tab=discussions`}
          className="flex items-center gap-1 hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {discussion.event.title}
        </Link>
        <span>/</span>
        <span className="truncate text-foreground">Discussions</span>
      </div>

      {/* Title */}
      <div className="mb-6">
        <div className="flex items-center gap-2">
          {discussion.isQuestion ? (
            <HelpCircle className="h-5 w-5 shrink-0 text-muted-foreground" />
          ) : (
            <MessageSquare className="h-5 w-5 shrink-0 text-muted-foreground" />
          )}
          <h1 className="text-xl font-bold tracking-tight">{discussion.title}</h1>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Started by{" "}
          <span className="font-medium text-foreground">{discussion.author.name}</span>
          {" · "}
          {timeAgo(discussion.createdAt)}
          {" · "}
          {discussion.posts.length} {discussion.posts.length === 1 ? "post" : "posts"}
        </p>
      </div>

      {/* Posts */}
      <div className="space-y-4">
        {discussion.posts.map((post) => (
          <div key={post.id} className="rounded-xl border bg-card p-4">
            {/* Post header */}
            <div className="mb-3 flex items-center gap-2">
              {post.author.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={post.author.image}
                  alt={post.author.name ?? ""}
                  className="h-8 w-8 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-sm font-medium">
                  {post.author.name?.charAt(0) ?? "?"}
                </div>
              )}
              <div>
                <p className="text-sm font-medium">
                  {post.author.name}
                  {post.author.id === currentUserId && (
                    <span className="ml-1.5 rounded bg-muted px-1.5 py-0.5 text-xs font-normal text-muted-foreground">
                      you
                    </span>
                  )}
                </p>
                <p className="text-xs text-muted-foreground">{timeAgo(post.createdAt)}</p>
              </div>
            </div>
            {/* Content */}
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{post.content}</p>
            {/* Reactions */}
            <div className="mt-3">
              <ReactionBar
                postId={post.id}
                reactions={buildReactionCounts(post.reactions, currentUserId)}
                isAuthenticated={isAuthenticated}
              />
            </div>
            {/* Replies */}
            {post.replies.length > 0 && (
              <div className="mt-4 space-y-3 border-t pt-4 pl-4">
                {post.replies.map((reply) => (
                  <div key={reply.id} className="flex gap-3">
                    {reply.author.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={reply.author.image}
                        alt={reply.author.name ?? ""}
                        className="h-7 w-7 shrink-0 rounded-full object-cover mt-0.5"
                      />
                    ) : (
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium mt-0.5">
                        {reply.author.name?.charAt(0) ?? "?"}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium">
                        {reply.author.name}
                        <span className="ml-1.5 font-normal text-muted-foreground">
                          {timeAgo(reply.createdAt)}
                        </span>
                      </p>
                      <p className="mt-0.5 text-sm leading-relaxed whitespace-pre-wrap">
                        {reply.content}
                      </p>
                      <div className="mt-2">
                        <ReactionBar
                          postId={reply.id}
                          reactions={buildReactionCounts(reply.reactions, currentUserId)}
                          isAuthenticated={isAuthenticated}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {/* Reply composer */}
            {isMember && (
              <div className="mt-4 border-t pt-4">
                <PostComposer
                  discussionId={discussion.id}
                  parentId={post.id}
                  placeholder="Reply to this post..."
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Top-level reply */}
      {isMember && (
        <div className="mt-6 rounded-xl border bg-card p-4">
          <h3 className="mb-3 text-sm font-medium">Add to the discussion</h3>
          <PostComposer
            discussionId={discussion.id}
            placeholder="Share your thoughts..."
          />
        </div>
      )}

      {!isAuthenticated && (
        <div className="mt-6 rounded-xl border bg-muted/30 p-4 text-center text-sm text-muted-foreground">
          <Link href="/auth/sign-in" className="font-medium text-foreground underline-offset-4 hover:underline">
            Sign in
          </Link>{" "}
          to join the discussion.
        </div>
      )}
    </div>
  );
}
