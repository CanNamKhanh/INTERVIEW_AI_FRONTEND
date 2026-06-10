import { z } from "zod";

const interviewTypeValues = [
  "TECHNICAL",
  "BEHAVIORAL",
  "SYSTEM_DESIGN",
  "HR",
  "MIXED",
] as const;

export const createInterviewSchema = z.object({
  categoryId: z.string().uuid().optional(),
  title: z.string().min(1, "Title is required"),
  position: z.string().min(1, "Position is required"),
  level: z.string().min(1, "Level is required"),
  yearsOfExperience: z.number().int().min(0).optional(),
  type: z.enum(interviewTypeValues, { message: "Invalid interview type" }),
  language: z.string().optional(),
  targetDuration: z.number().int().min(1).optional(),
  questionCount: z.number().int().min(1).optional(),
});

export const endInterviewSchema = z.object({
  interviewId: z.string().uuid("Invalid interview ID"),
});

export const deleteInterviewSchema = z.object({
  interviewId: z.string().uuid("Invalid interview ID"),
});

export type CreateInterviewSchema = z.infer<typeof createInterviewSchema>;
export type EndInterviewSchema = z.infer<typeof endInterviewSchema>;
export type DeleteInterviewSchema = z.infer<typeof deleteInterviewSchema>;
