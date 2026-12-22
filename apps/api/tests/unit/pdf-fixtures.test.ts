import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { extractPdfText } from "../../src/services/pdf.service.js";
import { parseCvFromText } from "../../src/services/parser/index.js";

const CV_FIXTURES = [
  "Le_Hong_cuong_test.pdf",
  "Le-Tung-Duong-TopCV221226.165731.pdf",
];

describe("PDF CV fixtures", () => {
  it.each(CV_FIXTURES)("extracts and parses %s", async (fileName) => {
    const pdfBuffer = await readFile(
      new URL(`../fixtures/${fileName}`, import.meta.url),
    );
    const { text, pageCount } = await extractPdfText(pdfBuffer);
    const { cv } = parseCvFromText(text);

    expect(pageCount).toBeGreaterThan(0);
    expect(text.length).toBeGreaterThan(100);
    expect(cv.contact.fullName.trim()).not.toBe("");
    expect(
      cv.experience.length + cv.education.length + cv.projects.length,
    ).toBeGreaterThan(0);
  });
});
