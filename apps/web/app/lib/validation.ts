import { MAX_FILE_SIZE_BYTES } from "@cv/shared";

const MAX_MB = MAX_FILE_SIZE_BYTES / (1024 * 1024);

export function validatePdfFile(file: File): string | null {
  const isPdfMime = file.type === "application/pdf";
  const isPdfExt = file.name.toLowerCase().endsWith(".pdf");

  if (!isPdfMime && !isPdfExt) {
    return "Vui lòng chọn file định dạng PDF (.pdf).";
  }

  if (file.size === 0) {
    return "File đang trống (0 byte).";
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `File vượt quá giới hạn ${MAX_MB} MB (${formatFileSize(file.size)}).`;
  }

  return null;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function isValidEmail(email: string): boolean {
  if (!email.trim()) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * Chuẩn hóa chuỗi ngày về dạng YYYYMM để so sánh đơn giản:
 * - "2024" -> 202401
 * - "03/2026" hoặc "2026-03" -> 202603
 * - "Present" / "Hiện tại" -> 999912
 */
function parseDateScore(value: string): number | null {
  const raw = value.trim().toLowerCase();
  if (!raw) return null;
  if (
    raw === "present" ||
    raw === "now" ||
    raw === "current" ||
    raw === "hiện tại" ||
    raw === "hien tai"
  ) {
    return 999912;
  }

  const mmYyyy = /^(\d{1,2})\s*[/-]\s*(\d{4})$/.exec(raw);
  if (mmYyyy) {
    const month = Number(mmYyyy[1]);
    const year = Number(mmYyyy[2]);
    if (month >= 1 && month <= 12) return year * 100 + month;
  }

  const yyyyMm = /^(\d{4})\s*[/-]\s*(\d{1,2})$/.exec(raw);
  if (yyyyMm) {
    const year = Number(yyyyMm[1]);
    const month = Number(yyyyMm[2]);
    if (month >= 1 && month <= 12) return year * 100 + month;
  }

  const yyyy = /^(\d{4})$/.exec(raw);
  if (yyyy) {
    return Number(yyyy[1]) * 100 + 1;
  }

  return null;
}

export function isEndDateBeforeStart(
  startDate: string,
  endDate: string,
): boolean {
  const start = parseDateScore(startDate);
  const end = parseDateScore(endDate);
  if (start === null || end === null) return false;
  return end < start;
}
