import { DEFAULT_CONTACT, type Contact } from "@cv/shared";
import { stripDiacritics } from "./text-utils.js";

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const INLINE_EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_REGEX =
  /(?<![\d/])(?:\+?\d{1,3}[ \t.-]?)?(?:\(?\d{2,4}\)?[ \t.-]?){2,4}\d{2,4}(?!\d)/g;
const LINKEDIN_REGEX =
  /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/(?:in|pub)\/[a-zA-Z0-9_-]+\/?/i;
const GITHUB_REGEX =
  /(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9_-]+\/?/i;
const URL_REGEX = /(?:https?:\/\/|www\.)[^\s|,;)]+/gi;
const SOCIAL_OR_BARE_URL_REGEX =
  /(?:https?:\/\/)?(?:www\.)?(?:facebook|fb|instagram|behance|dribbble|medium|tiktok|youtube|x|twitter)\.com\/[^\s|,;)]+/gi;
const INLINE_URL_REGEX =
  /(?:https?:\/\/|www\.)\S+|(?:[a-z0-9-]+\.)+(?:com|vn|net|org|io|dev|me|co|info|edu)\b(?:\/\S*)?/gi;

const DOB_REGEX =
  /(?:(?:ngày\s+sinh|ngay\s+sinh|dob|date\s+of\s+birth)\s*:\s*)?\b\d{1,2}\s*[/.-]\s*\d{1,2}\s*[/.-]\s*\d{4}\b/gi;
const GENDER_TOKEN_REGEX =
  /^(?:(?:giới\s+tính|gioi\s+tinh|gender)\s*:\s*)?(?:nam|nữ|nu|male|female|khác|khac)$/i;
const INLINE_GENDER_PREFIX_REGEX =
  /^(?:(?:giới\s+tính|gioi\s+tinh|gender)\s*:\s*(?:nam|nữ|nu|male|female|khác|khac)\s+|(?:nam|nữ|nu|male|female)\s+(?=(?:quận|quan|huyện|huyen|phường|phuong|thị\s+xã|thi\s+xa|tp\.?(?=\s)|thành\s+phố|thanh\s+pho|q\.\s*\d|p\.\s*\d|đường|duong|số\s+\d|so\s+\d|district|ward|street)(?:\s|$|\.|\d)))/i;

const LOCATION_HINT_REGEX =
  /(?:\b(?:ho\s*chi\s*minh(?:\s*city)?|hcmc|tp\.?\s*hcm|sai\s*gon|ha\s*noi|da\s*nang|viet\s*nam|district|quan\s*\d+|city|province|address|dia\s*chi|location)\b|\b(?:saigon|hanoi|danang)\b)/i;

function trimUrlTrailingPunctuation(url: string): string {
  return url.replace(/[.,;:)\]]+$/, "");
}

function extractPhone(text: string): string {
  const cleanedText = text.replace(DOB_REGEX, " ");
  const matches = cleanedText.match(PHONE_REGEX) ?? [];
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

  const textWithoutEmails = text.replace(INLINE_EMAIL_REGEX, " ");
  const socialMatches = textWithoutEmails.match(SOCIAL_OR_BARE_URL_REGEX) ?? [];
  for (const raw of socialMatches) {
    const cleaned = trimUrlTrailingPunctuation(raw);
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

function cleanTokenText(raw: string): string {
  const cleaned = raw
    .replace(INLINE_EMAIL_REGEX, " ")
    .replace(INLINE_URL_REGEX, " ")
    .replace(DOB_REGEX, " ")
    .replace(/[•●▪◦‣|·]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(INLINE_GENDER_PREFIX_REGEX, "")
    .replace(/^[,;:\-–—]+|[,;:\-–—]+$/g, "")
    .trim();

  return GENDER_TOKEN_REGEX.test(cleaned) ? "" : cleaned;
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
  let sawContactMetaLine = false;

  for (const line of headerLines) {
    const tokens = line
      .split(/\s*[|•]\s*/)
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    let lineHasContactMeta = false;

    for (const token of tokens) {
      if (isContactMetaToken(token)) {
        lineHasContactMeta = true;
        continue;
      }

      const cleaned = cleanTokenText(token);
      if (!cleaned) continue;

      if (!location && isLikelyLocation(cleaned) && cleaned.length <= 60) {
        location = stripLabelPrefix(cleaned);
        continue;
      }

      if (
        !fullName &&
        cleaned.length <= 50 &&
        cleaned.split(/\s+/).length <= 6
      ) {
        fullName = cleaned;
        continue;
      }

      if (!jobTitle && !sawContactMetaLine && cleaned.length <= 60) {
        jobTitle = cleaned;
      }
    }

    if (lineHasContactMeta) {
      sawContactMetaLine = true;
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
