import type { ApiResponse, Feedback } from "@/types/index.type";
import { apiFetch } from "./fetch";

export async function getFeedbackByInterviewService(
  interviewId: string,
  accessToken: string,
): Promise<ApiResponse<Feedback>> {
  return apiFetch<ApiResponse<Feedback>>(`/feedback/${interviewId}`, {
    method: "GET",
    accessToken,
  });
}
