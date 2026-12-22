import request from "supertest";
import { describe, expect, it } from "vitest";
import { ApiErrorResponseSchema, MAX_FILE_SIZE_BYTES } from "@cv/shared";
import { createApp } from "../../src/app.js";

const app = createApp();

describe("API integration tests", () => {
  it("GET /api/v1/health returns ok status and shared constants", async () => {
    const res = await request(app).get("/api/v1/health");

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.maxFileSizeBytes).toBe(MAX_FILE_SIZE_BYTES);
    expect(Array.isArray(res.body.sections)).toBe(true);
  });

  it("POST /api/v1/parse returns 400 MISSING_FILE when no file is attached", async () => {
    const res = await request(app).post("/api/v1/parse");

    expect(res.status).toBe(400);
    const parsed = ApiErrorResponseSchema.parse(res.body);
    expect(parsed.error.code).toBe("MISSING_FILE");
  });

  it("POST /api/v1/parse returns 400 INVALID_FILE_TYPE for non-PDF mimetype", async () => {
    const res = await request(app)
      .post("/api/v1/parse")
      .attach("file", Buffer.from("hello world"), {
        filename: "note.txt",
        contentType: "text/plain",
      });

    expect(res.status).toBe(400);
    const parsed = ApiErrorResponseSchema.parse(res.body);
    expect(parsed.error.code).toBe("INVALID_FILE_TYPE");
  });

  it("POST /api/v1/parse returns 400 INVALID_FILE_TYPE when %PDF- signature is missing", async () => {
    const res = await request(app)
      .post("/api/v1/parse")
      .attach("file", Buffer.from("fake pdf body"), {
        filename: "fake.pdf",
        contentType: "application/pdf",
      });

    expect(res.status).toBe(400);
    const parsed = ApiErrorResponseSchema.parse(res.body);
    expect(parsed.error.code).toBe("INVALID_FILE_TYPE");
  });

  it("POST /api/v1/parse returns 413 FILE_TOO_LARGE above MAX_FILE_SIZE_BYTES", async () => {
    const oversized = Buffer.alloc(MAX_FILE_SIZE_BYTES + 1, 0);
    oversized.write("%PDF-1.4\n", 0, "ascii");

    const res = await request(app)
      .post("/api/v1/parse")
      .attach("file", oversized, {
        filename: "large.pdf",
        contentType: "application/pdf",
      });

    expect(res.status).toBe(413);
    const parsed = ApiErrorResponseSchema.parse(res.body);
    expect(parsed.error.code).toBe("FILE_TOO_LARGE");
  });

  it("POST /api/v1/parse returns 422 CORRUPTED_PDF for unreadable PDF body", async () => {
    const res = await request(app)
      .post("/api/v1/parse")
      .attach("file", Buffer.from("%PDF-1.4\ncorrupted bytes"), {
        filename: "broken.pdf",
        contentType: "application/pdf",
      });

    expect(res.status).toBe(422);
    const parsed = ApiErrorResponseSchema.parse(res.body);
    expect(parsed.error.code).toBe("CORRUPTED_PDF");
  });
});
