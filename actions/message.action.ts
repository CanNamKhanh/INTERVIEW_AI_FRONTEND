"use server";

import { cookies } from "next/headers";
import {
  getMessagesByInterviewService,
  sendMessageService,
  type SendMessagePayload,
} from "@/services/message.service";
import type { ApiResponse, Message } from "@/types/index.type";

type SendMessageResponse = {
  success: boolean;
  message: string;
  data: {
    userMessage: Message;
    aiMessage: Message;
  };
};

async function getAccessToken(): Promise<string> {
  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;
  if (!token) throw new Error("Unauthorized");
  return token;
}

export async function sendMessageAction(
  payload: SendMessagePayload,
): Promise<SendMessageResponse> {
  const accessToken = await getAccessToken();
  return sendMessageService(payload, accessToken);
}

export async function getMessagesByInterviewAction(
  interviewId: string,
): Promise<ApiResponse<Message[]>> {
  const accessToken = await getAccessToken();
  return getMessagesByInterviewService(interviewId, accessToken);
}
