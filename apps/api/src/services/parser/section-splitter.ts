import { stripDiacritics } from "./text-utils.js";

export type KnownSectionKey =
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "projects"
  | "certifications";

export interface SplitSectionsResult {
  header: string[];
  sections: Record<KnownSectionKey, string[]>;
  skippedHeadings: string[];
}

const SECTION_ALIASES: Record<KnownSectionKey, string[]> = {
  summary: [
    "summary",
    "professional summary",
    "career summary",
    "executive summary",
    "about",
    "about me",
    "profile",
    "objective",
    "career objective",
    "gioi thieu",
    "tom tat",
    "muc tieu",
    "muc tieu nghe nghiep",
  ],
  experience: [
    "experience",
    "work experience",
    "employment",
    "employment history",
    "professional experience",
    "work history",
    "career history",
    "relevant experience",
    "kinh nghiem",
    "kinh nghiem lam viec",
    "qua trinh cong tac",
  ],
  education: [
    "education",
    "academic background",
    "academics",
    "hoc van",
    "trinh do hoc van",
    "dao tao",
  ],
  skills: [
    "skills",
    "technical skills",
    "core skills",
    "key skills",
    "competencies",
    "technologies",
    "tech stack",
    "tools & technologies",
    "tools and technologies",
    "ky nang",
    "ky nang chuyen mon",
    "cong nghe",
  ],
  projects: [
    "projects",
    "personal projects",
    "selected projects",
    "key projects",
    "side projects",
    "academic projects",
    "featured projects",
    "du an",
    "du an ca nhan",
    "du an tieu bieu",
    "du an da lam",
  ],
  certifications: [
    "certifications",
    "certificates",
    "licenses & certifications",
    "licenses and certifications",
    "professional certifications",
    "certification",
    "certificate",
    "chung chi",
    "bang cap & chung chi",
  ],
};

const OTHER_HEADINGS = new Set([
  "awards",
  "honors",
  "honors & awards",
  "honors and awards",
  "languages",
  "activities",
  "extracurricular activities",
  "volunteer",
  "volunteering",
  "references",
  "interests",
  "hobbies",
  "publications",
  "danh hieu",
  "giai thuong",
  "danh hieu va giai thuong",
  "danh hieu & giai thuong",
  "thanh tich",
  "thanh tuu",
  "ngon ngu",
  "ngoai ngu",
  "hoat dong",
  "so thich",
  "nguoi tham chieu",
]);

const ALIAS_TO_SECTION = new Map<string, KnownSectionKey>();
for (const [key, aliases] of Object.entries(SECTION_ALIASES) as Array<
  [KnownSectionKey, string[]]
>) {
  for (const alias of aliases) {
    ALIAS_TO_SECTION.set(alias, key);
  }
}

function normalizeHeading(line: string): string {
  return stripDiacritics(line)
    .toLowerCase()
    .replace(/^\d+[.)]\s*/, "")
    .replace(/^[\s#*\-–—:]+|[\s#*\-–—:]+$/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function detectHeading(line: string): KnownSectionKey | "other" | null {
  if (line.length > 45 || line.endsWith(".") || /:.+/.test(line)) return null;

  const normalized = normalizeHeading(line);
  const matched = ALIAS_TO_SECTION.get(normalized);
  if (matched) return matched;

  if (OTHER_HEADINGS.has(normalized)) return "other";

  const parts = normalized
    .split(/\s*(?:&|\/|\band\b|\bva\b)\s*/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  if (parts.length >= 2) {
    const firstMatched = ALIAS_TO_SECTION.get(parts[0] ?? "");
    if (firstMatched) return firstMatched;
  }

  return null;
}

export function splitSections(lines: string[]): SplitSectionsResult {
  const header: string[] = [];
  const sections: Record<KnownSectionKey, string[]> = {
    summary: [],
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
  };
  const skippedHeadings: string[] = [];

  let currentSection: KnownSectionKey | "other" | null = null;

  for (const line of lines) {
    const heading = detectHeading(line);
    if (heading) {
      currentSection = heading;
      if (heading === "other" && !skippedHeadings.includes(line)) {
        skippedHeadings.push(line);
      }
      continue;
    }

    if (currentSection === null) {
      header.push(line);
    } else if (currentSection !== "other") {
      sections[currentSection].push(line);
    }
  }

  return { header, sections, skippedHeadings };
}
