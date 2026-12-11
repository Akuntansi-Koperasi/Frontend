import { isAxiosError } from "axios";
import { getErrorDictionary } from "@/locales";

export type ApiErrorPayload = {
  status?: string;
  code?: string;
  message?: string;
  ref_id?: string;
  errors?: Record<string, Array<string>>;
};

export class ApiError extends Error {
  status?: number;
  code?: string;
  refId?: string;
  rawMessage?: string;
  apiErrors?: Record<string, Array<string>>;

  constructor(
    message: string,
    options?: {
      status?: number;
      code?: string;
      refId?: string;
      rawMessage?: string;
      apiErrors?: Record<string, Array<string>>;
    },
  ) {
    super(message);
    this.name = "ApiError";
    this.status = options?.status;
    this.code = options?.code;
    this.refId = options?.refId;
    this.rawMessage = options?.rawMessage;
    this.apiErrors = options?.apiErrors;
  }
}

const FIELD_ALIASES: Record<string, Array<string>> = {
  name: ["nama", "nama_posisi", "nama_produk", "nama_akun"],
  identity_number: ["ktp"],
  phone: ["telp"],
  joined_at: ["tanggal_masuk"],
  exited_at: ["tanggal_keluar"],
  member_id: ["anggota_id"],
  position_id: ["jabatan_id"],
  type: ["jenis", "jenis_posisi", "kategori"],
  allow_multiple: ["multiple"],
  start_year: ["mulai_menjabat"],
  end_year: ["selesai_menjabat"],
  interest_rate: ["bunga"],
  amount: ["nominal"],
  description: ["deskripsi"],
  savings_product_id: ["produk_simpanan_id"],
  default_amount: ["nominal_default"],
  annual_interest_rate: ["bunga_per_tahun"],
  loan_period: ["periode"],
  coa_category_id: ["kategori_coa_id"],
  code: ["kode"],
};

function normalizeErrors(
  errors: Record<string, Array<string>> | undefined,
  apiMessages: Record<string, string>,
): Record<string, Array<string>> | undefined {
  if (!errors || typeof errors !== "object") return undefined;
  const normalized: Record<string, Array<string>> = {};

  for (const [key, val] of Object.entries(errors)) {
    if (!Array.isArray(val) || val.length === 0) continue;
    const translated = val.map((msg) => apiMessages[msg] ?? msg);
    normalized[key] = translated;

    const aliases = FIELD_ALIASES[key] as Array<string> | undefined;
    if (aliases) {
      for (const alias of aliases) {
        if (!(alias in normalized)) {
          normalized[alias] = translated;
        }
      }
    }
  }

  return Object.keys(normalized).length > 0 ? normalized : undefined;
}

export function extractErrorInfo(error: unknown): {
  status?: number;
  code?: string;
  refId?: string;
  rawMessage?: string;
  message: string;
  apiErrors?: Record<string, Array<string>>;
} {
  const dict = getErrorDictionary();

  if (error instanceof ApiError) {
    return {
      status: error.status,
      code: error.code,
      refId: error.refId,
      rawMessage: error.rawMessage,
      message: error.message,
      apiErrors: error.apiErrors,
    };
  }

  if (isAxiosError(error)) {
    const status = error.response?.status;
    const payload = error.response?.data as ApiErrorPayload | undefined;
    const rawMessage = payload?.message;
    const code = payload?.code;
    const refId = payload?.ref_id;
    const apiErrors = normalizeErrors(payload?.errors, dict.apiMessages);

    let message = dict.defaultMessage;
    if (rawMessage && dict.apiMessages[rawMessage]) {
      message = dict.apiMessages[rawMessage];
    } else if (code && dict.errorCodes[code]) {
      message = dict.errorCodes[code];
    } else if (status && dict.httpStatus[status]) {
      message = dict.httpStatus[status];
    } else if (rawMessage) {
      message = rawMessage;
    }

    return {
      status,
      code,
      refId,
      rawMessage,
      message,
      apiErrors,
    };
  }

  if (error instanceof Error) {
    return {
      message: dict.apiMessages[error.message] ?? error.message,
      rawMessage: error.message,
    };
  }

  return {
    message: dict.defaultMessage,
  };
}

export function handleApiError(error: unknown): never {
  const info = extractErrorInfo(error);
  throw new ApiError(info.message, {
    status: info.status,
    code: info.code,
    refId: info.refId,
    rawMessage: info.rawMessage,
    apiErrors: info.apiErrors,
  });
}

export function getErrorMessage(
  error: unknown,
  fallback = getErrorDictionary().defaultMessage,
): string {
  const info = extractErrorInfo(error);
  return info.message || fallback;
}
