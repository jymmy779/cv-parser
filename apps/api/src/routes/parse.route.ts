import { Router } from "express";
import { uploadSinglePdf } from "../middleware/upload.middleware.js";
import { parseCv } from "../controllers/parse.controller.js";

export const parseRouter = Router();

// POST /api/v1/parse
parseRouter.post("/", uploadSinglePdf, parseCv);
