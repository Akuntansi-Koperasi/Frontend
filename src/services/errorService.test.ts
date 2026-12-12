import { AxiosError, AxiosHeaders } from "axios";
import { describe, expect, it } from "vitest";
import {
  ApiError,
  extractErrorInfo,
  getErrorMessages,
  getFieldError,
  handleApiError,
  handleApiErrorWithMessage,
  isApiError,
} from "./errorService";

function makeAxiosError(
  status: number,
  data: Record<string, unknown>,
): AxiosError {
  return new AxiosError(
    "Request failed",
    "ERR_BAD_REQUEST",
    undefined,
    undefined,
    {
      status,
      statusText: "Error",
      headers: new AxiosHeaders(),
      config: { headers: new AxiosHeaders() },
      data,
    },
  );
}

describe("errorService", () => {
  it("translates canonical English auth error messages to Indonesian", () => {
    const err = makeAxiosError(401, {
      status: "error",
      code: "INVALID_CREDENTIALS",
      message: "Invalid email or password",
      ref_id: "req-123",
    });

    const info = extractErrorInfo(err);
    expect(info.status).toBe(401);
    expect(info.code).toBe("INVALID_CREDENTIALS");
    expect(info.refId).toBe("req-123");
    expect(info.message).toBe("Email atau kata sandi salah.");
  });

  it("translates validation field errors and mirrors Indonesian form aliases", () => {
    const err = makeAxiosError(422, {
      status: "error",
      code: "VAL_001",
      message: "Validation failed",
      ref_id: "req-456",
      errors: {
        name: ["Name is required"],
        identity_number: ["Identity number is already registered"],
      },
    });

    const info = extractErrorInfo(err);
    expect(info.message).toBe(
      "Data yang dimasukkan belum sesuai. Silakan periksa kembali.",
    );
    expect(info.apiErrors?.name).toEqual(["Nama wajib diisi."]);
    expect(info.apiErrors?.nama).toEqual(["Nama wajib diisi."]);
    expect(info.apiErrors?.identity_number).toEqual([
      "Nomor KTP sudah terdaftar.",
    ]);
    expect(info.apiErrors?.ktp).toEqual(["Nomor KTP sudah terdaftar."]);
  });

  it("falls back to errorCodes then httpStatus when message is unknown", () => {
    const errByCode = makeAxiosError(400, {
      code: "COOPERATIVE_HEADER_MISSING",
      message: "Some unknown backend detail",
    });
    expect(extractErrorInfo(errByCode).message).toBe(
      "Koperasi aktif belum dipilih.",
    );

    const errByStatus = makeAxiosError(503, {
      message: "Service unavailable",
    });
    expect(extractErrorInfo(errByStatus).message).toBe(
      "Layanan sementara tidak tersedia. Silakan coba lagi nanti.",
    );
  });

  it("throws ApiError from handleApiError", () => {
    const err = makeAxiosError(404, {
      code: "NOT_FOUND",
      message: "Member not found",
    });

    expect(() => handleApiError(err)).toThrowError(ApiError);
  });

  it("maps network and timeout errors to Indonesian messages", () => {
    const netErr = new AxiosError("Network Error", "ERR_NETWORK");
    expect(extractErrorInfo(netErr).message).toBe(
      "Tidak dapat terhubung ke server. Periksa koneksi internet Anda.",
    );

    const timeoutErr = new AxiosError(
      "timeout of 5000ms exceeded",
      "ECONNABORTED",
    );
    expect(extractErrorInfo(timeoutErr).message).toBe(
      "Waktu permintaan habis. Silakan coba lagi.",
    );
  });

  it("falls back to defaultMessage for unknown rawMessage and unknown status", () => {
    const unknownErr = makeAxiosError(418, {
      message: "Some unknown English message",
    });
    expect(extractErrorInfo(unknownErr).message).toBe(
      "Terjadi kendala pada sistem. Silakan coba beberapa saat lagi.",
    );
  });

  it("supports handleApiErrorWithMessage, isApiError, getErrorMessages, and getFieldError", () => {
    const err = makeAxiosError(422, {
      code: "VAL_001",
      errors: { name: ["Name is required"] },
    });

    try {
      handleApiErrorWithMessage(err, "Pesan khusus");
    } catch (caught) {
      expect(isApiError(caught)).toBe(true);
      if (isApiError(caught)) {
        expect(caught.message).toBe("Pesan khusus");
        expect(getFieldError(caught, "name")).toBe("Nama wajib diisi.");
        expect(getErrorMessages(caught)).toContain("Nama wajib diisi.");
      }
    }
  });
});
