import type { NextFunction, Request, Response } from "express";
import { ParseResponseSchema, type ParseResponse } from "@cv/shared";
import { extractPdfText } from "../services/pdf.service.js";
import { parseCvFromText } from "../services/parser/index.js";
import { applyLlmFallback } from "../services/llm.service.js";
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
    const ruleResult = parseCvFromText(text);
    const finalResult = await applyLlmFallback({
      rawText: text,
      ruleCv: ruleResult.cv,
      ruleConfidence: ruleResult.confidence,
      ruleWarnings: ruleResult.warnings,
      skippedHeadings: ruleResult.skippedHeadings,
    });
    const processingMs = Math.round(performance.now() - startedAt);

    const payload: ParseResponse = ParseResponseSchema.parse({
      cv: finalResult.cv,
      meta: {
        source: finalResult.source,
        pageCount,
        extractedTextLength: text.length,
        usedLlm: finalResult.usedLlm,
        warnings: finalResult.warnings,
        confidence: finalResult.confidence,
        processingMs,
      },
    });

    res.status(200).json(payload);
  } catch (err: unknown) {
    next(err);
  }
};
