import { createServerFn } from "@tanstack/react-start";
import { api } from "./api";
import { handleApiError } from "./errorService";

export type ProdukPinjamanJenis = "Menurun" | "Flat" | "Anuitas";
export type ProdukPinjamanPeriode =
  "Harian" | "Mingguan" | "Bulanan" | "Tahunan";

export type ProdukPinjamanRecord = {
  id: number;
  nama: string;
  jenis: ProdukPinjamanJenis;
  periode: ProdukPinjamanPeriode;
  bunga: number;
  keterangan: string;
};

export type ProdukPinjamanListResult = ProdukPinjamanListResponse;

export type ProdukPinjamanParams = {
  page?: number;
  per_page?: number;
  search?: string;
};

export type ProdukPinjamanListResponse = {
  data: Array<ProdukPinjamanRecord>;
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
};

type BackendLoanProduct = {
  id: number;
  name: string;
  type: "declining" | "flat" | "annuity";
  loan_period: "daily" | "weekly" | "monthly" | "yearly";
  interest_rate: number;
  description: string | null;
};

type ProdukPinjamanListApiResponse = {
  status: string;
  message: string;
  data: Array<BackendLoanProduct>;
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
};

type ProdukPinjamanMutationResponse = {
  status: string;
  message: string;
  data: BackendLoanProduct;
};

function toBackendType(
  jenis: ProdukPinjamanJenis,
): "declining" | "flat" | "annuity" {
  if (jenis === "Flat") return "flat";
  if (jenis === "Anuitas") return "annuity";
  return "declining";
}

function fromBackendType(type: string): ProdukPinjamanJenis {
  if (type === "flat") return "Flat";
  if (type === "annuity") return "Anuitas";
  return "Menurun";
}

function toBackendPeriod(
  periode: ProdukPinjamanPeriode,
): "daily" | "weekly" | "monthly" | "yearly" {
  if (periode === "Harian") return "daily";
  if (periode === "Mingguan") return "weekly";
  if (periode === "Tahunan") return "yearly";
  return "monthly";
}

function fromBackendPeriod(period: string): ProdukPinjamanPeriode {
  if (period === "daily") return "Harian";
  if (period === "weekly") return "Mingguan";
  if (period === "yearly") return "Tahunan";
  return "Bulanan";
}

function mapLoanProduct(row: BackendLoanProduct): ProdukPinjamanRecord {
  return {
    id: row.id,
    nama: row.name,
    jenis: fromBackendType(row.type),
    periode: fromBackendPeriod(row.loan_period),
    bunga: Number(row.interest_rate),
    keterangan: row.description ?? "",
  };
}

export const getProdukPinjamanList = createServerFn({ method: "GET" })
  .validator((data?: { params?: ProdukPinjamanParams }) => data)
  .handler(async ({ data }) => {
    try {
      const response = await api.get<ProdukPinjamanListApiResponse>(
        "/loan-products",
        {
          params: data?.params,
        },
      );

      return {
        data: response.data.data.map(mapLoanProduct),
        current_page: response.data.meta.current_page,
        last_page: response.data.meta.last_page,
        per_page: response.data.meta.per_page,
        total: response.data.meta.total,
      } satisfies ProdukPinjamanListResponse;
    } catch (error) {
      handleApiError(error);
    }
  });

export const createProdukPinjaman = createServerFn({ method: "POST" })
  .validator(
    (data: {
      payload: {
        nama: string;
        jenis: ProdukPinjamanJenis;
        periode: ProdukPinjamanPeriode;
        bunga: number;
        keterangan?: string | null;
      };
    }) => data,
  )
  .handler(async ({ data }) => {
    try {
      const response = await api.post<ProdukPinjamanMutationResponse>(
        "/loan-products",
        {
          name: data.payload.nama,
          type: toBackendType(data.payload.jenis),
          loan_period: toBackendPeriod(data.payload.periode),
          interest_rate: data.payload.bunga,
          description: data.payload.keterangan ?? null,
        },
      );
      return mapLoanProduct(response.data.data);
    } catch (error) {
      handleApiError(error);
    }
  });

export const updateProdukPinjaman = createServerFn({ method: "POST" })
  .validator(
    (data: {
      id: number;
      payload: {
        nama: string;
        jenis: ProdukPinjamanJenis;
        periode: ProdukPinjamanPeriode;
        bunga: number;
        keterangan?: string | null;
      };
    }) => data,
  )
  .handler(async ({ data }) => {
    try {
      const response = await api.put<ProdukPinjamanMutationResponse>(
        `/loan-products/${data.id}`,
        {
          name: data.payload.nama,
          type: toBackendType(data.payload.jenis),
          loan_period: toBackendPeriod(data.payload.periode),
          interest_rate: data.payload.bunga,
          description: data.payload.keterangan ?? null,
        },
      );
      return mapLoanProduct(response.data.data);
    } catch (error) {
      handleApiError(error);
    }
  });

export const deleteProdukPinjaman = createServerFn({ method: "POST" })
  .validator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    try {
      const response = await api.delete(`/loan-products/${data.id}`);
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  });
