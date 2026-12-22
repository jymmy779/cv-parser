import express from "express";
import { v1Router } from "./routes/index.routes.js";
import cors from "cors";
import { errorHandler } from "./middleware/error.middleware.js";
import "dotenv/config";

export function createApp() {
  const app = express();

  const allowedOrigin = process.env.ALLOWED_ORIGIN ?? "http://localhost:3000";
  app.use(
    cors({
      origin: allowedOrigin,
    }),
  );

  app.use("/api/v1", v1Router);

  app.use(errorHandler);

  return app;
}
