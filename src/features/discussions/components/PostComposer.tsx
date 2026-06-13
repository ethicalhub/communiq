"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { createPost } from "../actions";

export function PostComposer({
  discussionId,
  parentId,
  placeholder = "Write a reply...",
  onSuccess,
}: {
  discussionId: string;
  parentId?: string;
  placeholder?: string;
  onSuccess?: () => void;
}) {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setLoading(true);
    try {
      const result = await createPost({ discussionId, content, parentId });
      if ("error" in result) {
        toast.error(result.error);
      } else {
        setContent("");
        router.refresh();
        onSuccess?.();
      }
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <Textarea
        placeholder={placeholder}
        rows={3}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        className="resize-none"
      />
      <div className="flex justify-end">
        <Button
          type="submit"
          size="sm"
          disabled={loading || !content.trim()}
          className="gap-1"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Reply
        </Button>
      </div>
    </form>
  );
}
