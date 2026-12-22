import type { RequestHandler } from "express";
import multer from "multer";
import { MAX_FILE_SIZE_BYTES } from "@cv/shared";
import { AppError } from "../utils/app-error.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      cb(
        new AppError(
          400,
          "INVALID_FILE_TYPE",
          "Chỉ chấp nhận file định dạng PDF (application/pdf).",
        ),
      );
      return;
    }
    cb(null, true);
  },
});

export const uploadSinglePdf: RequestHandler = (req, res, next) => {
  upload.single("file")(req, res, (err: unknown) => {
    if (!err) {
      next();
      return;
    }

    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        next(
          new AppError(
            413,
            "FILE_TOO_LARGE",
            `File vượt quá dung lượng tối đa ${MAX_FILE_SIZE_BYTES / (1024 * 1024)} MB.`,
          ),
        );
        return;
      }

      next(
        new AppError(
          400,
          "INVALID_FILE_TYPE",
          `Lỗi upload file: ${err.message}`,
        ),
      );
      return;
    }

    next(err);
  });
};
