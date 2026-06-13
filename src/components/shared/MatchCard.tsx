import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type MatchCardProps = {
  match: {
    id: string;
    score: number;
    explanation: string | null;
    suggestedOpener: string | null;
    targetUser: {
      id: string;
      name: string;
      profile: {
        title: string | null;
        company: string | null;
        avatarUrl: string | null;
      } | null;
      userInterests: Array<{
        interest: { name: string };
      }>;
    };
    reasons: Array<{
      signalType: string;
      weight: number;
      description: string | null;
    }>;
  };
};

const SIGNAL_LABELS: Record<string, string> = {
  SHARED_EVENT: "Shared event",
  SHARED_SESSION: "Shared session",
  SHARED_DISCUSSION: "Discussion overlap",
  SHARED_INTEREST: "Shared interests",
  SAVED_RESOURCE: "Saved same resources",
  SIMILAR_QUESTIONS: "Similar questions",
  TOPIC_SIMILARITY: "Topic overlap",
};

export function MatchCard({ match }: MatchCardProps) {
  const { targetUser, score, explanation, suggestedOpener, reasons } = match;
  const profile = targetUser.profile;
  const pct = Math.round(score);
  const initials = targetUser.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <Card className="flex flex-col transition-colors hover:border-border">
      <CardContent className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={profile?.avatarUrl ?? undefined} alt={targetUser.name} />
              <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold leading-none">{targetUser.name}</p>
              {(profile?.title || profile?.company) && (
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {[profile.title, profile.company].filter(Boolean).join(" · ")}
                </p>
              )}
            </div>
          </div>
          <Badge
            variant="outline"
            className="shrink-0 border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50"
          >
            {pct}%
          </Badge>
        </div>

        {explanation && (
          <p className="mt-3 text-xs text-muted-foreground leading-relaxed">{explanation}</p>
        )}

        {targetUser.userInterests.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {targetUser.userInterests.slice(0, 3).map(({ interest }) => (
              <Badge key={interest.name} variant="secondary" className="text-xs">
                {interest.name}
              </Badge>
            ))}
          </div>
        )}

        {reasons.length > 0 && (
          <div className="mt-3 space-y-1">
            {reasons.slice(0, 2).map((r) => (
              <p key={r.signalType} className="text-xs text-muted-foreground">
                <span className="font-medium text-foreground">
                  {SIGNAL_LABELS[r.signalType] ?? r.signalType}
                </span>
                {r.description ? ` · ${r.description}` : ""}
              </p>
            ))}
          </div>
        )}

        {suggestedOpener && (
          <div className="mt-3 rounded-md bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Opener: </span>
            {suggestedOpener}
          </div>
        )}

        <div className="mt-4 flex gap-2">
          <Button size="sm" className="flex-1 text-xs" asChild>
            <Link href={`/people/${targetUser.id}`}>Connect</Link>
          </Button>
          <Button size="sm" variant="outline" className="flex-1 text-xs">
            Save
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
