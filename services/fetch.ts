import type { RefreshTokenResponse } from "@/types/index.type";

function getBaseUrl(): string {
  if (typeof window === "undefined") {
    return process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "";
  }
  return process.env.NEXT_PUBLIC_API_URL ?? "";
}

export type FetchOptions = Omit<RequestInit, "body"> & {
  body?: Record<string, unknown>;
  accessToken?: string;
};

export async function executeRequest<T>(
  endpoint: string,
  options: FetchOptions,
): Promise<{ data: T; status: number }> {
  const { body, accessToken, headers, ...rest } = options;

  const url = `${getBaseUrl()}${endpoint}`;

  const response = await fetch(url, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...headers,
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const json = (await response.json()) as T;
  return { data: json, status: response.status };
}

async function attemptRefresh(
  refreshToken: string,
): Promise<RefreshTokenResponse> {
  const { data } = await executeRequest<RefreshTokenResponse>(
    "/auth/refresh-token",
    {
      method: "POST",
      body: { refreshToken },
    },
  );
  return data;
}

export type ApiFetchContext = {
  getAccessToken: () => Promise<string | undefined>;
  getRefreshToken: () => Promise<string | undefined>;
  onTokenRefreshed: (
    accessToken: string,
    refreshToken: string,
  ) => Promise<void>;
  onRefreshFailed: () => Promise<void>;
};

export async function apiFetch<T>(
  endpoint: string,
  options: FetchOptions,
  context?: ApiFetchContext,
): Promise<T> {
  const { data, status } = await executeRequest<T>(endpoint, options);

  if (status !== 401 || !context) {
    return data;
  }

  const refreshToken = await context.getRefreshToken();

  if (!refreshToken) {
    await context.onRefreshFailed();
    return data;
  }

  const refreshResult = await attemptRefresh(refreshToken);

  if (!refreshResult.success) {
    await context.onRefreshFailed();
    return data;
  }

  await context.onTokenRefreshed(
    refreshResult.data.accessToken,
    refreshResult.data.refreshToken,
  );

  const { data: retryData } = await executeRequest<T>(endpoint, {
    ...options,
    accessToken: refreshResult.data.accessToken,
  });

  return retryData;
}

export async function apiFetchServer<T>(
  endpoint: string,
  options: FetchOptions,
  tryRefresh: () => Promise<string | null>,
): Promise<T> {
  const { data, status } = await executeRequest<T>(endpoint, options);

  if (status !== 401) {
    return data;
  }

  console.log("🔄 401 detected. Attempting silent token refresh...");
  const newToken = await tryRefresh();

  if (!newToken) {
    console.log("❌ Refresh failed — tokens expired or invalid.");
    return data;
  }

  console.log("✅ Token refreshed. Retrying original request...");
  const { data: retryData } = await executeRequest<T>(endpoint, {
    ...options,
    accessToken: newToken,
  });

  return retryData;
}
