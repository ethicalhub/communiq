import Link from "next/link";
import { CalendarDays, Users, Globe, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type EventCardProps = {
  slug: string;
  title: string;
  description?: string | null;
  bannerUrl?: string | null;
  category?: string | null;
  startsAt?: Date | null;
  endsAt?: Date | null;
  isPublic: boolean;
  memberCount: number;
  status: string;
  topics: { name: string }[];
};

const STATUS_STYLES: Record<string, string> = {
  UPCOMING: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  LIVE: "bg-green-500/10 text-green-600 dark:text-green-400",
  PAST: "bg-muted text-muted-foreground",
  CANCELLED: "bg-destructive/10 text-destructive",
  DRAFT: "bg-muted text-muted-foreground",
};

function formatDate(d: Date | null | undefined) {
  if (!d) return null;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(d);
}

export function EventCard({
  slug,
  title,
  description,
  bannerUrl,
  category,
  startsAt,
  isPublic,
  memberCount,
  status,
  topics,
}: EventCardProps) {
  return (
    <Link
      href={`/events/${slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-md"
    >
      {bannerUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={bannerUrl}
          alt={title}
          className="h-40 w-full object-cover"
        />
      ) : (
        <div className="h-40 w-full bg-linear-to-br from-primary/10 to-primary/5" />
      )}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            {category && (
              <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {category}
              </p>
            )}
            <h3 className="font-semibold leading-tight group-hover:text-primary transition-colors line-clamp-2">
              {title}
            </h3>
          </div>
          <span
            className={cn(
              "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium",
              STATUS_STYLES[status] ?? STATUS_STYLES.UPCOMING
            )}
          >
            {status.charAt(0) + status.slice(1).toLowerCase()}
          </span>
        </div>

        {description && (
          <p className="line-clamp-2 text-sm text-muted-foreground">{description}</p>
        )}

        {topics.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {topics.slice(0, 4).map((t) => (
              <Badge key={t.name} variant="secondary" className="text-xs">
                {t.name}
              </Badge>
            ))}
            {topics.length > 4 && (
              <Badge variant="secondary" className="text-xs">
                +{topics.length - 4}
              </Badge>
            )}
          </div>
        )}

        <div className="mt-auto flex items-center gap-3 text-xs text-muted-foreground">
          {startsAt && (
            <span className="flex items-center gap-1">
              <CalendarDays className="h-3.5 w-3.5" />
              {formatDate(startsAt)}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Users className="h-3.5 w-3.5" />
            {memberCount}
          </span>
          <span className="flex items-center gap-1">
            {isPublic ? (
              <Globe className="h-3.5 w-3.5" />
            ) : (
              <Lock className="h-3.5 w-3.5" />
            )}
            {isPublic ? "Public" : "Private"}
          </span>
        </div>
      </div>
    </Link>
  );
}
