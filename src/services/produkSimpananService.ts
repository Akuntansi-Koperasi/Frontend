import { createServerFn } from "@tanstack/react-start";
import { api } from "./api";
import { handleApiError } from "./errorService";

export type ProdukSimpananJenis = "Wajib" | "Sukarela" | "Pokok";

export type ProdukSimpananRecord = {
  id: number;
  nama: string;
  jenis: ProdukSimpananJenis;
  bunga: number;
  nominal: number;
  keterangan: string;
};

export type ProdukSimpananParams = {
  page?: number;
  per_page?: number;
  search?: string;
};

export type ProdukSimpananListResponse = {
  data: Array<ProdukSimpananRecord>;
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
};

type BackendSavingsProduct = {
  id: number;
  name: string;
  type: "mandatory" | "voluntary" | "principal";
  interest_rate: number;
  amount: number;
  description: string | null;
};

type ProdukSimpananListApiResponse = {
  status: string;
  message: string;
  data: Array<BackendSavingsProduct>;
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
};

type ProdukSimpananMutationResponse = {
  status: string;
  message: string;
  data: BackendSavingsProduct;
};

function toBackendType(
  jenis: ProdukSimpananJenis,
): "mandatory" | "voluntary" | "principal" {
  if (jenis === "Wajib") return "mandatory";
  if (jenis === "Pokok") return "principal";
  return "voluntary";
}

function fromBackendType(type: string): ProdukSimpananJenis {
  if (type === "mandatory") return "Wajib";
  if (type === "principal") return "Pokok";
  return "Sukarela";
}

function mapSavingsProduct(row: BackendSavingsProduct): ProdukSimpananRecord {
  return {
    id: row.id,
    nama: row.name,
    jenis: fromBackendType(row.type),
    bunga: Number(row.interest_rate),
    nominal: Number(row.amount),
    keterangan: row.description ?? "",
  };
}

export const getProdukSimpananList = createServerFn({ method: "GET" })
  .validator((data?: { params?: ProdukSimpananParams }) => data)
  .handler(async ({ data }) => {
    try {
      const response = await api.get<ProdukSimpananListApiResponse>(
        "/savings-products",
        {
          params: data?.params,
        },
      );

      return {
        data: response.data.data.map(mapSavingsProduct),
        current_page: response.data.meta.current_page,
        last_page: response.data.meta.last_page,
        per_page: response.data.meta.per_page,
        total: response.data.meta.total,
      } satisfies ProdukSimpananListResponse;
    } catch (error) {
      handleApiError(error);
    }
  });

export const createProdukSimpanan = createServerFn({ method: "POST" })
  .validator(
    (data: {
      payload: {
        nama: string;
        jenis: ProdukSimpananJenis;
        bunga: number;
        nominal: number;
        keterangan?: string | null;
      };
    }) => data,
  )
  .handler(async ({ data }) => {
    try {
      const response = await api.post<ProdukSimpananMutationResponse>(
        "/savings-products",
        {
          name: data.payload.nama,
          type: toBackendType(data.payload.jenis),
          interest_rate: data.payload.bunga,
          amount: data.payload.nominal,
          description: data.payload.keterangan ?? null,
        },
      );
      return mapSavingsProduct(response.data.data);
    } catch (error) {
      handleApiError(error);
    }
  });

export const updateProdukSimpanan = createServerFn({ method: "POST" })
  .validator(
    (data: {
      id: number;
      payload: {
        nama: string;
        jenis: ProdukSimpananJenis;
        bunga: number;
        nominal: number;
        keterangan?: string | null;
      };
    }) => data,
  )
  .handler(async ({ data }) => {
    try {
      const response = await api.put<ProdukSimpananMutationResponse>(
        `/savings-products/${data.id}`,
        {
          name: data.payload.nama,
          type: toBackendType(data.payload.jenis),
          interest_rate: data.payload.bunga,
          amount: data.payload.nominal,
          description: data.payload.keterangan ?? null,
        },
      );
      return mapSavingsProduct(response.data.data);
    } catch (error) {
      handleApiError(error);
    }
  });

export const deleteProdukSimpanan = createServerFn({ method: "POST" })
  .validator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    try {
      const response = await api.delete(`/savings-products/${data.id}`);
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  });
