export type { Role, EventStatus, ConnectionStatus, ReactionType, ResourceType, AIOutputType, NotificationType, EngagementAction, MatchSignalType } from "@/generated/prisma/enums";

export type UserWithProfile = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  profile: {
    role: import("@/generated/prisma/enums").Role;
    bio: string | null;
    title: string | null;
    company: string | null;
    avatarUrl: string | null;
    onboardingCompleted: boolean;
  } | null;
};

export type MatchWithReasons = {
  id: string;
  score: number;
  explanation: string | null;
  suggestedOpener: string | null;
  targetUser: UserWithProfile;
  reasons: Array<{
    signalType: import("@/generated/prisma/enums").MatchSignalType;
    weight: number;
    description: string | null;
  }>;
};

export type EventWithMeta = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  bannerUrl: string | null;
  status: import("@/generated/prisma/enums").EventStatus;
  startsAt: Date | null;
  endsAt: Date | null;
  _count: {
    members: number;
    discussions: number;
  };
};
