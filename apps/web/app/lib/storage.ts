import type { ParseResponse } from "@cv/shared";

const STORAGE_KEY = "cv_parser_draft_v1";

export interface StoredDraft {
  fileName: string;
  fileSize: number;
  updatedAt: string;
  data: ParseResponse;
}

export function loadDraft(): StoredDraft | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<StoredDraft>;
    if (
      !parsed ||
      typeof parsed !== "object" ||
      !parsed.data ||
      !parsed.data.cv ||
      !parsed.data.meta
    ) {
      return null;
    }

    return {
      fileName:
        typeof parsed.fileName === "string" ? parsed.fileName : "cv.pdf",
      fileSize: typeof parsed.fileSize === "number" ? parsed.fileSize : 0,
      updatedAt:
        typeof parsed.updatedAt === "string"
          ? parsed.updatedAt
          : new Date().toISOString(),
      data: parsed.data,
    };
  } catch {
    return null;
  }
}

export function saveDraft(draft: StoredDraft): boolean {
  if (typeof window === "undefined") return false;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

export function clearDraft(): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}
