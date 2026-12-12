import { createServerFn } from "@tanstack/react-start";
import { api } from "./api";
import { handleApiError } from "./errorService";
import type {
  AnggotaOption,
  JabatanOption,
  PengurusRecord,
  PengurusStatus,
  PengurusUpsertPayload,
} from "@/components/koperasi/pengurus/types";

export type PengurusParams = {
  page?: number;
  per_page?: number;
  search?: string;
};

export type PengurusListResponse = {
  data: Array<PengurusRecord>;
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
};

type BackendOfficer = {
  id: number;
  start_year: number;
  end_year: number | null;
  status: "active" | "completed";
  member: {
    id: number;
    name: string;
    email: string;
    profile_photo: string | null;
  };
  position: {
    id: number;
    name: string;
    type: string;
    allow_multiple: boolean;
  };
};

type PengurusListApiResponse = {
  status: string;
  message: string;
  data: Array<BackendOfficer>;
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
};

type PengurusMutationResponse = {
  status: string;
  message: string;
  data: BackendOfficer;
};

type AnggotaDropdownApiResponse = {
  status: string;
  message: string;
  data: Array<{
    id: number;
    name: string;
    email: string;
    profile_photo?: string | null;
  }>;
};

type JabatanDropdownApiResponse = {
  status: string;
  message: string;
  data: Array<{
    id: number;
    name: string;
    type: string;
    allow_multiple: boolean;
  }>;
};

function toBackendStatus(status: PengurusStatus): "active" | "completed" {
  return status === "selesai" ? "completed" : "active";
}

function fromBackendStatus(status: string): PengurusStatus {
  return status === "completed" ? "selesai" : "aktif";
}

function fromPositionType(type: string): string {
  switch (type) {
    case "chairperson":
      return "ketua";
    case "secretary":
      return "sekretaris";
    case "treasurer":
      return "bendahara";
    default:
      return "lain-lain";
  }
}

function mapOfficer(row: BackendOfficer): PengurusRecord {
  return {
    id: row.id,
    anggotaId: row.member.id,
    jabatanId: row.position.id,
    nama: row.member.name,
    email: row.member.email,
    avatar: row.member.profile_photo ?? null,
    jabatan: row.position.name,
    kategori: fromPositionType(row.position.type),
    mulaiMenjabat: row.start_year,
    selesaiMenjabat: row.end_year ?? null,
    status: fromBackendStatus(row.status),
  };
}

export const getPengurusList = createServerFn({ method: "GET" })
  .validator((data?: { params?: PengurusParams }) => data)
  .handler(async ({ data }) => {
    try {
      const response = await api.get<PengurusListApiResponse>("/officers", {
        params: data?.params,
      });

      return {
        data: response.data.data.map(mapOfficer),
        current_page: response.data.meta.current_page,
        last_page: response.data.meta.last_page,
        per_page: response.data.meta.per_page,
        total: response.data.meta.total,
      } satisfies PengurusListResponse;
    } catch (error) {
      handleApiError(error);
    }
  });

export const getAnggotaDropdown = createServerFn({ method: "GET" }).handler(
  async () => {
    try {
      const response =
        await api.get<AnggotaDropdownApiResponse>("/members/dropdown");
      return response.data.data.map((row): AnggotaOption => ({
        id: row.id,
        nama: row.name,
        email: row.email,
        photo_profile: row.profile_photo ?? null,
      }));
    } catch (error) {
      handleApiError(error);
    }
  },
);

export const getJabatanDropdown = createServerFn({ method: "GET" }).handler(
  async () => {
    try {
      const response = await api.get<JabatanDropdownApiResponse>(
        "/positions/dropdown",
      );
      return response.data.data.map((row): JabatanOption => ({
        id: row.id,
        nama_posisi: row.name,
        jenis_posisi: fromPositionType(row.type),
        multiple: Boolean(row.allow_multiple),
      }));
    } catch (error) {
      handleApiError(error);
    }
  },
);

export const createPengurus = createServerFn({ method: "POST" })
  .validator((data: { payload: PengurusUpsertPayload }) => data)
  .handler(async ({ data }) => {
    try {
      const response = await api.post<PengurusMutationResponse>("/officers", {
        member_id: data.payload.anggotaId,
        position_id: data.payload.jabatanId,
        start_year: data.payload.mulaiMenjabat,
        end_year: data.payload.selesaiMenjabat ?? null,
        status: toBackendStatus(data.payload.status),
      });
      return mapOfficer(response.data.data);
    } catch (error) {
      handleApiError(error);
    }
  });

export const updatePengurus = createServerFn({ method: "POST" })
  .validator((data: { id: number; payload: PengurusUpsertPayload }) => data)
  .handler(async ({ data }) => {
    try {
      const response = await api.put<PengurusMutationResponse>(
        `/officers/${data.id}`,
        {
          position_id: data.payload.jabatanId,
          start_year: data.payload.mulaiMenjabat,
          end_year: data.payload.selesaiMenjabat ?? null,
          status: toBackendStatus(data.payload.status),
        },
      );
      return mapOfficer(response.data.data);
    } catch (error) {
      handleApiError(error);
    }
  });

export const akhiriPengurus = createServerFn({ method: "POST" })
  .validator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    try {
      const response = await api.patch<PengurusMutationResponse>(
        `/officers/${data.id}/end`,
      );
      return mapOfficer(response.data.data);
    } catch (error) {
      handleApiError(error);
    }
  });

export const deletePengurus = createServerFn({ method: "POST" })
  .validator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    try {
      const response = await api.delete(`/officers/${data.id}`);
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  });
