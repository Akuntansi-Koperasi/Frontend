import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { parseCookie, stringifySetCookie } from "cookie";
import type { ProfileData } from "@/services/profileService";
import type { Anggota } from "@/services/authService";
import { getProfile } from "@/services/profileService";
import { env } from "@/env";

function syncProfileStorage(data: ProfileData) {
  if (typeof document === "undefined") return;
  const incomingList = data.koperasi;

  // merge koperasiList: update existing entries with same koperasi.id, keep others
  const cookies = parseCookie(document.cookie);
  const existingRaw = cookies.koperasiList;
  let existingList: Array<any> = [];
  try {
    existingList = existingRaw
      ? JSON.parse(decodeURIComponent(existingRaw))
      : [];
  } catch {
    existingList = [];
  }

  const merged = [...existingList];
  for (const item of incomingList) {
    const id = item.koperasi.id;
    const idx = merged.findIndex((m) => m?.koperasi?.id === id);
    if (idx >= 0) merged[idx] = item;
    else merged.push(item);
  }

  const makeCookie = (name: string, value: string) =>
    stringifySetCookie({
      name,
      value,
      httpOnly: false,
      secure: env.VITE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 24 * 5,
    });

  const userCookie = makeCookie("user", JSON.stringify(data.user));
  const koperasiListCookie = makeCookie("koperasiList", JSON.stringify(merged));

  const existingActiveRaw = cookies.koperasiActive;
  let existingActive = null;
  try {
    existingActive = existingActiveRaw
      ? JSON.parse(decodeURIComponent(existingActiveRaw))
      : null;
  } catch {
    existingActive = null;
  }

  // Prefer keeping currently-selected active koperasi (if it exists in the new list).
  // If none is selected yet, fall back to the first koperasi from the API.
  const preferredActiveId: number | null =
    typeof existingActive?.koperasi?.id === "number"
      ? existingActive.koperasi.id
      : null;

  let nextActive: any = null;
  if (preferredActiveId != null) {
    const idx = merged.findIndex((m) => m?.koperasi?.id === preferredActiveId);
    if (idx >= 0) nextActive = merged[idx];
  }
  if (!nextActive && incomingList.length > 0) {
    const fallbackId = incomingList[0]?.koperasi?.id;
    const idx = merged.findIndex((m) => m?.koperasi?.id === fallbackId);
    nextActive = idx >= 0 ? merged[idx] : incomingList[0];
  }

  const cookiesToSet: Array<string> = [userCookie, koperasiListCookie];

  if (nextActive) {
    const koperasiActiveCookie = makeCookie(
      "koperasiActive",
      JSON.stringify(nextActive),
    );
    const anggotaCookie = makeCookie(
      "anggota",
      JSON.stringify(nextActive.anggota),
    );
    const permissionsCookie = makeCookie(
      "permissions",
      JSON.stringify(nextActive.permissions),
    );
    cookiesToSet.push(koperasiActiveCookie, anggotaCookie, permissionsCookie);
  } else if (existingActive) {
    const koperasiActiveCookie = makeCookie(
      "koperasiActive",
      JSON.stringify(existingActive),
    );
    cookiesToSet.push(koperasiActiveCookie);
    if (existingActive.anggota) {
      cookiesToSet.push(
        makeCookie("anggota", JSON.stringify(existingActive.anggota)),
      );
    }
    if (existingActive.permissions) {
      cookiesToSet.push(
        makeCookie("permissions", JSON.stringify(existingActive.permissions)),
      );
    }
  }

  // Set all cookies individually
  for (const cookieStr of cookiesToSet) {
    document.cookie = cookieStr;
  }
}

function readStoredAnggota(): Anggota | undefined {
  try {
    if (typeof document === "undefined") return undefined;

    const cookies = parseCookie(document.cookie);
    const stored = cookies.anggota;
    if (!stored) return undefined;

    const parsed = JSON.parse(decodeURIComponent(stored));
    return parsed?.user ?? parsed;
  } catch {
    return undefined;
  }
}

export function useUserProfile() {
  const profileFn = useServerFn(getProfile);
  return useQuery<Anggota>({
    queryKey: ["profile"],
    queryFn: async () => {
      const data = await profileFn();
      syncProfileStorage(data);
      const cookies = parseCookie(document.cookie);
      let activeCoopId: number | null = null;
      try {
        const activeParsed = cookies.koperasiActive
          ? JSON.parse(decodeURIComponent(cookies.koperasiActive))
          : null;
        if (typeof activeParsed?.koperasi?.id === "number") {
          activeCoopId = activeParsed.koperasi.id;
        }
      } catch {
        activeCoopId = null;
      }
      const matched =
        activeCoopId != null
          ? data.koperasi.find((item) => item.koperasi.id === activeCoopId)
          : undefined;
      return (matched ?? data.koperasi[0]).anggota;
    },
    placeholderData: readStoredAnggota,
    staleTime: 1000 * 60 * 5,
  });
}
