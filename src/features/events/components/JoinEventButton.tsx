"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, UserCheck, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { joinEvent } from "../actions";

export function JoinEventButton({
  eventId,
  isMember,
}: {
  eventId: string;
  isMember: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [joined, setJoined] = useState(isMember);

  async function handleJoin() {
    if (joined) return;
    setLoading(true);
    try {
      const result = await joinEvent(eventId);
      if ("error" in result) {
        toast.error(result.error);
      } else {
        setJoined(true);
        toast.success("You've joined this event!");
        router.refresh();
      }
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      size="sm"
      variant={joined ? "outline" : "default"}
      disabled={loading || joined}
      onClick={handleJoin}
      className="gap-1.5"
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : joined ? (
        <UserCheck className="h-4 w-4" />
      ) : (
        <UserPlus className="h-4 w-4" />
      )}
      {joined ? "Joined" : "Join event"}
    </Button>
  );
}
