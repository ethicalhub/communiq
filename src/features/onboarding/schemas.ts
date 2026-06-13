import { z } from "zod";

export const onboardingSchema = z.object({
  role: z.enum(["ATTENDEE", "ORGANIZER", "SPEAKER"]),
  title: z.string().min(1, "Title is required").max(100),
  company: z.string().max(100).optional(),
  bio: z.string().max(500).optional(),
  location: z.string().max(100).optional(),
  twitterHandle: z.string().max(50).optional(),
  linkedinUrl: z.string().url("Enter a valid URL").optional().or(z.literal("")),
  githubHandle: z.string().max(50).optional(),
  website: z.string().url("Enter a valid URL").optional().or(z.literal("")),
  networkingGoals: z.string().max(500).optional(),
  learningFocus: z.string().max(500).optional(),
  interestIds: z.array(z.string()).min(1, "Select at least one interest"),
});

export type OnboardingInput = z.infer<typeof onboardingSchema>;
