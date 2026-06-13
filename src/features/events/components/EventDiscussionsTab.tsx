"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NewDiscussionForm } from "@/features/discussions/components/NewDiscussionForm";

export function NewDiscussionToggle({
  eventId,
  eventSlug,
  isMember,
}: {
  eventId: string;
  eventSlug: string;
  isMember: boolean;
}) {
  const [open, setOpen] = useState(false);

  if (!isMember) return null;

  return (
    <div>
      {!open ? (
        <Button size="sm" variant="outline" onClick={() => setOpen(true)} className="gap-1.5">
          <Plus className="h-4 w-4" /> New discussion
        </Button>
      ) : (
        <div className="rounded-xl border bg-card p-4">
          <h3 className="mb-4 font-medium">Start a discussion</h3>
          <NewDiscussionForm
            eventId={eventId}
            eventSlug={eventSlug}
            onClose={() => setOpen(false)}
          />
        </div>
      )}
    </div>
  );
}
