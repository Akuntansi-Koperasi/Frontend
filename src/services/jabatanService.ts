import { createServerFn } from "@tanstack/react-start";
import { api } from "./api";
import { handleApiError } from "./errorService";
import type { JabatanRecord } from "@/components/koperasi/jabatan/types";

export type JabatanParams = {
  page?: number;
  per_page?: number;
  search?: string;
};

export type JabatanListResponse = {
  data: Array<JabatanRecord>;
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
};

type BackendPosition = {
  id: number;
  name: string;
  type: "chairperson" | "secretary" | "treasurer" | "other";
  allow_multiple: boolean;
};

type JabatanListApiResponse = {
  status: string;
  message: string;
  data: Array<BackendPosition>;
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
};

type JabatanMutationResponse = {
  status: string;
  message: string;
  data: BackendPosition;
};

function toBackendType(
  kategori: string,
): "chairperson" | "secretary" | "treasurer" | "other" {
  switch (kategori.toLowerCase()) {
    case "ketua":
      return "chairperson";
    case "sekretaris":
      return "secretary";
    case "bendahara":
      return "treasurer";
    default:
      return "other";
  }
}

function fromBackendType(type: string): string {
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

function mapPosition(row: BackendPosition): JabatanRecord {
  return {
    id: row.id,
    nama: row.name,
    kategori: fromBackendType(row.type),
    multiple: Boolean(row.allow_multiple),
  };
}

export const getJabatanList = createServerFn({ method: "GET" })
  .validator((data?: { params?: JabatanParams }) => data)
  .handler(async ({ data }) => {
    try {
      const response = await api.get<JabatanListApiResponse>("/positions", {
        params: data?.params,
      });

      return {
        data: response.data.data.map(mapPosition),
        current_page: response.data.meta.current_page,
        last_page: response.data.meta.last_page,
        per_page: response.data.meta.per_page,
        total: response.data.meta.total,
      } satisfies JabatanListResponse;
    } catch (error) {
      handleApiError(error);
    }
  });

export const createJabatan = createServerFn({ method: "POST" })
  .validator(
    (data: {
      payload: { nama: string; kategori: string; multiple: boolean };
    }) => data,
  )
  .handler(async ({ data }) => {
    try {
      const response = await api.post<JabatanMutationResponse>("/positions", {
        name: data.payload.nama,
        type: toBackendType(data.payload.kategori),
        allow_multiple: data.payload.multiple,
      });
      return mapPosition(response.data.data);
    } catch (error) {
      handleApiError(error);
    }
  });

export const updateJabatan = createServerFn({ method: "POST" })
  .validator(
    (data: {
      id: number;
      payload: { nama: string; kategori: string; multiple: boolean };
    }) => data,
  )
  .handler(async ({ data }) => {
    try {
      const response = await api.put<JabatanMutationResponse>(
        `/positions/${data.id}`,
        {
          name: data.payload.nama,
          type: toBackendType(data.payload.kategori),
          allow_multiple: data.payload.multiple,
        },
      );
      return mapPosition(response.data.data);
    } catch (error) {
      handleApiError(error);
    }
  });

export const deleteJabatan = createServerFn({ method: "POST" })
  .validator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    try {
      const response = await api.delete(`/positions/${data.id}`);
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  });
