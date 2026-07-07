import { createServerFn } from "@tanstack/react-start";
import { api } from "./api";
import { handleApiError } from "./errorService";

export type RekeningSimpananParams = {
  page?: number;
  per_page?: number;
  search?: string;
};

export type BackendRekeningSimpanan = {
  id: number;
  anggota: {
    id: number;
    nama: string;
    email: string;
    photo_profile: string | null;
  };
  produkSimpanan: {
    id: number;
    nama: string;
  };
  no_rek_simpanan: string;
  saldo: string;
  suku_bunga_tahunan: number | null;
};

export type RekeningSimpananRecord = {
  id: number;
  anggotaId: number;
  anggotaNama: string;
  anggotaEmail: string;
  anggotaPhoto: string | null;
  produkId: number;
  produkNama: string;
  nomorRekening: string;
  saldo: number;
  bungaTahunan: number | null;
};

const mapRekeningSimpanan = (
  b: BackendRekeningSimpanan,
): RekeningSimpananRecord => ({
  id: b.id,
  anggotaId: b.anggota.id,
  anggotaNama: b.anggota.nama,
  anggotaEmail: b.anggota.email,
  anggotaPhoto: b.anggota.photo_profile,
  produkId: b.produkSimpanan.id,
  produkNama: b.produkSimpanan.nama,
  nomorRekening: b.no_rek_simpanan,
  saldo: Number(b.saldo),
  bungaTahunan: b.suku_bunga_tahunan,
});

export type RekeningSimpananListResult = {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  data: Array<RekeningSimpananRecord>;
};

export const getRekeningSimpananList = createServerFn({ method: "GET" })
  .validator((data: { params?: RekeningSimpananParams }) => data)
  .handler(async ({ data }): Promise<RekeningSimpananListResult> => {
    try {
      const cleanParams: Record<string, unknown> = {};
      const params = data.params ?? {};
      if (params.page != null) cleanParams.page = params.page;
      if (params.per_page != null) cleanParams.per_page = params.per_page;
      if (params.search != null && params.search !== "")
        cleanParams.search = params.search;

      const response = await api.get<{
        status: string;
        message: string;
        data: Array<BackendRekeningSimpanan>;
        meta?: {
          current_page: number;
          last_page: number;
          per_page: number;
          total: number;
        };
      }>("/rekening-simpanan", {
        params: cleanParams,
      });

      const payload = response.data;
      const meta = payload.meta ?? {
        current_page: 1,
        last_page: 1,
        per_page: 10,
        total: payload.data.length,
      };

      return {
        current_page: meta.current_page,
        last_page: meta.last_page,
        per_page: meta.per_page,
        total: meta.total,
        data: payload.data.map(mapRekeningSimpanan),
      };
    } catch (err) {
      handleApiError(err);
      throw err;
    }
  });

export const createRekeningSimpanan = createServerFn({ method: "POST" })
  .validator(
    (data: {
      payload: {
        anggota_id: number;
        produk_simpanan_id: number;
        suku_bunga_tahunan?: number;
      };
    }) => data,
  )
  .handler(async ({ data }) => {
    try {
      const response = await api.post<{
        status: string;
        message: string;
        data: BackendRekeningSimpanan;
      }>("/rekening-simpanan", data.payload);
      return mapRekeningSimpanan(response.data.data);
    } catch (err) {
      handleApiError(err);
      throw err;
    }
  });

export const updateRekeningSimpanan = createServerFn({ method: "POST" })
  .validator(
    (data: {
      id: number;
      payload: {
        anggota_id: number;
        produk_simpanan_id: number;
        suku_bunga_tahunan?: number;
      };
    }) => data,
  )
  .handler(async ({ data }) => {
    try {
      const response = await api.put<{
        status: string;
        message: string;
        data: BackendRekeningSimpanan;
      }>(`/rekening-simpanan/${data.id}`, data.payload);
      return mapRekeningSimpanan(response.data.data);
    } catch (err) {
      handleApiError(err);
      throw err;
    }
  });

export const deleteRekeningSimpanan = createServerFn({ method: "POST" })
  .validator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    try {
      const response = await api.delete<{ status: string; message: string }>(
        `/rekening-simpanan/${data.id}`,
      );
      return response.data;
    } catch (err) {
      handleApiError(err);
      throw err;
    }
  });

export const getAnggotaDropdown = createServerFn({ method: "GET" }).handler(
  async () => {
    try {
      const response = await api.get<{
        status: string;
        message: string;
        data: Array<{ id: number; nama: string }>;
      }>("/anggota/dropdown");
      return response.data.data;
    } catch (err) {
      handleApiError(err);
      throw err;
    }
  },
);

export const getProdukSimpananDropdown = createServerFn({
  method: "GET",
}).handler(async () => {
  try {
    const response = await api.get<{
      status: string;
      message: string;
      data: Array<{ id: number; nama: string }>;
    }>("/produk-simpanan/dropdown");
    return response.data.data;
  } catch (err) {
    handleApiError(err);
    throw err;
  }
});
