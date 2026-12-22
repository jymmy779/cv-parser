import { z } from "zod";
import { CvDataSchema } from "./cv.schema.js";

export const ConfidenceScoreSchema = z.number().min(0).max(1);

export const SectionConfidenceSchema = z.object({
  contact: ConfidenceScoreSchema,
  summary: ConfidenceScoreSchema,
  experience: ConfidenceScoreSchema,
  education: ConfidenceScoreSchema,
  skills: ConfidenceScoreSchema,
  projects: ConfidenceScoreSchema,
  certifications: ConfidenceScoreSchema
});

export const ParseMetaSchema = z.object({
  source: z.enum(["rules", "hybrid"]),
  pageCount: z.number().int().min(1),
  extractedTextLength: z.number().int().min(0),
  usedLlm: z.boolean(),
  warnings: z.array(z.string()),
  confidence: SectionConfidenceSchema,
  processingMs: z.number().nonnegative(),
});

export const ParseResponseSchema = z.object({
  cv: CvDataSchema,
  meta: ParseMetaSchema,
});

export const API_ERROR_CODES = [
  "MISSING_FILE",
  "INVALID_FILE_TYPE",
  "FILE_TOO_LARGE",
  "CORRUPTED_PDF",
  "SCANNED_PDF_UNSUPPORTED",
  "RATE_LIMITED",
  "INTERNAL_ERROR",
] as const;

export const ApiErrorResponseSchema = z.object({
  error: z.object({
    code: z.enum(API_ERROR_CODES),
    message: z.string(),
  }),
});

export type SectionConfidence = z.infer<typeof SectionConfidenceSchema>;
export type ParseMeta = z.infer<typeof ParseMetaSchema>;
export type ParseResponse = z.infer<typeof ParseResponseSchema>;
export type ApiErrorCode = (typeof API_ERROR_CODES)[number];
export type ApiErrorResponse = z.infer<typeof ApiErrorResponseSchema>;
