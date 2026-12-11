import { createServerFn } from "@tanstack/react-start";
import { api } from "./api";
import { handleApiError } from "./errorService";

export type KategoriCoaOption = {
  id: number;
  nama: string;
  posisi: string;
};

export type CoaRecord = {
  id: number;
  koperasi_id: number;
  kategori_coa_id: number;
  namaAkun: string;
  kode: string;
  keterangan: string;
  kategori: string;
  posisi?: string;
};

export type CoaParams = {
  page?: number;
  per_page?: number;
  search?: string;
};

export type CoaListResponse = {
  data: Array<CoaRecord>;
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
};

type BackendCoa = {
  id: number;
  cooperative_id: number;
  coa_category_id: number;
  name: string;
  code: string;
  description: string | null;
  category?: {
    id: number;
    name: string;
    position: string;
  };
};

type CoaListApiResponse = {
  status: string;
  message: string;
  data: Array<BackendCoa>;
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
};

type CoaMutationResponse = {
  status: string;
  message: string;
  data: BackendCoa;
};

type KategoriCoaDropdownApiResponse = {
  status: string;
  message: string;
  data: Array<{
    id: number;
    name: string;
    position: string;
  }>;
};

function mapCoa(row: BackendCoa): CoaRecord {
  return {
    id: row.id,
    koperasi_id: row.cooperative_id,
    kategori_coa_id: row.coa_category_id,
    namaAkun: row.name,
    kode: row.code,
    keterangan: row.description ?? "",
    kategori: row.category?.name ?? "",
    posisi: row.category?.position,
  };
}

export const getCoaList = createServerFn({ method: "GET" })
  .validator((data?: { params?: CoaParams }) => data)
  .handler(async ({ data }) => {
    try {
      const response = await api.get<CoaListApiResponse>("/chart-of-accounts", {
        params: data?.params,
      });

      return {
        data: response.data.data.map(mapCoa),
        current_page: response.data.meta.current_page,
        last_page: response.data.meta.last_page,
        per_page: response.data.meta.per_page,
        total: response.data.meta.total,
      } satisfies CoaListResponse;
    } catch (error) {
      handleApiError(error);
    }
  });

export const getKategoriCoaDropdown = createServerFn({ method: "GET" }).handler(
  async () => {
    try {
      const response = await api.get<KategoriCoaDropdownApiResponse>(
        "/default-coa-categories/dropdown",
      );
      return response.data.data.map((row): KategoriCoaOption => ({
        id: row.id,
        nama: row.name,
        posisi: row.position,
      }));
    } catch (error) {
      handleApiError(error);
    }
  },
);

export const createCoa = createServerFn({ method: "POST" })
  .validator(
    (data: {
      payload: {
        kategori_coa_id: number;
        nama: string;
        kode: string;
        deskripsi?: string | null;
      };
    }) => data,
  )
  .handler(async ({ data }) => {
    try {
      const response = await api.post<CoaMutationResponse>(
        "/chart-of-accounts",
        {
          coa_category_id: data.payload.kategori_coa_id,
          name: data.payload.nama,
          code: data.payload.kode,
          description: data.payload.deskripsi ?? null,
        },
      );
      return mapCoa(response.data.data);
    } catch (error) {
      handleApiError(error);
    }
  });

export const updateCoa = createServerFn({ method: "POST" })
  .validator(
    (data: {
      id: number;
      payload: {
        kategori_coa_id: number;
        nama: string;
        kode: string;
        deskripsi?: string | null;
      };
    }) => data,
  )
  .handler(async ({ data }) => {
    try {
      const response = await api.put<CoaMutationResponse>(
        `/chart-of-accounts/${data.id}`,
        {
          coa_category_id: data.payload.kategori_coa_id,
          name: data.payload.nama,
          code: data.payload.kode,
          description: data.payload.deskripsi ?? null,
        },
      );
      return mapCoa(response.data.data);
    } catch (error) {
      handleApiError(error);
    }
  });

export const deleteCoa = createServerFn({ method: "POST" })
  .validator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    try {
      const response = await api.delete(`/chart-of-accounts/${data.id}`);
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  });
