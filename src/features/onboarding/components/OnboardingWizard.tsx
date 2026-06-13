"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, ChevronRight, ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { completeOnboarding } from "../actions";
import { onboardingSchema, type OnboardingInput } from "../schemas";

type Role = "ATTENDEE" | "ORGANIZER" | "SPEAKER";

type Interest = { id: string; name: string; category: string | null };

const ROLES: { value: Role; label: string; desc: string }[] = [
  { value: "ATTENDEE", label: "Attendee", desc: "I join events to learn and connect" },
  { value: "ORGANIZER", label: "Organizer", desc: "I run events and build communities" },
  { value: "SPEAKER", label: "Speaker", desc: "I speak at events and share expertise" },
];

const STEPS = ["Role", "Profile", "Goals & links", "Interests"];

export function OnboardingWizard({
  userName,
  interests,
}: {
  userName: string;
  interests: Interest[];
}) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<OnboardingInput>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: { role: "ATTENDEE", interestIds: [] },
  });

  const selectedRole = watch("role");

  const grouped = interests.reduce<Record<string, Interest[]>>((acc, i) => {
    const cat = i.category ?? "Other";
    (acc[cat] ??= []).push(i);
    return acc;
  }, {});

  function toggleInterest(id: string) {
    setSelectedInterests((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      setValue("interestIds", next, { shouldValidate: true });
      return next;
    });
  }

  async function onSubmit(data: OnboardingInput) {
    setLoading(true);
    try {
      const result = await completeOnboarding({ ...data, interestIds: selectedInterests });
      if (result?.error) {
        toast.error(result.error);
      } else {
        router.push("/home");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium">Step {step + 1} of {STEPS.length}</span>
          <span className="text-muted-foreground">{STEPS[step]}</span>
        </div>
        <Progress value={progress} className="h-1.5" />
      </div>

      {/* Step 0: Role */}
      {step === 0 && (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Welcome, <span className="font-medium text-foreground">{userName}</span>. How do you primarily use events?
          </p>
          {ROLES.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => setValue("role", r.value)}
              className={cn(
                "w-full rounded-lg border p-4 text-left transition-colors hover:border-foreground",
                selectedRole === r.value ? "border-foreground bg-muted/50" : "border-border"
              )}
            >
              <p className="font-medium">{r.label}</p>
              <p className="mt-0.5 text-sm text-muted-foreground">{r.desc}</p>
            </button>
          ))}
        </div>
      )}

      {/* Step 1: Profile */}
      {step === 1 && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Job title *</Label>
            <Input id="title" placeholder="e.g. Product Manager" {...register("title")} />
            {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="company">Company</Label>
            <Input id="company" placeholder="e.g. Acme Inc." {...register("company")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input id="location" placeholder="e.g. San Francisco, CA" {...register("location")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bio">Bio</Label>
            <Textarea
              id="bio"
              placeholder="A short description of what you do and care about..."
              rows={3}
              {...register("bio")}
            />
            {errors.bio && <p className="text-xs text-destructive">{errors.bio.message}</p>}
          </div>
        </div>
      )}

      {/* Step 2: Goals & Links */}
      {step === 2 && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="networkingGoals">Networking goals</Label>
            <Textarea
              id="networkingGoals"
              placeholder="What kinds of people or collaborations are you hoping to find?"
              rows={2}
              {...register("networkingGoals")}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="learningFocus">Learning focus</Label>
            <Textarea
              id="learningFocus"
              placeholder="What topics or skills are you focused on right now?"
              rows={2}
              {...register("learningFocus")}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="twitterHandle">X / Twitter</Label>
              <Input id="twitterHandle" placeholder="@handle" {...register("twitterHandle")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="githubHandle">GitHub</Label>
              <Input id="githubHandle" placeholder="username" {...register("githubHandle")} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="linkedinUrl">LinkedIn URL</Label>
            <Input id="linkedinUrl" placeholder="https://linkedin.com/in/..." {...register("linkedinUrl")} />
            {errors.linkedinUrl && <p className="text-xs text-destructive">{errors.linkedinUrl.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="website">Website</Label>
            <Input id="website" placeholder="https://yoursite.com" {...register("website")} />
            {errors.website && <p className="text-xs text-destructive">{errors.website.message}</p>}
          </div>
        </div>
      )}

      {/* Step 3: Interests */}
      {step === 3 && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Select topics you care about — this powers your match recommendations.
          </p>
          {errors.interestIds && (
            <p className="text-xs text-destructive">{errors.interestIds.message}</p>
          )}
          {Object.entries(grouped).length === 0 ? (
            <p className="text-sm text-muted-foreground">No interests available yet — you can add them later.</p>
          ) : (
            Object.entries(grouped).map(([category, items]) => (
              <div key={category}>
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">{category}</p>
                <div className="flex flex-wrap gap-2">
                  {items.map((interest) => (
                    <button
                      key={interest.id}
                      type="button"
                      onClick={() => toggleInterest(interest.id)}
                    >
                      <Badge
                        variant={selectedInterests.includes(interest.id) ? "default" : "outline"}
                        className="cursor-pointer transition-colors"
                      >
                        {interest.name}
                      </Badge>
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Navigation */}
      <div className="mt-8 flex items-center justify-between gap-3">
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
            onClick={() => setStep((s) => s + 1)}
            className="gap-1"
          >
            Next <ChevronRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button type="submit" size="sm" disabled={loading} className="gap-1">
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Finish setup
          </Button>
        )}
      </div>
    </form>
  );
}
