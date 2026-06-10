import type {
  LoginResponse,
  RefreshTokenResponse,
  RegisterResponse,
} from "@/types/index.type";
import { apiFetch } from "./fetch";

type RegisterPayload = {
  name: string;
  email: string;
  password: string;
};

type LoginPayload = {
  email: string;
  password: string;
};

export async function registerService(
  payload: RegisterPayload,
): Promise<RegisterResponse> {
  return apiFetch<RegisterResponse>("/auth/register", {
    method: "POST",
    body: payload,
  });
}

export async function loginService(
  payload: LoginPayload,
): Promise<LoginResponse> {
  return apiFetch<LoginResponse>("/auth/login", {
    method: "POST",
    body: payload,
  });
}

export async function logoutService(
  accessToken: string,
): Promise<{ success: boolean; message: string }> {
  return apiFetch<{ success: boolean; message: string }>("/auth/logout", {
    method: "POST",
    accessToken,
  });
}

export async function refreshTokenService(
  refreshToken: string,
): Promise<RefreshTokenResponse> {
  return apiFetch<RefreshTokenResponse>("/auth/refresh-token", {
    method: "POST",
    body: { refreshToken },
  });
}
