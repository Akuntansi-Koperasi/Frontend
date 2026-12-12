import { createServerFn } from "@tanstack/react-start";
import { api } from "./api";
import { handleApiError } from "./errorService";
import type {
  AnggotaDropdownOption,
  AnggotaGender,
  AnggotaRecord,
  AnggotaStatus,
  AnggotaUpsertPayload,
} from "@/components/koperasi/anggota/types";

export type { AnggotaDropdownOption, AnggotaRecord, AnggotaUpsertPayload };

export type AnggotaParams = {
  page?: number;
  per_page?: number;
  search?: string;
};

export type AnggotaListResponse = {
  data: Array<AnggotaRecord>;
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
};

type BackendMember = {
  id: number;
  name: string;
  identity_number: string | null;
  email: string;
  phone: string;
  gender: "male" | "female";
  profile_photo: string | null;
  joined_at: string;
  exited_at: string | null;
  status: "permanent" | "temporary" | "exited";
  access_status: "active" | "inactive";
  user: {
    id: number;
    email: string;
    profile_photo: string | null;
  } | null;
  role: {
    id: number;
    name: string;
  } | null;
};

type AnggotaListApiResponse = {
  status: string;
  message: string;
  data: Array<BackendMember>;
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
};

type AnggotaDropdownApiResponse = {
  status: string;
  message: string;
  data: Array<{ id: number; name: string }>;
};

type AnggotaMutationResponse = {
  status: string;
  message: string;
  data: BackendMember;
};

function toBackendGender(gender: AnggotaGender): "male" | "female" {
  return gender === "wanita" ? "female" : "male";
}

function fromBackendGender(gender: string): AnggotaGender {
  return gender === "female" ? "wanita" : "pria";
}

function toBackendStatus(
  status: AnggotaStatus,
): "permanent" | "temporary" | "exited" {
  if (status === "tidak tetap") return "temporary";
  if (status === "keluar") return "exited";
  return "permanent";
}

function fromBackendStatus(status: string): AnggotaStatus {
  if (status === "temporary") return "tidak tetap";
  if (status === "exited") return "keluar";
  return "tetap";
}

function mapMember(row: BackendMember): AnggotaRecord {
  const isActive = row.access_status === "active";
  return {
    id: row.id,
    nama: row.name,
    ktp: row.identity_number ?? null,
    email: row.email,
    telp: row.phone,
    gender: fromBackendGender(row.gender),
    photo_profile: row.profile_photo ?? null,
    tanggal_masuk: row.joined_at,
    tanggal_keluar: row.exited_at ?? null,
    status: fromBackendStatus(row.status),
    akses_sistem: isActive,
    akses: isActive ? "aktif" : "nonaktif",
    user: row.user
      ? {
          id: row.user.id,
          email: row.user.email,
          photo_profile: row.user.profile_photo ?? null,
        }
      : null,
    role: row.role ?? null,
  };
}

function toBackendPayload(payload: AnggotaUpsertPayload) {
  return {
    name: payload.nama,
    identity_number: payload.ktp,
    email: payload.email,
    phone: payload.telp,
    gender: toBackendGender(payload.gender),
    profile_photo: payload.photo_profile,
    joined_at: payload.tanggal_masuk,
    exited_at: payload.tanggal_keluar,
    status: toBackendStatus(payload.status),
  };
}

export const getAnggotaList = createServerFn({ method: "GET" })
  .validator((data?: { params?: AnggotaParams }) => data)
  .handler(async ({ data }) => {
    try {
      const response = await api.get<AnggotaListApiResponse>("/members", {
        params: data?.params,
      });

      return {
        data: response.data.data.map(mapMember),
        current_page: response.data.meta.current_page,
        last_page: response.data.meta.last_page,
        per_page: response.data.meta.per_page,
        total: response.data.meta.total,
      } satisfies AnggotaListResponse;
    } catch (error) {
      handleApiError(error);
    }
  });

export const getAnggotaDropdown = createServerFn({ method: "GET" }).handler(
  async () => {
    try {
      const response =
        await api.get<AnggotaDropdownApiResponse>("/members/dropdown");
      return response.data.data.map((row) => ({
        id: row.id,
        nama: row.name,
      }));
    } catch (error) {
      handleApiError(error);
    }
  },
);

export const getAnggotaNoUserDropdown = createServerFn({
  method: "GET",
}).handler(async () => {
  try {
    const response = await api.get<AnggotaDropdownApiResponse>(
      "/members/dropdown/no-user",
    );
    return response.data.data.map((row) => ({
      id: row.id,
      nama: row.name,
    }));
  } catch (error) {
    handleApiError(error);
  }
});

export const createAnggota = createServerFn({ method: "POST" })
  .validator((data: { payload: AnggotaUpsertPayload }) => data)
  .handler(async ({ data }) => {
    try {
      const response = await api.post<AnggotaMutationResponse>(
        "/members",
        toBackendPayload(data.payload),
      );
      return mapMember(response.data.data);
    } catch (error) {
      handleApiError(error);
    }
  });

export const updateAnggota = createServerFn({ method: "POST" })
  .validator((data: { id: number; payload: AnggotaUpsertPayload }) => data)
  .handler(async ({ data }) => {
    try {
      const response = await api.put<AnggotaMutationResponse>(
        `/members/${data.id}`,
        toBackendPayload(data.payload),
      );
      return mapMember(response.data.data);
    } catch (error) {
      handleApiError(error);
    }
  });

export const deleteAnggota = createServerFn({ method: "POST" })
  .validator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    try {
      const response = await api.delete(`/members/${data.id}`);
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  });

export const aktifkanAnggota = createServerFn({ method: "POST" })
  .validator((data: { id: number; roleId: number }) => data)
  .handler(async ({ data }) => {
    try {
      const response = await api.patch<AnggotaMutationResponse>(
        `/members/${data.id}/activate`,
        { role_id: data.roleId },
      );
      return mapMember(response.data.data);
    } catch (error) {
      handleApiError(error);
    }
  });
