import { extractText } from "unpdf";
import { MIN_EXTRACTED_TEXT_LENGTH } from "@cv/shared";
import { AppError } from "../utils/app-error.js";

const PDF_MAGIC = Buffer.from("%PDF-");
const HEADER_SCAN_BYTES = 1024;

export interface ExtractedPdf {
  text: string;
  pageCount: number;
}

export function hasPdfSignature(buffer: Buffer): boolean {
  if (buffer.length < PDF_MAGIC.length) return false;
  return buffer.subarray(0, HEADER_SCAN_BYTES).includes(PDF_MAGIC);
}

export async function extractPdfText(buffer: Buffer): Promise<ExtractedPdf> {
  if (!hasPdfSignature(buffer)) {
    throw new AppError(
      400,
      "INVALID_FILE_TYPE",
      "File không đúng định dạng PDF hợp lệ (thiếu chữ ký %PDF-).",
    );
  }

  let text = "";
  let pageCount = 0;

  try {
    const { text: rawText, totalPages } = await extractText(
      new Uint8Array(buffer),
      { mergePages: true },
    );
    text = rawText.trim();
    pageCount = totalPages;
  } catch {
    throw new AppError(
      422,
      "CORRUPTED_PDF",
      "Không đọc được nội dung PDF (file có thể bị hỏng hoặc đặt mật khẩu).",
    );
  }

  if (text.length < MIN_EXTRACTED_TEXT_LENGTH) {
    throw new AppError(
      422,
      "SCANNED_PDF_UNSUPPORTED",
      "PDF không chứa đủ văn bản trích xuất được (có thể là file ảnh scan).",
    );
  }

  return { text, pageCount };
}