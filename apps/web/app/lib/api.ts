import type { ParseResponse } from "@cv/shared";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export class ApiError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(message: string, code = "API_ERROR", status = 0) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}

interface ErrorPayload {
  error?: {
    code?: string;
    message?: string;
  };
  message?: string;
}

export async function parseCvFile(
  file: File,
  signal?: AbortSignal,
): Promise<ParseResponse> {
  const formData = new FormData();
  formData.append("file", file);

  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/v1/parse`, {
      method: "POST",
      body: formData,
      signal,
    });
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    throw new ApiError(
      "Không kết nối được tới máy chủ API. Kiểm tra backend đã chạy chưa.",
      "NETWORK_ERROR",
      0,
    );
  }

  if (!res.ok) {
    let payload: ErrorPayload | null = null;
    try {
      payload = (await res.json()) as ErrorPayload;
    } catch {
      payload = null;
    }

    const message =
      payload?.error?.message ??
      payload?.message ??
      `Không thể phân tích CV (HTTP ${res.status}).`;
    const code = payload?.error?.code ?? "PARSE_FAILED";
    throw new ApiError(message, code, res.status);
  }

  return (await res.json()) as ParseResponse;
}
