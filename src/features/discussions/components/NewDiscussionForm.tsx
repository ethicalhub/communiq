"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { createDiscussion } from "../actions";

export function NewDiscussionForm({
  eventId,
  eventSlug,
  onClose,
}: {
  eventId: string;
  eventSlug: string;
  onClose?: () => void;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [isQuestion, setIsQuestion] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    try {
      const result = await createDiscussion({ eventId, title, body, isQuestion });
      if ("error" in result) {
        toast.error(result.error);
      } else {
        toast.success("Discussion started!");
        router.push(`/events/${eventSlug}/discussions/${result.id}`);
        router.refresh();
        onClose?.();
      }
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="d-title">Title *</Label>
        <Input
          id="d-title"
          placeholder="What do you want to discuss?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="d-body">Opening post</Label>
        <Textarea
          id="d-body"
          placeholder="Share more context, your perspective, or what you're looking for..."
          rows={4}
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
      </div>
      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <input
          type="checkbox"
          className="rounded"
          checked={isQuestion}
          onChange={(e) => setIsQuestion(e.target.checked)}
        />
        Mark as a question
      </label>
      <div className="flex justify-end gap-2">
        {onClose && (
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
        )}
        <Button type="submit" size="sm" disabled={loading || !title.trim()} className="gap-1">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Post
        </Button>
      </div>
    </form>
  );
}
