"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Loader2,
  ChevronRight,
  ChevronLeft,
  Plus,
  X,
  CalendarDays,
  Globe,
  Lock,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { createEvent } from "../actions";
import { createEventSchema, type CreateEventInput } from "../schemas";

type Interest = { id: string; name: string; category: string | null };

const STEPS = ["Basics", "Schedule", "Topics", "Community", "Review"];

const EVENT_CATEGORIES = [
  "Conference",
  "Workshop",
  "Meetup",
  "Hackathon",
  "Webinar",
  "Summit",
  "Networking",
  "Other",
];

export function CreateEventWizard({ interests }: { interests: Interest[] }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [prompts, setPrompts] = useState<string[]>([""]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CreateEventInput>({
    resolver: zodResolver(createEventSchema),
    defaultValues: {
      isPublic: true as boolean,
      topicIds: [] as string[],
      prompts: [] as string[],
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    },
  });

  const watchedValues = watch();

  const grouped = interests.reduce<Record<string, Interest[]>>((acc, i) => {
    const cat = i.category ?? "Other";
    (acc[cat] ??= []).push(i);
    return acc;
  }, {});

  function toggleTopic(id: string) {
    setSelectedTopics((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      setValue("topicIds", next, { shouldValidate: true });
      return next;
    });
  }

  function addPrompt() {
    setPrompts((p) => [...p, ""]);
  }

  function removePrompt(i: number) {
    setPrompts((p) => p.filter((_, idx) => idx !== i));
  }

  function updatePrompt(i: number, val: string) {
    setPrompts((p) => {
      const next = [...p];
      next[i] = val;
      return next;
    });
  }

  async function onSubmit(data: CreateEventInput) {
    setLoading(true);
    try {
      const result = await createEvent({
        ...data,
        topicIds: selectedTopics,
        prompts: prompts.filter(Boolean),
      });
      if ("error" in result) {
        toast.error(result.error);
      } else {
        toast.success("Event created!");
        router.push(`/events/${result.slug}`);
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const progress = ((step + 1) / STEPS.length) * 100;

  function canAdvance() {
    if (step === 0) return !!watchedValues.title?.trim();
    if (step === 1) return !!watchedValues.startsAt && !!watchedValues.endsAt;
    if (step === 2) return selectedTopics.length >= 1;
    return true;
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium">
            Step {step + 1} of {STEPS.length}
          </span>
          <span className="text-muted-foreground">{STEPS[step]}</span>
        </div>
        <Progress value={progress} className="h-1.5" />
      </div>

      {/* Step 0: Basics */}
      {step === 0 && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Event title *</Label>
            <Input
              id="title"
              placeholder="e.g. AI Builders Summit 2026"
              {...register("title")}
            />
            {errors.title && (
              <p className="text-xs text-destructive">{errors.title.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="What's this event about? Who should come?"
              rows={4}
              {...register("description")}
            />
          </div>
          <div className="space-y-2">
            <Label>Category</Label>
            <div className="flex flex-wrap gap-2">
              {EVENT_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setValue("category", cat)}
                >
                  <Badge
                    variant={watchedValues.category === cat ? "default" : "outline"}
                    className="cursor-pointer"
                  >
                    {cat}
                  </Badge>
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="bannerUrl">Banner image URL</Label>
            <Input
              id="bannerUrl"
              placeholder="https://..."
              {...register("bannerUrl")}
            />
            {errors.bannerUrl && (
              <p className="text-xs text-destructive">{errors.bannerUrl.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label>Visibility</Label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setValue("isPublic", true)}
                className={cn(
                  "flex flex-1 items-center gap-2 rounded-lg border p-3 text-sm transition-colors",
                  watchedValues.isPublic ? "border-foreground bg-muted/50" : "border-border"
                )}
              >
                <Globe className="h-4 w-4" />
                <div className="text-left">
                  <p className="font-medium">Public</p>
                  <p className="text-xs text-muted-foreground">Anyone can discover and join</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setValue("isPublic", false)}
                className={cn(
                  "flex flex-1 items-center gap-2 rounded-lg border p-3 text-sm transition-colors",
                  !watchedValues.isPublic ? "border-foreground bg-muted/50" : "border-border"
                )}
              >
                <Lock className="h-4 w-4" />
                <div className="text-left">
                  <p className="font-medium">Private</p>
                  <p className="text-xs text-muted-foreground">Only invited attendees</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 1: Schedule */}
      {step === 1 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 rounded-lg border p-3 text-sm text-muted-foreground">
            <CalendarDays className="h-4 w-4 shrink-0" />
            <p>Set when your event starts and ends. We use this to surface it in discovery at the right time.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="startsAt">Starts at *</Label>
              <Input
                id="startsAt"
                type="datetime-local"
                {...register("startsAt")}
              />
              {errors.startsAt && (
                <p className="text-xs text-destructive">{errors.startsAt.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="endsAt">Ends at *</Label>
              <Input
                id="endsAt"
                type="datetime-local"
                {...register("endsAt")}
              />
              {errors.endsAt && (
                <p className="text-xs text-destructive">{errors.endsAt.message}</p>
              )}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="timezone">Timezone</Label>
            <Input
              id="timezone"
              placeholder="e.g. America/New_York"
              {...register("timezone")}
            />
          </div>
        </div>
      )}

      {/* Step 2: Topics */}
      {step === 2 && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Pick topics that define this event. We use these to match attendees with shared interests.
          </p>
          {errors.topicIds && (
            <p className="text-xs text-destructive">{errors.topicIds.message}</p>
          )}
          {Object.entries(grouped).map(([category, items]) => (
            <div key={category}>
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                {category}
              </p>
              <div className="flex flex-wrap gap-2">
                {items.map((interest) => (
                  <button
                    key={interest.id}
                    type="button"
                    onClick={() => toggleTopic(interest.id)}
                  >
                    <Badge
                      variant={selectedTopics.includes(interest.id) ? "default" : "outline"}
                      className="cursor-pointer transition-colors"
                    >
                      {interest.name}
                    </Badge>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Step 3: Community goals */}
      {step === 3 && (
        <div className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="networkingIntent">Networking intent</Label>
            <Textarea
              id="networkingIntent"
              placeholder="What kinds of connections should attendees make here? E.g. 'Find collaborators for AI projects'"
              rows={3}
              {...register("networkingIntent")}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="communityGoals">Community goals</Label>
            <Textarea
              id="communityGoals"
              placeholder="What do you want this community to be known for after the event?"
              rows={3}
              {...register("communityGoals")}
            />
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Discussion prompts</Label>
              <Button type="button" variant="ghost" size="sm" onClick={addPrompt} className="gap-1 text-xs">
                <Plus className="h-3 w-3" /> Add prompt
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Seed your event community with starter questions to get conversations going.
            </p>
            {prompts.map((p, i) => (
              <div key={i} className="flex gap-2">
                <Input
                  placeholder={`e.g. What problem are you most excited to solve in 2026?`}
                  value={p}
                  onChange={(e) => updatePrompt(i, e.target.value)}
                />
                {prompts.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removePrompt(i)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 4: Review */}
      {step === 4 && (
        <div className="space-y-4 text-sm">
          <p className="text-muted-foreground">Review everything before publishing.</p>
          <div className="rounded-lg border divide-y">
            <ReviewRow label="Title" value={watchedValues.title} />
            <ReviewRow label="Category" value={watchedValues.category ?? "—"} />
            <ReviewRow
              label="Visibility"
              value={watchedValues.isPublic ? "Public" : "Private"}
            />
            <ReviewRow
              label="Starts"
              value={
                watchedValues.startsAt
                  ? new Date(watchedValues.startsAt).toLocaleString()
                  : "—"
              }
            />
            <ReviewRow
              label="Ends"
              value={
                watchedValues.endsAt
                  ? new Date(watchedValues.endsAt).toLocaleString()
                  : "—"
              }
            />
            <ReviewRow label="Topics" value={`${selectedTopics.length} selected`} />
            <ReviewRow
              label="Discussion prompts"
              value={`${prompts.filter(Boolean).length} added`}
            />
          </div>
        </div>
      )}

      {/* Nav */}
      <div className="mt-8 flex items-center justify-between">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setStep((s) => s - 1)}
          disabled={step === 0}
          className="gap-1"
        >
          <ChevronLeft className="h-4 w-4" /> Back
        </Button>

        {step < STEPS.length - 1 ? (
          <Button
            type="button"
            size="sm"
            disabled={!canAdvance()}
            onClick={() => setStep((s) => s + 1)}
            className="gap-1"
          >
            Next <ChevronRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button type="submit" size="sm" disabled={loading} className="gap-1">
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Publish event
          </Button>
        )}
      </div>
    </form>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between px-4 py-2.5">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
