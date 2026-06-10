import type { ApiResponse, Message } from "@/types/index.type";
import { apiFetch } from "./fetch";

export type SendMessagePayload = {
  interviewId: string;
  content: string;
};

type SendMessageResponse = {
  success: boolean;
  message: string;
  data: {
    userMessage: Message;
    aiMessage: Message;
  };
};

export async function sendMessageService(
  payload: SendMessagePayload,
  accessToken: string,
): Promise<SendMessageResponse> {
  return apiFetch<SendMessageResponse>("/message/send", {
    method: "POST",
    body: payload,
    accessToken,
  });
}

export async function getMessagesByInterviewService(
  interviewId: string,
  accessToken: string,
): Promise<ApiResponse<Message[]>> {
  return apiFetch<ApiResponse<Message[]>>(`/message/${interviewId}`, {
    method: "GET",
    accessToken,
  });
}
