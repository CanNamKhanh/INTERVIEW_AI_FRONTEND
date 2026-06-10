import type { ApiResponse, Interview, InterviewType } from "@/types/index.type";
import { apiFetch, type ApiFetchContext } from "./fetch";

export type CreateInterviewPayload = {
  category: string;
  title: string;
  position: string;
  level: string;
  yearsOfExperience: number;
  type: InterviewType;
};

export type EndInterviewPayload = {
  interviewId: string;
};

export type DeleteInterviewPayload = {
  interviewId: string;
};

export async function getAllInterviewsService(
  accessToken: string,
  context?: ApiFetchContext,
): Promise<ApiResponse<Interview[]>> {
  return apiFetch<ApiResponse<Interview[]>>(
    "/interview/all",
    { method: "GET", accessToken },
    context,
  );
}

export async function createInterviewService(
  payload: CreateInterviewPayload,
  accessToken: string,
  context?: ApiFetchContext,
): Promise<ApiResponse<Interview>> {
  return apiFetch<ApiResponse<Interview>>(
    "/interview/create",
    { method: "POST", body: payload, accessToken },
    context,
  );
}

export async function endInterviewService(
  payload: EndInterviewPayload,
  accessToken: string,
  context?: ApiFetchContext,
): Promise<ApiResponse<Interview>> {
  return apiFetch<ApiResponse<Interview>>(
    "/interview/end",
    { method: "POST", body: payload, accessToken },
    context,
  );
}

export async function deleteInterviewService(
  payload: DeleteInterviewPayload,
  accessToken: string,
  context?: ApiFetchContext,
): Promise<ApiResponse<undefined>> {
  return apiFetch<ApiResponse<undefined>>(
    "/interview/delete",
    { method: "DELETE", body: payload, accessToken },
    context,
  );
}
