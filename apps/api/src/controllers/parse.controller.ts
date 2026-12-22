import type { NextFunction, Request, Response } from "express";
import {
  createEmptyCv,
  ParseResponseSchema,
  type ParseResponse,
} from "@cv/shared";
import { extractPdfText } from "../services/pdf.service.js";
import { AppError } from "../utils/app-error.js";

// POST /api/v1/parse
export const parseCv = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const startedAt = performance.now();

  try {
    if (!req.file) {
      throw new AppError(
        400,
        "MISSING_FILE",
        "Vui lòng gửi kèm file PDF ở trường 'file'.",
      );
    }

    const { text, pageCount } = await extractPdfText(req.file.buffer);
    const processingMs = Math.round(performance.now() - startedAt);

    const payload: ParseResponse = ParseResponseSchema.parse({
      cv: createEmptyCv(),
      meta: {
        source: "rules",
        pageCount,
        extractedTextLength: text.length,
        usedLlm: false,
        warnings: [
          "Đang ở bước trích text PDF (rule-based parser sẽ nối ở bước kế tiếp).",
        ],
        confidence: {
          contact: 0,
          summary: 0,
          experience: 0,
          education: 0,
          skills: 0,
          projects: 0,
        },
        processingMs,
      },
    });

    res.status(200).json(payload);
  } catch (err: unknown) {
    next(err);
  }
};
