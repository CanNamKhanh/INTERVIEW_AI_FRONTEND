"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  loginService,
  logoutService,
  refreshTokenService,
  registerService,
} from "@/services/auth.service";
import { apiFetchServer } from "@/services/fetch";
import type {
  LoginResponse,
  RefreshTokenResponse,
  RegisterResponse,
  User,
} from "@/types/index.type";

type RegisterPayload = { name: string; email: string; password: string };
type LoginPayload = { email: string; password: string };

const cookieConfig = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

async function setAuthCookies(accessToken: string, refreshToken: string) {
  const cookieStore = await cookies();
  cookieStore.set("accessToken", accessToken, {
    ...cookieConfig,
    maxAge: 60 * 15,
  });
  cookieStore.set("refreshToken", refreshToken, {
    ...cookieConfig,
    maxAge: 60 * 60 * 24 * 7,
  });
}

async function clearAuthCookies() {
  const cookieStore = await cookies();
  cookieStore.delete("accessToken");
  cookieStore.delete("refreshToken");
}

export async function registerAction(
  payload: RegisterPayload,
): Promise<RegisterResponse> {
  return registerService(payload);
}

export async function loginAction(
  payload: LoginPayload,
): Promise<LoginResponse> {
  const result = await loginService(payload);
  if (result.success) {
    await setAuthCookies(result.data.accessToken, result.data.refreshToken);
  }
  return result;
}

export async function logoutAction(): Promise<{
  success: boolean;
  message: string;
}> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;
  if (accessToken) await logoutService(accessToken);
  await clearAuthCookies();
  return { success: true, message: "Logged out successfully" };
}

export async function tryRefreshToken(): Promise<string | null> {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get("refreshToken")?.value;
  if (!refreshToken) return null;

  const result = await refreshTokenService(refreshToken);

  if (!result.success) {
    await clearAuthCookies();
    return null;
  }

  await setAuthCookies(result.data.accessToken, result.data.refreshToken);
  return result.data.accessToken;
}

export async function getSessionAction(): Promise<{
  accessToken: string | null;
}> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value ?? null;
  return { accessToken };
}

export async function getMeAction(): Promise<{
  success: boolean;
  message: string;
  data: User | null;
}> {
  const cookieStore = await cookies();
  let accessToken = cookieStore.get("accessToken")?.value;

  if (!accessToken) {
    const renewedToken = await tryRefreshToken();
    if (!renewedToken) {
      return { success: false, message: "Unauthorized", data: null };
    }
    accessToken = renewedToken;
  }

  return apiFetchServer<{
    success: boolean;
    message: string;
    data: User | null;
  }>("/user/me", { method: "GET", accessToken }, tryRefreshToken);
}
