import { z } from "zod";

export const getFeedbackSchema = z.object({
  interviewId: z.string().uuid("Invalid interview ID"),
});

export type GetFeedbackSchema = z.infer<typeof getFeedbackSchema>;
