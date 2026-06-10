import { z } from "zod";

export const sendMessageSchema = z.object({
  interviewId: z.string().uuid("Invalid interview ID"),
  content: z.string().min(1, "Message content is required"),
});

export type SendMessageSchema = z.infer<typeof sendMessageSchema>;
