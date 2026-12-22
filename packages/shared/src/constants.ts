export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MIN_EXTRACTED_TEXT_LENGTH = 50;

export const SECTION_KEYS = [
  "contact",
  "summary",
  "experience",
  "education",
  "skills",
  "projects",
  "certifications",
] as const;

export type SectionKey = (typeof SECTION_KEYS)[number];
