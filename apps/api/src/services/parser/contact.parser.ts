import { DEFAULT_CONTACT, type Contact } from "@cv/shared";
import { stripDiacritics } from "./text-utils.js";

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const PHONE_REGEX =
  /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?){2,4}\d{2,4}/g;
const LINKEDIN_REGEX =
  /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/(?:in|pub)\/[a-zA-Z0-9_-]+\/?/i;
const GITHUB_REGEX =
  /(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9_-]+\/?/i;
const URL_REGEX = /(?:https?:\/\/|www\.)[^\s|,;)]+/gi;

const LOCATION_HINT_REGEX =
  /\b(?:ho chi minh|hcmc|tp\.?\s*hcm|sai gon|saigon|ha noi|hanoi|da nang|danang|viet ?nam|district|quan\s+\d+|city|province|address|dia chi|location)\b/i;

function trimUrlTrailingPunctuation(url: string): string {
  return url.replace(/[.,;:)\]]+$/, "");
}

function extractPhone(text: string): string {
  const matches = text.match(PHONE_REGEX) ?? [];
  for (const raw of matches) {
    const candidate = raw.trim();
    const digits = candidate.replace(/\D/g, "");
    if (digits.length >= 9 && digits.length <= 15) {
      return candidate;
    }
  }
  return "";
}

function extractWebsite(
  text: string,
  linkedin: string,
  github: string,
): string {
  const matches = text.match(URL_REGEX) ?? [];
  for (const raw of matches) {
    const cleaned = trimUrlTrailingPunctuation(raw);
    const lower = cleaned.toLowerCase();
    if (lower.includes("linkedin.com") || lower.includes("github.com")) {
      continue;
    }
    if (cleaned === linkedin || cleaned === github) {
      continue;
    }
    return cleaned;
  }
  return "";
}

function isContactMetaToken(token: string): boolean {
  const lower = token.toLowerCase();
  if (EMAIL_REGEX.test(token)) return true;
  if (LINKEDIN_REGEX.test(token) || GITHUB_REGEX.test(token)) return true;
  if (/^https?:\/\/|^www\./i.test(lower)) return true;
  if (extractPhone(token) !== "") return true;
  return false;
}

function isLikelyLocation(token: string): boolean {
  const normalized = stripDiacritics(token);
  return LOCATION_HINT_REGEX.test(normalized);
}

function stripLabelPrefix(token: string): string {
  return token
    .replace(/^(?:location|address|địa chỉ|dia chi)\s*:\s*/i, "")
    .trim();
}

export function parseContact(
  headerLines: string[],
  fullLines: string[],
): Contact {
  const headerText = headerLines.join("\n");
  const fullText = fullLines.join("\n");

  const email =
    EMAIL_REGEX.exec(headerText)?.[0] ?? EMAIL_REGEX.exec(fullText)?.[0] ?? "";
  const phone = extractPhone(headerText) || extractPhone(fullText);
  const linkedin = trimUrlTrailingPunctuation(
    LINKEDIN_REGEX.exec(headerText)?.[0] ??
      LINKEDIN_REGEX.exec(fullText)?.[0] ??
      "",
  );
  const github = trimUrlTrailingPunctuation(
    GITHUB_REGEX.exec(headerText)?.[0] ??
      GITHUB_REGEX.exec(fullText)?.[0] ??
      "",
  );
  const website =
    extractWebsite(headerText, linkedin, github) ||
    extractWebsite(fullText, linkedin, github);

  let fullName = "";
  let jobTitle = "";
  let location = "";

  for (const line of headerLines) {
    const tokens = line
      .split(/\s*[|•]\s*/)
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    for (const token of tokens) {
      if (isContactMetaToken(token)) continue;

      if (!location && isLikelyLocation(token) && token.length <= 60) {
        location = stripLabelPrefix(token);
        continue;
      }

      if (!fullName && token.length <= 50 && token.split(/\s+/).length <= 6) {
        fullName = token;
        continue;
      }

      if (!jobTitle && token.length <= 60) {
        jobTitle = token;
      }
    }
  }

  return {
    ...DEFAULT_CONTACT,
    fullName,
    jobTitle,
    email,
    phone,
    location,
    linkedin,
    github,
    website,
  };
}
