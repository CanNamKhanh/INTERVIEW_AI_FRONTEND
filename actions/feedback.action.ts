"use server";

import { cookies } from "next/headers";
import { getFeedbackByInterviewService } from "@/services/feedback.service";
import type { ApiResponse, Feedback } from "@/types/index.type";

async function getAccessToken(): Promise<string> {
  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;
  if (!token) throw new Error("Unauthorized");
  return token;
}

export async function getFeedbackByInterviewAction(
  interviewId: string,
): Promise<ApiResponse<Feedback>> {
  const accessToken = await getAccessToken();
  return getFeedbackByInterviewService(interviewId, accessToken);
}
