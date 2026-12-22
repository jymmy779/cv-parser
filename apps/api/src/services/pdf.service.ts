import { getDocumentProxy } from "unpdf";
import { MIN_EXTRACTED_TEXT_LENGTH } from "@cv/shared";
import { AppError } from "../utils/app-error.js";

const PDF_MAGIC = Buffer.from("%PDF-");
const HEADER_SCAN_BYTES = 1024;

interface RawTextItem {
  str: string;
  transform: number[];
  width?: number;
  height?: number;
}

interface PositionedItem {
  raw: string;
  text: string;
  x: number;
  y: number;
  endX: number;
  fontSize: number;
}

interface TextLine {
  y: number;
  fontSize: number;
  items: PositionedItem[];
}

export interface ExtractedPdf {
  text: string;
  pageCount: number;
}

export function hasPdfSignature(buffer: Buffer): boolean {
  if (buffer.length < PDF_MAGIC.length) return false;
  return buffer.subarray(0, HEADER_SCAN_BYTES).includes(PDF_MAGIC);
}

function isRawTextItem(item: unknown): item is RawTextItem {
  return (
    typeof item === "object" &&
    item !== null &&
    "str" in item &&
    "transform" in item &&
    typeof (item as { str: unknown }).str === "string" &&
    Array.isArray((item as { transform: unknown }).transform) &&
    (item as { transform: unknown[] }).transform.length >= 6
  );
}

function getFontSize(item: RawTextItem): number {
  const scaleX = item.transform[0] ?? 0;
  const scaleY = item.transform[1] ?? 0;
  const computed = Math.hypot(scaleX, scaleY);
  if (computed > 0) return computed;
  return typeof item.height === "number" && item.height > 0 ? item.height : 10;
}

function joinLineItems(items: PositionedItem[]): string {
  let result = "";
  let prev: PositionedItem | null = null;

  for (const item of items) {
    if (!prev) {
      result = item.text;
      prev = item;
      continue;
    }

    const refFontSize = Math.min(prev.fontSize, item.fontSize);
    const gap = item.x - prev.endX;
    const hasExplicitSpace = /\s$/.test(prev.raw) || /^\s/.test(item.raw);
    const needsSpace = hasExplicitSpace || gap > refFontSize * 0.15;

    result += needsSpace ? ` ${item.text}` : item.text;
    prev = item;
  }

  return result.trim();
}

export function extractLinesByCoordinates(rawItems: unknown[]): string[] {
  const positioned: PositionedItem[] = [];

  for (const rawItem of rawItems) {
    if (!isRawTextItem(rawItem)) continue;

    const text = rawItem.str.trim();
    if (!text) continue;

    const x = rawItem.transform[4] ?? 0;
    const y = rawItem.transform[5] ?? 0;
    const width = typeof rawItem.width === "number" ? rawItem.width : 0;

    positioned.push({
      raw: rawItem.str,
      text,
      x,
      y,
      endX: x + width,
      fontSize: getFontSize(rawItem),
    });
  }

  // Trên -> dưới (y giảm dần), trái -> phải (x tăng dần)
  positioned.sort((a, b) => {
    if (a.y !== b.y) return b.y - a.y;
    return a.x - b.x;
  });

  const lines: TextLine[] = [];

  for (const item of positioned) {
    let targetLine: TextLine | undefined;

    for (const line of lines) {
      const tolerance = Math.max(
        2.5,
        Math.min(line.fontSize, item.fontSize) * 0.4,
      );
      if (Math.abs(line.y - item.y) <= tolerance) {
        targetLine = line;
        break;
      }
    }

    if (targetLine) {
      targetLine.items.push(item);
    } else {
      lines.push({ y: item.y, fontSize: item.fontSize, items: [item] });
    }
  }

  return lines
    .sort((a, b) => b.y - a.y)
    .map((line) => {
      line.items.sort((a, b) => a.x - b.x);
      return joinLineItems(line.items);
    })
    .filter((line) => line.length > 0);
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
    const pdf = await getDocumentProxy(new Uint8Array(buffer));
    pageCount = pdf.numPages;
    const pageTexts: string[] = [];

    for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const content = await page.getTextContent();
      const lines = extractLinesByCoordinates(content.items);
      if (lines.length > 0) {
        pageTexts.push(lines.join("\n"));
      }
    }

    text = pageTexts.join("\n").trim();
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
