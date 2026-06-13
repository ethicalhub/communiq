"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, UserCheck, UserPlus, Clock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  sendConnectionRequest,
  acceptConnectionRequest,
  declineConnectionRequest,
  removeConnection,
} from "../actions";

type Status = "none" | "connected" | "pending_sent" | "pending_received";

export function ConnectButton({
  targetUserId,
  initialStatus,
  connectionId: initialConnectionId,
  size = "sm",
}: {
  targetUserId: string;
  initialStatus: Status;
  connectionId?: string;
  size?: "sm" | "default";
}) {
  const router = useRouter();
  const [status, setStatus] = useState<Status>(initialStatus);
  const [connectionId, setConnectionId] = useState(initialConnectionId);
  const [loading, setLoading] = useState(false);

  async function handleAction() {
    setLoading(true);
    try {
      if (status === "none") {
        const res = await sendConnectionRequest(targetUserId);
        if ("error" in res) { toast.error(res.error); return; }
        setStatus("pending_sent");
        toast.success("Connection request sent");
      } else if (status === "connected") {
        const res = await removeConnection(targetUserId);
        if ("error" in res) { toast.error(res.error); return; }
        setStatus("none");
        setConnectionId(undefined);
        toast.success("Connection removed");
      } else if (status === "pending_received" && connectionId) {
        const res = await acceptConnectionRequest(connectionId);
        if ("error" in res) { toast.error(res.error); return; }
        setStatus("connected");
        toast.success("Connection accepted!");
      }
      router.refresh();
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  const config = {
    none: { label: "Connect", icon: UserPlus, variant: "default" as const },
    pending_sent: { label: "Pending", icon: Clock, variant: "outline" as const },
    pending_received: { label: "Accept", icon: UserCheck, variant: "default" as const },
    connected: { label: "Connected", icon: UserCheck, variant: "outline" as const },
  }[status];

  const Icon = config.icon;
  const isDisabled = loading || status === "pending_sent";

  return (
    <Button
      size={size}
      variant={config.variant}
      disabled={isDisabled}
      onClick={handleAction}
      className="gap-1.5"
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Icon className="h-4 w-4" />}
      {config.label}
    </Button>
  );
}
