import { describe, expect, it, vi } from "vitest";
import { createEmptyCv, type SectionConfidence } from "@cv/shared";
import {
  applyLlmFallback,
  findSectionsNeedingLlm,
} from "../../src/services/llm.service.js";
import { computeConfidence } from "../../src/services/parser/index.js";

const TEST_BASE_URL =
  "https://generativelanguage.googleapis.com/v1beta/openai/";
const EXPECTED_ENDPOINT =
  "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";

const HIGH_CONFIDENCE: SectionConfidence = {
  contact: 1,
  summary: 0,
  experience: 1,
  education: 1,
  skills: 1,
  projects: 1,
  certifications: 0,
};

function mockLlmJson(payload: unknown): typeof fetch {
  return vi.fn<typeof fetch>(
    async () =>
      new Response(
        JSON.stringify({
          choices: [{ message: { content: JSON.stringify(payload) } }],
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        },
      ),
  );
}

describe("llm.service", () => {
  it("selects weak and missing core sections while ignoring absent optional sections", () => {
    expect(findSectionsNeedingLlm(HIGH_CONFIDENCE, 0.6)).toEqual([]);

    const targets = findSectionsNeedingLlm(
      {
        ...HIGH_CONFIDENCE,
        education: 0,
        experience: 0.4,
      },
      0.6,
    );
    expect(targets).toEqual(["education", "experience"]);
  });

  it("penalizes bullet leaks into experience role/company so LLM fallback triggers", () => {
    const cv = createEmptyCv();
    cv.experience = [
      {
        id: "exp-1",
        company: "•Showed product demos to clients",
        role: "•Built responsive UI",
        location: "",
        startDate: "2026",
        endDate: "2026",
        isCurrent: false,
        highlights: [],
      },
    ];

    const confidence = computeConfidence(cv);
    expect(confidence.experience).toBeLessThanOrEqual(0.4);
  });

  it("skips fetch completely when all required sections have high confidence", async () => {
    const fetchSpy = vi.fn<typeof fetch>();
    const cv = createEmptyCv();

    const result = await applyLlmFallback(
      {
        rawText: "Sample CV text",
        ruleCv: cv,
        ruleConfidence: HIGH_CONFIDENCE,
        ruleWarnings: [],
        skippedHeadings: [],
      },
      {
        baseUrl: TEST_BASE_URL,
        apiKey: "test-key",
        model: "test-model",
        fetchFn: fetchSpy,
      },
    );

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(result.source).toBe("rules");
    expect(result.usedLlm).toBe(false);
  });

  it("normalizes baseUrl, sends bearer auth, and merges valid LLM output as hybrid", async () => {
    const cv = createEmptyCv();
    cv.contact = {
      ...cv.contact,
      fullName: "Minh An",
      email: "an@example.com",
      phone: "0901234567",
      github: "github.com/an",
      location: "Ho Chi Minh City",
    };
    cv.experience = [
      {
        id: "exp-1",
        company: "Demo Corp",
        role: "Backend Intern",
        location: "",
        startDate: "2025",
        endDate: "2026",
        isCurrent: false,
        highlights: ["Built REST APIs"],
      },
    ];
    cv.skills = [
      {
        id: "skill-1",
        category: "Backend",
        items: ["Node.js", "TypeScript", "PostgreSQL"],
      },
    ];

    const fetchFn = mockLlmJson({
      education: [
        {
          institution: "Example University",
          degree: "Software Engineering",
          field: "IT",
          startDate: "2022",
          endDate: "2026",
          gpa: "8.0/10",
        },
      ],
    });

    const result = await applyLlmFallback(
      {
        rawText: "Example University - Software Engineering 2022-2026",
        ruleCv: cv,
        ruleConfidence: { ...HIGH_CONFIDENCE, education: 0 },
        ruleWarnings: ["Chưa trích xuất được mục học vấn."],
        skippedHeadings: [],
      },
      {
        baseUrl: TEST_BASE_URL,
        apiKey: "test-key",
        model: "test-model",
        fetchFn,
      },
    );

    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(fetchFn).toHaveBeenCalledWith(
      EXPECTED_ENDPOINT,
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          Authorization: "Bearer test-key",
        }),
      }),
    );
    expect(result.source).toBe("hybrid");
    expect(result.usedLlm).toBe(true);
    expect(result.cv.education).toHaveLength(1);
    expect(result.cv.education[0]?.institution).toBe("Example University");
    expect(result.confidence.education).toBe(1);
    expect(result.warnings).toEqual([]);
  });

  it("falls back safely to rules when LLM env config is incomplete", async () => {
    const cv = createEmptyCv();
    const result = await applyLlmFallback(
      {
        rawText: "Sample text",
        ruleCv: cv,
        ruleConfidence: { ...HIGH_CONFIDENCE, education: 0 },
        ruleWarnings: ["Chưa trích xuất được mục học vấn."],
        skippedHeadings: [],
      },
      { baseUrl: "", apiKey: "", model: "" },
    );

    expect(result.source).toBe("rules");
    expect(result.usedLlm).toBe(false);
    expect(result.warnings.some((w) => w.includes("LLM_API_KEY"))).toBe(true);
  });

  it("keeps partial rule data when LLM returns empty array or invalid schema", async () => {
    const cv = createEmptyCv();
    cv.experience = [
      {
        id: "exp-1",
        company: "Demo Corp",
        role: "",
        location: "",
        startDate: "",
        endDate: "",
        isCurrent: false,
        highlights: [],
      },
    ];
    const ruleConfidence = computeConfidence(cv);
    const badFetch = mockLlmJson({
      experience: [],
      education: "not-an-array",
    });

    const result = await applyLlmFallback(
      {
        rawText: "Demo Corp",
        ruleCv: cv,
        ruleConfidence: {
          ...HIGH_CONFIDENCE,
          experience: ruleConfidence.experience,
          education: 0,
        },
        ruleWarnings: [],
        skippedHeadings: [],
      },
      {
        baseUrl: TEST_BASE_URL,
        apiKey: "test-key",
        model: "test-model",
        fetchFn: badFetch,
      },
    );

    expect(result.source).toBe("rules");
    expect(result.usedLlm).toBe(true);
    expect(result.cv.experience).toHaveLength(1);
    expect(result.cv.experience[0]?.company).toBe("Demo Corp");
    expect(result.warnings.some((w) => w.includes("education"))).toBe(true);
  });

  it("falls back safely to rules on network error or timeout", async () => {
    const timeoutError = new Error("Timed out");
    timeoutError.name = "TimeoutError";
    const failingFetch = vi.fn<typeof fetch>(async () => {
      throw timeoutError;
    });

    const result = await applyLlmFallback(
      {
        rawText: "Sample text",
        ruleCv: createEmptyCv(),
        ruleConfidence: { ...HIGH_CONFIDENCE, education: 0 },
        ruleWarnings: [],
        skippedHeadings: [],
      },
      {
        baseUrl: TEST_BASE_URL,
        apiKey: "test-key",
        model: "test-model",
        fetchFn: failingFetch,
      },
    );

    expect(result.source).toBe("rules");
    expect(result.usedLlm).toBe(false);
    expect(result.warnings.some((w) => w.includes("quá thời gian chờ"))).toBe(
      true,
    );
  });
});
