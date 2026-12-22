import type { NextFunction, Request, Response } from "express";
import type { ApiErrorResponse } from "@cv/shared";
import { AppError } from "../utils/app-error.js";

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response<ApiErrorResponse>,
  _next: NextFunction,
) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
      },
    });
    return;
  }

  console.error("[API Error]", err);
  res.status(500).json({
    error: {
      code: "INTERNAL_ERROR",
      message: "Đã xảy ra lỗi nội bộ máy chủ.",
    },
  });
};
