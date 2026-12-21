import type { Request, Response } from "express";
import { MAX_FILE_SIZE_BYTES, SECTION_KEYS } from "@cv/shared";

// GET /api/v1/health
export const getHealth = (_req: Request, res: Response) => {
  res.json({
    status: "ok",
    maxFileSizeBytes: MAX_FILE_SIZE_BYTES,
    sections: SECTION_KEYS,
  });
};
