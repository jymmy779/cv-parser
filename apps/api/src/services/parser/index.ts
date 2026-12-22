import { CvDataSchema, type CvData, type SectionConfidence } from "@cv/shared";
import { parseContact } from "./contact.parser.js";
import {
  parseCertifications,
  parseEducation,
  parseExperience,
  parseProjects,
  parseSkills,
  parseSummary,
  partitionEducationLines,
} from "./sections.parser.js";
import { splitSections } from "./section-splitter.js";
import { normalizeLines, roundScore } from "./text-utils.js";

const LEAKED_BULLET_REGEX = /^[•●▪◦‣■□▸▹►·]/;

export interface RuleParseResult {
  cv: CvData;
  confidence: SectionConfidence;
  warnings: string[];
  skippedHeadings: string[];
}

export function computeConfidence(cv: CvData): SectionConfidence {
  const hasLink = Boolean(
    cv.contact.linkedin || cv.contact.github || cv.contact.website,
  );
  const contactScore =
    (cv.contact.fullName ? 0.25 : 0) +
    (cv.contact.email ? 0.3 : 0) +
    (cv.contact.phone ? 0.2 : 0) +
    (hasLink ? 0.15 : 0) +
    (cv.contact.location || cv.contact.jobTitle ? 0.1 : 0);

  const summaryScore =
    cv.summary.length === 0 ? 0 : cv.summary.length < 40 ? 0.6 : 0.9;

  let experienceScore =
    cv.experience.length === 0
      ? 0
      : 0.4 +
        (cv.experience.some((e) => e.company) ? 0.2 : 0) +
        (cv.experience.some((e) => e.role) ? 0.2 : 0) +
        (cv.experience.some((e) => e.startDate) ? 0.1 : 0) +
        (cv.experience.some((e) => e.highlights.length > 0) ? 0.1 : 0);

  if (
    cv.experience.some(
      (e) =>
        LEAKED_BULLET_REGEX.test(e.company.trim()) ||
        LEAKED_BULLET_REGEX.test(e.role.trim()),
    )
  ) {
    experienceScore = Math.min(experienceScore, 0.4);
  }

  let educationScore =
    cv.education.length === 0
      ? 0
      : 0.4 +
        (cv.education.some((e) => e.institution) ? 0.25 : 0) +
        (cv.education.some((e) => e.degree || e.field) ? 0.2 : 0) +
        (cv.education.some((e) => e.startDate || e.endDate || e.gpa)
          ? 0.15
          : 0);

  if (
    cv.education.some(
      (e) =>
        LEAKED_BULLET_REGEX.test(e.institution.trim()) ||
        LEAKED_BULLET_REGEX.test(e.degree.trim()),
    )
  ) {
    educationScore = Math.min(educationScore, 0.4);
  }

  const totalSkills = cv.skills.reduce((sum, g) => sum + g.items.length, 0);
  const hasCategories = cv.skills.some(
    (g) => g.category && g.category !== "Skills" && g.category !== "Other",
  );
  const skillsScore =
    cv.skills.length === 0
      ? 0
      : 0.5 + (totalSkills >= 3 ? 0.3 : 0.1) + (hasCategories ? 0.2 : 0);

  let projectsScore =
    cv.projects.length === 0
      ? 0
      : 0.4 +
        (cv.projects.some((p) => p.name) ? 0.25 : 0) +
        (cv.projects.some((p) => p.highlights.length > 0) ? 0.2 : 0) +
        (cv.projects.some((p) => p.url || p.startDate) ? 0.15 : 0);

  if (cv.projects.some((p) => LEAKED_BULLET_REGEX.test(p.name.trim()))) {
    projectsScore = Math.min(projectsScore, 0.4);
  }

  const certificationsScore =
    cv.certifications.length === 0
      ? 0
      : 0.5 +
        (cv.certifications.some((c) => c.name) ? 0.3 : 0) +
        (cv.certifications.some((c) => c.date || c.issuer || c.url) ? 0.2 : 0);

  return {
    contact: roundScore(contactScore),
    summary: roundScore(summaryScore),
    experience: roundScore(experienceScore),
    education: roundScore(educationScore),
    skills: roundScore(skillsScore),
    projects: roundScore(projectsScore),
    certifications: roundScore(certificationsScore),
  };
}

export function buildWarnings(cv: CvData, skippedHeadings: string[]): string[] {
  const warnings: string[] = [];

  if (!cv.contact.email) warnings.push("Không tìm thấy email trong CV.");
  if (!cv.contact.phone)
    warnings.push("Không tìm thấy số điện thoại trong CV.");
  if (cv.experience.length === 0 && cv.projects.length === 0) {
    warnings.push("Chưa trích xuất được mục kinh nghiệm hoặc dự án.");
  }
  if (cv.education.length === 0) {
    warnings.push("Chưa trích xuất được mục học vấn.");
  }
  if (cv.skills.length === 0) {
    warnings.push("Chưa trích xuất được mục kỹ năng.");
  }
  if (skippedHeadings.length > 0) {
    warnings.push(`Bỏ qua mục chưa hỗ trợ: ${skippedHeadings.join(", ")}.`);
  }

  return warnings;
}

export function parseCvFromText(rawText: string): RuleParseResult {
  const lines = normalizeLines(rawText);
  const { header, sections, skippedHeadings } = splitSections(lines);
  const { educationLines, certificationLines } = partitionEducationLines(
    sections.education,
  );

  const allCertificationLines = [
    ...certificationLines,
    ...sections.certifications,
  ];

  const cv = CvDataSchema.parse({
    contact: parseContact(header, lines),
    summary: parseSummary(sections.summary),
    experience: parseExperience(sections.experience),
    education: parseEducation(educationLines),
    skills: parseSkills(sections.skills),
    projects: parseProjects(sections.projects),
    certifications: parseCertifications(allCertificationLines),
  });

  const confidence = computeConfidence(cv);
  const warnings = buildWarnings(cv, skippedHeadings);

  return { cv, confidence, warnings, skippedHeadings };
}
