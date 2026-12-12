import axios from "axios";
import {
  deleteCookie,
  getCookie,
  setCookie,
} from "@tanstack/react-start/server";
import type { AxiosRequestConfig } from "axios";
import { env } from "@/env";
import { parseJwt } from "@/lib/jwt";

export function getApiBaseUrl(): string {
  const raw = (
    (typeof process !== "undefined" ? process.env.SERVER_URL : undefined) ||
    env.SERVER_URL
  ).replace(/\/+$/, "");
  if (raw.endsWith("/api/v1")) return raw;
  if (raw.endsWith("/api")) return `${raw}/v1`;
  return `${raw}/api/v1`;
}

export const api = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

const COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

const SESSION_COOKIES = [
  "token",
  "refresh_token",
  "user",
  "koperasiList",
  "koperasiActive",
  "anggota",
  "permissions",
] as const;

const pendingRefreshMap = new Map<string, Promise<string | null>>();

function clearSessionCookies(): void {
  for (const name of SESSION_COOKIES) {
    try {
      deleteCookie(name);
    } catch {
      // ignore cookie deletion errors
    }
  }
}

async function getOrRotateToken(refreshToken: string): Promise<string | null> {
  const existing = pendingRefreshMap.get(refreshToken);
  if (existing) {
    return existing;
  }

  const refreshPromise = (async () => {
    try {
      const response = await axios.post<{
        data?: { access_token?: string; refresh_token?: string };
      }>(
        `${getApiBaseUrl()}/auth/refresh`,
        { refresh_token: refreshToken },
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        },
      );

      const nextAccessToken = response.data.data?.access_token;
      const nextRefreshToken = response.data.data?.refresh_token;

      if (!nextAccessToken) {
        return null;
      }

      const isProd = env.VITE_ENV === "production";
      setCookie("token", nextAccessToken, {
        httpOnly: false,
        secure: isProd,
        sameSite: "strict",
        path: "/",
        maxAge: COOKIE_MAX_AGE,
      });

      if (nextRefreshToken) {
        setCookie("refresh_token", nextRefreshToken, {
          httpOnly: true,
          secure: isProd,
          sameSite: "strict",
          path: "/",
          maxAge: COOKIE_MAX_AGE,
        });
      }

      return nextAccessToken;
    } catch {
      return null;
    } finally {
      pendingRefreshMap.delete(refreshToken);
    }
  })();

  pendingRefreshMap.set(refreshToken, refreshPromise);
  return refreshPromise;
}

function isAuthEndpoint(url?: string): boolean {
  if (!url) return false;
  return (
    url.includes("/auth/login") ||
    url.includes("/auth/login-google") ||
    url.includes("/auth/refresh")
  );
}

api.interceptors.request.use(async (config) => {
  config.baseURL = getApiBaseUrl();
  if (!isAuthEndpoint(config.url)) {
    let token = getCookie("token");
    const refreshToken = getCookie("refresh_token");

    if (refreshToken) {
      const payload = parseJwt(token);
      const nowSeconds = Math.floor(Date.now() / 1000);
      const needsRefresh =
        !token || !payload?.exp || payload.exp - nowSeconds <= 60;

      if (needsRefresh) {
        const rotated = await getOrRotateToken(refreshToken);
        if (rotated) {
          token = rotated;
        }
      }
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  const koperasiActiveCookie = getCookie("koperasiActive");
  if (koperasiActiveCookie) {
    try {
      const parsed = JSON.parse(decodeURIComponent(koperasiActiveCookie));
      const coopId = parsed?.koperasi?.id ?? parsed?.cooperative?.id;
      if (coopId != null) {
        config.headers["X-Cooperative-Id"] = String(coopId);
      }
    } catch {
      // ignore invalid JSON
    }
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as
      (AxiosRequestConfig & { _retry?: boolean }) | undefined;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthEndpoint(originalRequest.url)
    ) {
      originalRequest._retry = true;
      const refreshToken = getCookie("refresh_token");

      if (refreshToken) {
        const newAccessToken = await getOrRotateToken(refreshToken);
        if (newAccessToken) {
          originalRequest.headers = {
            ...originalRequest.headers,
            Authorization: `Bearer ${newAccessToken}`,
          };
          return api(originalRequest);
        }
      }

      clearSessionCookies();
    }

    return Promise.reject(error);
  },
);
