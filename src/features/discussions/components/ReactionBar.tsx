"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { toggleReaction } from "../actions";

type ReactionType = "LIKE" | "FIRE" | "INSIGHTFUL" | "QUESTION";

const REACTIONS: { type: ReactionType; emoji: string; label: string }[] = [
  { type: "LIKE", emoji: "👍", label: "Like" },
  { type: "FIRE", emoji: "🔥", label: "Fire" },
  { type: "INSIGHTFUL", emoji: "💡", label: "Insightful" },
  { type: "QUESTION", emoji: "❓", label: "Question" },
];

type ReactionCount = { type: string; _count: number; userReacted: boolean };

export function ReactionBar({
  postId,
  reactions,
  isAuthenticated,
}: {
  postId: string;
  reactions: ReactionCount[];
  isAuthenticated: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  const counts = Object.fromEntries(reactions.map((r) => [r.type, r]));

  async function handleReact(type: ReactionType) {
    if (!isAuthenticated) {
      toast.error("Sign in to react");
      return;
    }
    if (loading) return;
    setLoading(type);
    try {
      const result = await toggleReaction({ discussionPostId: postId, type });
      if ("error" in result) toast.error(result.error);
      else router.refresh();
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setLoading(null);
    }
  }

  const hasAny = reactions.some((r) => r._count > 0);

  return (
    <div className="flex flex-wrap items-center gap-1">
      {REACTIONS.map(({ type, emoji, label }) => {
        const r = counts[type];
        const count = r?._count ?? 0;
        const reacted = r?.userReacted ?? false;
        if (!hasAny && count === 0) return null;
        return (
          <button
            key={type}
            title={label}
            disabled={!!loading}
            onClick={() => handleReact(type)}
            className={`flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs transition-colors ${
              reacted
                ? "border-foreground/30 bg-muted font-medium"
                : "border-transparent hover:border-border hover:bg-muted"
            }`}
          >
            <span>{emoji}</span>
            {count > 0 && <span>{count}</span>}
          </button>
        );
      })}
      {/* Add reaction button */}
      {REACTIONS.map(({ type, emoji, label }) => {
        const r = counts[type];
        const count = r?._count ?? 0;
        if (count > 0) return null;
        return (
          <button
            key={`add-${type}`}
            title={label}
            disabled={!!loading}
            onClick={() => handleReact(type)}
            className="flex items-center gap-1 rounded-full border border-dashed border-border px-2.5 py-0.5 text-xs text-muted-foreground hover:border-solid hover:text-foreground transition-colors"
          >
            {emoji}
          </button>
        );
      })}
    </div>
  );
}
