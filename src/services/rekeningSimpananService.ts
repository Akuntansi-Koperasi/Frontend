import { createServerFn } from "@tanstack/react-start";
import { api } from "./api";
import { handleApiError } from "./errorService";

export type AnggotaOption = {
  id: number;
  nama: string;
  email: string;
  photo_profile?: string | null;
};

export type ProdukSimpananOption = {
  id: number;
  nama: string;
};

export type RekeningSimpananRecord = {
  id: number;
  anggotaId: number;
  anggotaNama: string;
  anggotaEmail: string;
  anggotaAvatar?: string | null;
  anggotaPhoto?: string | null;
  produkId: number;
  produkNama: string;
  nomorRekening: string;
  saldo: number;
  nominalDefault: number;
  bungaPerTahun: number;
  bungaTahunan: number;
};

export type RekeningSimpananParams = {
  page?: number;
  per_page?: number;
  search?: string;
};

export type RekeningSimpananListResponse = {
  data: Array<RekeningSimpananRecord>;
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
};

type BackendSavingsAccount = {
  id: number;
  member: {
    id: number;
    name: string;
    email: string;
    profile_photo?: string | null;
  };
  savings_product: {
    id: number;
    name: string;
  };
  account_number: string;
  balance: number;
  default_amount: number;
  annual_interest_rate: number;
};

type RekeningSimpananListApiResponse = {
  status: string;
  message: string;
  data: Array<BackendSavingsAccount>;
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
};

type RekeningSimpananMutationResponse = {
  status: string;
  message: string;
  data: BackendSavingsAccount;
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

type ProdukDropdownApiResponse = {
  status: string;
  message: string;
  data: Array<{
    id: number;
    name: string;
  }>;
};

function mapSavingsAccount(row: BackendSavingsAccount): RekeningSimpananRecord {
  return {
    id: row.id,
    anggotaId: row.member.id,
    anggotaNama: row.member.name,
    anggotaEmail: row.member.email,
    anggotaAvatar: row.member.profile_photo ?? null,
    anggotaPhoto: row.member.profile_photo ?? null,
    produkId: row.savings_product.id,
    produkNama: row.savings_product.name,
    nomorRekening: row.account_number,
    saldo: Number(row.balance),
    nominalDefault: Number(row.default_amount),
    bungaPerTahun: Number(row.annual_interest_rate),
    bungaTahunan: Number(row.annual_interest_rate),
  };
}

export const getRekeningSimpananList = createServerFn({ method: "GET" })
  .validator((data?: { params?: RekeningSimpananParams }) => data)
  .handler(async ({ data }) => {
    try {
      const response = await api.get<RekeningSimpananListApiResponse>(
        "/savings-accounts",
        {
          params: data?.params,
        },
      );

      return {
        data: response.data.data.map(mapSavingsAccount),
        current_page: response.data.meta.current_page,
        last_page: response.data.meta.last_page,
        per_page: response.data.meta.per_page,
        total: response.data.meta.total,
      } satisfies RekeningSimpananListResponse;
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

export const getProdukSimpananDropdown = createServerFn({
  method: "GET",
}).handler(async () => {
  try {
    const response = await api.get<ProdukDropdownApiResponse>(
      "/savings-products/dropdown",
    );
    return response.data.data.map((row): ProdukSimpananOption => ({
      id: row.id,
      nama: row.name,
    }));
  } catch (error) {
    handleApiError(error);
  }
});

export const createRekeningSimpanan = createServerFn({ method: "POST" })
  .validator(
    (data: {
      payload: {
        anggota_id: number;
        produk_simpanan_id: number;
        nominal_default: number;
        bunga_per_tahun: number;
      };
    }) => data,
  )
  .handler(async ({ data }) => {
    try {
      const response = await api.post<RekeningSimpananMutationResponse>(
        "/savings-accounts",
        {
          member_id: data.payload.anggota_id,
          savings_product_id: data.payload.produk_simpanan_id,
          default_amount: data.payload.nominal_default,
          annual_interest_rate: data.payload.bunga_per_tahun,
        },
      );
      return mapSavingsAccount(response.data.data);
    } catch (error) {
      handleApiError(error);
    }
  });

export const updateRekeningSimpanan = createServerFn({ method: "POST" })
  .validator(
    (data: {
      id: number;
      payload: {
        nominal_default: number;
        bunga_per_tahun: number;
      };
    }) => data,
  )
  .handler(async ({ data }) => {
    try {
      const response = await api.put<RekeningSimpananMutationResponse>(
        `/savings-accounts/${data.id}`,
        {
          default_amount: data.payload.nominal_default,
          annual_interest_rate: data.payload.bunga_per_tahun,
        },
      );
      return mapSavingsAccount(response.data.data);
    } catch (error) {
      handleApiError(error);
    }
  });

export const deleteRekeningSimpanan = createServerFn({ method: "POST" })
  .validator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    try {
      const response = await api.delete(`/savings-accounts/${data.id}`);
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  });
