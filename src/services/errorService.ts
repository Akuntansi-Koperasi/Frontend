import { isAxiosError } from "axios";
import {
  API_MESSAGE_MAP,
  DEFAULT_ERROR_MESSAGE,
  ERROR_CODE_MAP,
  HTTP_STATUS_FALLBACK,
  getErrorDictionary,
} from "@/locales";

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
  defaultMessage: string,
): Record<string, Array<string>> | undefined {
  if (!errors || typeof errors !== "object") return undefined;
  const normalized: Record<string, Array<string>> = {};

  for (const [key, val] of Object.entries(errors)) {
    if (!Array.isArray(val) || val.length === 0) continue;
    const translated = val.map((msg) => apiMessages[msg] ?? defaultMessage);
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

export function extractErrorInfo(
  error: unknown,
  customMessage?: string,
): {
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
      message: customMessage || error.message,
      apiErrors: error.apiErrors,
    };
  }

  if (isAxiosError(error)) {
    const status = error.response?.status;
    const payload = error.response?.data as ApiErrorPayload | undefined;
    const rawMessage = payload?.message?.trim();
    const code = payload?.code;
    const refId = payload?.ref_id;
    const apiErrors = normalizeErrors(
      payload?.errors,
      dict.apiMessages,
      dict.defaultMessage,
    );

    let message = dict.defaultMessage;
    if (customMessage) {
      message = customMessage;
    } else if (
      error.code === "ECONNABORTED" ||
      /timeout/i.test(error.message || "")
    ) {
      message = dict.errorCodes.TIMEOUT;
    } else if (!error.response || error.code === "ERR_NETWORK") {
      message = dict.errorCodes.NETWORK_ERROR;
    } else if (rawMessage && dict.apiMessages[rawMessage]) {
      message = dict.apiMessages[rawMessage];
    } else if (code && dict.errorCodes[code]) {
      message = dict.errorCodes[code];
    } else if (status && dict.httpStatus[status]) {
      message = dict.httpStatus[status];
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
    let message = dict.defaultMessage;
    if (customMessage) {
      message = customMessage;
    } else if (dict.apiMessages[error.message]) {
      message = dict.apiMessages[error.message];
    } else if (/timeout/i.test(error.message)) {
      message = dict.errorCodes.TIMEOUT;
    } else if (/network/i.test(error.message)) {
      message = dict.errorCodes.NETWORK_ERROR;
    }

    return {
      message,
      rawMessage: error.message,
    };
  }

  return {
    message: customMessage ?? dict.defaultMessage,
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

export function handleApiErrorWithMessage(
  error: unknown,
  customMessage?: string,
): never {
  const info = extractErrorInfo(error, customMessage);
  throw new ApiError(info.message, {
    status: info.status,
    code: info.code,
    refId: info.refId,
    rawMessage: info.rawMessage,
    apiErrors: info.apiErrors,
  });
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function getErrorMessages(error: ApiError): Array<string> {
  const messages: Array<string> = [];
  const errors = error.apiErrors ?? {};
  for (const fieldErrors of Object.values(errors)) {
    if (Array.isArray(fieldErrors)) {
      messages.push(...fieldErrors);
    }
  }
  return messages;
}

export function getFieldError(
  error: ApiError,
  field: string,
): string | undefined {
  return error.apiErrors?.[field]?.[0];
}

export function getErrorMessage(
  error: unknown,
  fallback = getErrorDictionary().defaultMessage,
): string {
  const info = extractErrorInfo(error);
  return info.message || fallback;
}

export {
  API_MESSAGE_MAP,
  ERROR_CODE_MAP,
  HTTP_STATUS_FALLBACK,
  DEFAULT_ERROR_MESSAGE,
};
