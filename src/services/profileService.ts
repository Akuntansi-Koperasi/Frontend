import { createServerFn } from "@tanstack/react-start";
import { setCookie } from "@tanstack/react-start/server";
import { api } from "./api";
import { handleApiError } from "./errorService";
import { mapBackendCooperatives, mapBackendUser } from "./authService";
import type {
  BackendCooperativeItem,
  BackendUser,
  Koperasi,
  User,
} from "./authService";
import { env } from "@/env";

export type ProfileData = {
  user: User;
  koperasi: Array<Koperasi>;
};

export type BackendProfileResponse = {
  status: string;
  message: string;
  data: {
    user: BackendUser;
    cooperatives: Array<BackendCooperativeItem>;
  };
};

export const getProfile = createServerFn({ method: "GET" }).handler(
  async (): Promise<ProfileData> => {
    try {
      const response = await api.get<BackendProfileResponse>("/profile/me");
      const raw = response.data.data;
      return {
        user: mapBackendUser(raw.user),
        koperasi: mapBackendCooperatives(raw.cooperatives),
      };
    } catch (error) {
      handleApiError(error);
    }
  },
);

export const switchKoperasi = createServerFn({ method: "POST" })
  .validator((data: { koperasi: Koperasi }) => data)
  .handler(({ data }) => {
    const { koperasi } = data;
    const isProd = env.VITE_ENV === "production";
    const maxAge = 60 * 60 * 24 * 7;

    setCookie("koperasiActive", JSON.stringify(koperasi), {
      httpOnly: false,
      secure: isProd,
      sameSite: "strict",
      path: "/",
      maxAge,
    });

    setCookie("anggota", JSON.stringify(koperasi.anggota), {
      httpOnly: false,
      secure: isProd,
      sameSite: "strict",
      path: "/",
      maxAge,
    });

    setCookie("permissions", JSON.stringify(koperasi.permissions), {
      httpOnly: false,
      secure: isProd,
      sameSite: "strict",
      path: "/",
      maxAge,
    });

    return koperasi;
  });
