import { z } from "zod";

export const createEventSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(120),
  description: z.string().max(2000).optional(),
  category: z.string().max(60).optional(),
  bannerUrl: z.url("Enter a valid URL").optional().or(z.literal("")),
  startsAt: z.string().min(1, "Start date is required"),
  endsAt: z.string().min(1, "End date is required"),
  timezone: z.string().optional(),
  networkingIntent: z.string().max(500).optional(),
  communityGoals: z.string().max(500).optional(),
  isPublic: z.boolean().optional(),
  topicIds: z.array(z.string()).min(1, "Select at least one topic"),
  prompts: z.array(z.string().max(200)).optional(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
