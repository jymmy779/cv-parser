import express from "express";
import { v1Router } from "./routes/index.routes.js";



export function createApp() {
  const app = express();

  app.use("/api/v1", v1Router);

  return app;
}
