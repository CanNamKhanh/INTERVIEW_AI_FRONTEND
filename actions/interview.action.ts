"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  createInterviewService,
  deleteInterviewService,
  endInterviewService,
  getAllInterviewsService,
  type CreateInterviewPayload,
  type DeleteInterviewPayload,
  type EndInterviewPayload,
} from "@/services/interview.service";
import { apiFetchServer } from "@/services/fetch";
import type {
  ApiResponse,
  Interview,
  IndustryCategory,
} from "@/types/index.type";
import { tryRefreshToken } from "./auth.action";

async function getValidToken(): Promise<string> {
  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;
  if (!token) redirect("/");
  return token;
}

export async function getAllInterviewsAction(
  tokenOverride?: string,
): Promise<ApiResponse<Interview[]>> {
  const accessToken = tokenOverride ?? (await getValidToken());
  const result = await getAllInterviewsService(accessToken);
  if (!result.success && (result as { status?: number }).status === 401) {
    const newToken = await tryRefreshToken();
    if (!newToken) redirect("/");
    return getAllInterviewsService(newToken);
  }
  return result;
}

export async function createInterviewAction(
  payload: CreateInterviewPayload,
): Promise<ApiResponse<Interview>> {
  const accessToken = await getValidToken();
  return createInterviewService(payload, accessToken);
}

export async function endInterviewAction(
  payload: EndInterviewPayload,
): Promise<ApiResponse<Interview>> {
  const accessToken = await getValidToken();
  return endInterviewService(payload, accessToken);
}

export async function deleteInterviewAction(
  payload: DeleteInterviewPayload,
): Promise<ApiResponse<undefined>> {
  const accessToken = await getValidToken();
  return deleteInterviewService(payload, accessToken);
}

export async function getCategoriesAction(): Promise<
  ApiResponse<IndustryCategory[]>
> {
  const accessToken = await getValidToken();
  return apiFetchServer<ApiResponse<IndustryCategory[]>>(
    "/industry-category/all",
    { method: "GET", accessToken },
    tryRefreshToken,
  );
}
