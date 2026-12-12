import { createServerFn } from "@tanstack/react-start";
import {
  deleteCookie,
  getCookie,
  setCookie,
} from "@tanstack/react-start/server";
import { parseCookie } from "cookie";
import { api } from "./api";
import { handleApiError } from "./errorService";
import { env } from "@/env";

export type User = {
  id: number;
  email: string;
  photo_profile: string | null;
};

export type Anggota = {
  id: number;
  nama: string;
  email: string;
  photo_profile: string | null;
};

export type Koperasi = {
  koperasi: {
    id: number;
    nama: string;
  };
  anggota: Anggota;
  permissions: Array<string>;
};

export type BackendUser = {
  id: number;
  email: string;
  profile_photo: string | null;
};

export type BackendCooperativeItem = {
  cooperative: {
    id: number;
    name: string;
  };
  member: {
    id: number;
    name: string;
    email: string;
    profile_photo: string | null;
  };
  permissions: Array<string>;
};

export type BackendLoginData = {
  token_type: string;
  access_token: string;
  refresh_token: string;
  expires_in: number;
  user: BackendUser;
  cooperatives: Array<BackendCooperativeItem>;
};

export type LoginResponse = {
  status: string;
  message: string;
  data: BackendLoginData;
};

export function mapBackendUser(user: BackendUser): User {
  return {
    id: user.id,
    email: user.email,
    photo_profile: user.profile_photo ?? null,
  };
}

export function mapBackendCooperatives(
  cooperatives: Array<BackendCooperativeItem>,
): Array<Koperasi> {
  return cooperatives.map((item) => ({
    koperasi: {
      id: item.cooperative.id,
      nama: item.cooperative.name,
    },
    anggota: {
      id: item.member.id,
      nama: item.member.name,
      email: item.member.email,
      photo_profile: item.member.profile_photo ?? null,
    },
    permissions: Array.isArray(item.permissions) ? item.permissions : [],
  }));
}

function setAuthCookies(data: BackendLoginData): void {
  const isProd = env.VITE_ENV === "production";
  const maxAge = 60 * 60 * 24 * 7;

  const user = mapBackendUser(data.user);
  const koperasiList = mapBackendCooperatives(data.cooperatives);
  const active = koperasiList[0] as Koperasi | undefined;

  setCookie("token", data.access_token, {
    httpOnly: false,
    secure: isProd,
    sameSite: "strict",
    path: "/",
    maxAge,
  });

  setCookie("refresh_token", data.refresh_token, {
    httpOnly: true,
    secure: isProd,
    sameSite: "strict",
    path: "/",
    maxAge,
  });

  setCookie("user", JSON.stringify(user), {
    httpOnly: false,
    secure: isProd,
    sameSite: "strict",
    path: "/",
    maxAge,
  });

  setCookie("koperasiList", JSON.stringify(koperasiList), {
    httpOnly: false,
    secure: isProd,
    sameSite: "strict",
    path: "/",
    maxAge,
  });

  if (active) {
    setCookie("koperasiActive", JSON.stringify(active), {
      httpOnly: false,
      secure: isProd,
      sameSite: "strict",
      path: "/",
      maxAge,
    });

    setCookie("anggota", JSON.stringify(active.anggota), {
      httpOnly: false,
      secure: isProd,
      sameSite: "strict",
      path: "/",
      maxAge,
    });

    setCookie("permissions", JSON.stringify(active.permissions), {
      httpOnly: false,
      secure: isProd,
      sameSite: "strict",
      path: "/",
      maxAge,
    });
  }
}

export const login = createServerFn({ method: "POST" })
  .validator((data: { email: string; password: string }) => data)
  .handler(async ({ data }) => {
    try {
      const response = await api.post<LoginResponse>("/auth/login", {
        email: data.email,
        password: data.password,
      });

      const loginData = response.data.data;
      setAuthCookies(loginData);

      return {
        user: mapBackendUser(loginData.user),
        koperasi: mapBackendCooperatives(loginData.cooperatives),
      };
    } catch (error) {
      handleApiError(error);
    }
  });

export const loginWithGoogle = createServerFn({ method: "POST" })
  .validator((data: { id_token: string }) => data)
  .handler(async ({ data }) => {
    try {
      const response = await api.post<LoginResponse>("/auth/login-google", {
        id_token: data.id_token,
      });

      const loginData = response.data.data;
      setAuthCookies(loginData);

      return {
        user: mapBackendUser(loginData.user),
        koperasi: mapBackendCooperatives(loginData.cooperatives),
      };
    } catch (error) {
      handleApiError(error);
    }
  });

export const logout = createServerFn({ method: "POST" }).handler(async () => {
  const refreshToken = getCookie("refresh_token");
  try {
    if (refreshToken) {
      await api.post("/auth/logout", { refresh_token: refreshToken });
    }
  } catch {
    // Tetap bersihkan cookie sesi meskipun request logout ke server gagal
  }

  const cookieNames = [
    "token",
    "refresh_token",
    "user",
    "koperasiList",
    "koperasiActive",
    "anggota",
    "permissions",
  ] as const;

  for (const name of cookieNames) {
    deleteCookie(name);
  }
});

export function isAuthenticated(): boolean {
  if (typeof document === "undefined") {
    return false;
  }

  const cookies = parseCookie(document.cookie);
  return !!cookies.token;
}
