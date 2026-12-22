import { randomUUID } from "node:crypto";
import type {
  CertificationItem,
  EducationItem,
  ExperienceItem,
  ProjectItem,
  SkillGroup,
} from "@cv/shared";
import {
  cleanSeparators,
  extractDateRange,
  isBulletLine,
  isContinuationOf,
  stripBullet,
  stripDiacritics,
} from "./text-utils.js";

const GPA_REGEX =
  /(?:GPA|CPA|Điểm\s*TB)\s*[:=-]?\s*(\d+(?:[.,]\d+)?(?:\s*\/\s*\d+(?:[.,]\d+)?)?)/i;
const URL_IN_LINE_REGEX =
  /(?:https?:\/\/|www\.|(?:github|gitlab)\.com\/)[^\s|,;)]+/i;
const LINK_LABEL_LINE_REGEX =
  /^(?:(?:live\s*demo|demo|source\s*code|source|github|gitlab|repo(?:sitory)?|link|view\s*code|website)(?:\s*[|/•·,\-–—]\s*|\s+))*(?:live\s*demo|demo|source\s*code|source|github|gitlab|repo(?:sitory)?|link|view\s*code|website)$/i;
const CERTIFICATE_LINE_REGEX =
  /\b(?:certificate|certification|toeic|ielts|toefl|jlpt|hsk|aws certified|chung chi|giai thuong|award|achievement|scholarship)\b/i;
  

const SINGLE_DATE_TOKEN =
  "(?:(?:0?[1-9]|1[0-2])[\\/.-](?:19|20)\\d{2}|(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?|Th[áa]ng\\s*\\d{1,2})\\.?\\s+(?:19|20)\\d{2}|(?:19|20)\\d{2})";
const SINGLE_DATE_LINE_REGEX = new RegExp(`^${SINGLE_DATE_TOKEN}$`, "i");
const SINGLE_DATE_TOKEN_REGEX = new RegExp(
  `(?<=^|[\\s|,\\-–—(])(${SINGLE_DATE_TOKEN})(?=$|[\\s|,\\-–—)])`,
  "i",
);

const INSTITUTION_HINT_REGEX =
  /\b(?:university|college|institute|school|academy|polytechnic|dai hoc|truong|hoc vien|cao dang)\b/i;
const DEGREE_HINT_REGEX =
  /\b(bachelor|b\.?\s?sc|b\.?\s?eng|b\.?\s?a|master|m\.?\s?sc|m\.?\s?eng|mba|ph\.?\s?d|doctorate|associate|diploma|cử nhân|kỹ sư|thạc sĩ|tiến sĩ|cao đẳng|đại học)\b/i;
const COMPANY_HINT_REGEX =
  /\b(?:cong ty|cty|tnhh|co phan|tap doan|doanh nghiep|jsc|ltd|llc|inc|corp|corporation|company|group|startup|agency|studio)\b/i;
const DOMAIN_ONLY_LINE_REGEX =
  /^(?:https?:\/\/)?(?:www\.)?[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z]{2,})(?:\/[^\s]*)?$/i;
const ROLE_HINT_REGEX =
  /\b(?:intern|fresher|junior|senior|developer|engineer|lead|manager|director|designer|analyst|architect|specialist|consultant|executive|staff|assistant|tester|qa|qc|sales|marketing|accountant|hr|tutor|freelancer|ky su|thuc tap|lap trinh vien|lap trinh|quan ly|nhan vien|chuyen vien|truong phong|pho phong|giam doc|cong tac vien|ctv|ke toan|tro ly|tu van)\b/i;

const SKILL_SEPARATOR_REGEX = /[,;|•●▪◦‣·]/;

interface RawEntry {
  headerLines: string[];
  bodyLines: string[];
  highlights: string[];
}

function shouldSwapRoleAndCompany(role: string, company: string): boolean {
  if (!role || !company) return false;
  const roleNorm = stripDiacritics(role);
  const companyNorm = stripDiacritics(company);

  const roleLooksLikeCompany = COMPANY_HINT_REGEX.test(roleNorm);
  const companyLooksLikeCompany = COMPANY_HINT_REGEX.test(companyNorm);
  const roleLooksLikeRole = ROLE_HINT_REGEX.test(roleNorm);
  const companyLooksLikeRole = ROLE_HINT_REGEX.test(companyNorm);

  if (roleLooksLikeCompany && !companyLooksLikeCompany) return true;
  if (companyLooksLikeRole && !roleLooksLikeRole && !companyLooksLikeCompany) {
    return true;
  }
  return false;
}

function hasDateInHeader(entry: RawEntry): boolean {
  return entry.headerLines.some((line) => Boolean(extractDateRange(line)));
}

function appendBulletOrContinuation(entry: RawEntry, line: string): void {
  if (isBulletLine(line)) {
    entry.highlights.push(stripBullet(line));
    return;
  }

  const lastIdx = entry.highlights.length - 1;
  const lastHighlight = entry.highlights[lastIdx];
  if (
    lastIdx >= 0 &&
    lastHighlight !== undefined &&
    isContinuationOf(lastHighlight, line)
  ) {
    entry.highlights[lastIdx] = `${lastHighlight} ${line}`;
    return;
  }

  entry.bodyLines.push(line);
}

function groupByDateHeader(lines: string[]): RawEntry[] {
  const entries: RawEntry[] = [];
  let current: RawEntry | null = null;
  let pendingHeader: string[] = [];

  for (const line of lines) {
    if (isBulletLine(line)) {
      if (!current) {
        current = {
          headerLines: [...pendingHeader],
          bodyLines: [],
          highlights: [],
        };
        pendingHeader = [];
      }
      appendBulletOrContinuation(current, line);
      continue;
    }

    const dateInfo = extractDateRange(line);
    if (dateInfo) {
      if (!dateInfo.lineWithoutDate && current && !hasDateInHeader(current)) {
        current.headerLines.push(line);
        continue;
      }

      if (current) entries.push(current);
      current = {
        headerLines: [...pendingHeader, line],
        bodyLines: [],
        highlights: [],
      };
      pendingHeader = [];
      continue;
    }

    if (
      current &&
      current.highlights.length === 0 &&
      current.headerLines.length < 2
    ) {
      current.headerLines.push(line);
      continue;
    }

    if (current) {
      const lastHighlight = current.highlights[current.highlights.length - 1];
      if (
        current.highlights.length > 0 &&
        isContinuationOf(lastHighlight, line)
      ) {
        appendBulletOrContinuation(current, line);
        continue;
      }
      entries.push(current);
      current = null;
    }

    pendingHeader.push(line);
  }

  if (current) {
    entries.push(current);
  } else if (pendingHeader.length > 0) {
    entries.push({ headerLines: pendingHeader, bodyLines: [], highlights: [] });
  }

  return entries;
}

function splitHeaderPair(line: string): [string, string] {
  const parts = line
    .split(/\s*[|–—]\s*|\s+-\s+|\s+at\s+/i)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
  return [parts[0] ?? "", parts.slice(1).join(" - ")];
}

function splitExperienceHeader(line: string): [string, string] {
  const commaIndex = line.indexOf(",");
  if (commaIndex > 0) {
    const role = line.slice(0, commaIndex).trim();
    const company = line.slice(commaIndex + 1).trim();
    if (company && ROLE_HINT_REGEX.test(stripDiacritics(role))) {
      return [role, company];
    }
  }

  return splitHeaderPair(line);
}

export function partitionEducationLines(lines: string[]): {
  educationLines: string[];
  certificationLines: string[];
} {
  const educationLines: string[] = [];
  const certificationLines: string[] = [];

  for (const line of lines) {
    if (CERTIFICATE_LINE_REGEX.test(stripDiacritics(line))) {
      certificationLines.push(line);
      continue;
    }

    if (
      certificationLines.length > 0 &&
      SINGLE_DATE_LINE_REGEX.test(line.trim())
    ) {
      certificationLines.push(line.trim());
      continue;
    }

    educationLines.push(line);
  }

  return { educationLines, certificationLines };
}

export function parseSummary(lines: string[]): string {
  return lines.join(" ").trim();
}

export function parseExperience(lines: string[]): ExperienceItem[] {
  if (lines.length === 0) return [];

  return groupByDateHeader(lines)
    .map((entry): ExperienceItem => {
      let startDate = "";
      let endDate = "";
      let isCurrent = false;
      const cleanedLines: string[] = [];

      for (const line of entry.headerLines) {
        const dateInfo = extractDateRange(line);
        if (dateInfo && !startDate) {
          startDate = dateInfo.startDate;
          endDate = dateInfo.endDate;
          isCurrent = dateInfo.isCurrent;
          if (dateInfo.lineWithoutDate) {
            cleanedLines.push(dateInfo.lineWithoutDate);
          }
        } else {
          const cleaned = cleanSeparators(line);
          if (!DOMAIN_ONLY_LINE_REGEX.test(cleaned)) cleanedLines.push(cleaned);
        }
      }

      let role = "";
      let company = "";
      const extraHeaderLines: string[] = [];

      if (cleanedLines.length === 1) {
        const [first, second] = splitExperienceHeader(cleanedLines[0] ?? "");
        role = first;
        company = second;
      } else if (cleanedLines.length >= 2) {
        role = cleanedLines[0] ?? "";
        company = cleanedLines[1] ?? "";
        extraHeaderLines.push(...cleanedLines.slice(2));
      }

      if (shouldSwapRoleAndCompany(role, company)) {
        [role, company] = [company, role];
      }

      const highlights =
        entry.highlights.length > 0
          ? [...extraHeaderLines, ...entry.highlights]
          : [...extraHeaderLines, ...entry.bodyLines];

      return {
        id: randomUUID(),
        company,
        role,
        location: "",
        startDate,
        endDate,
        isCurrent,
        highlights,
      };
    })
    .filter((item) => item.company || item.role || item.highlights.length > 0);
}

export function parseEducation(lines: string[]): EducationItem[] {
  if (lines.length === 0) return [];

  return groupByDateHeader(lines)
    .map((entry): EducationItem => {
      let startDate = "";
      let endDate = "";
      let gpa = "";
      const cleanedLines: string[] = [];

      const allLines = [
        ...entry.headerLines,
        ...entry.bodyLines,
        ...entry.highlights,
      ];

      for (const line of allLines) {
        let working = line;

        const gpaMatch = GPA_REGEX.exec(working);
        if (gpaMatch && !gpa) {
          gpa = gpaMatch[1]?.trim() ?? "";
          working = cleanSeparators(working.replace(gpaMatch[0], " "));
        }

        const dateInfo = extractDateRange(working);
        if (dateInfo && !startDate) {
          startDate = dateInfo.startDate;
          endDate = dateInfo.endDate;
          working = dateInfo.lineWithoutDate;
        }

        const cleaned = cleanSeparators(working);
        if (cleaned) cleanedLines.push(cleaned);
      }

      let institution = "";
      let degree = "";
      let field = "";

      const parts = cleanedLines.flatMap((line) =>
        line
          .split(/\s*[|–—]\s*|\s+-\s+|,\s+/)
          .map((p) => p.trim())
          .filter((p) => p.length > 0),
      );

      for (const part of parts) {
        const normalized = stripDiacritics(part);
        if (!institution && INSTITUTION_HINT_REGEX.test(normalized)) {
          institution = part;
          continue;
        }
        if (!degree && DEGREE_HINT_REGEX.test(normalized)) {
          const inSplit = part.split(/\s+(?:in|ngành)\s+/i);
          degree = inSplit[0]?.trim() ?? part;
          if (!field && inSplit[1]) {
            field = inSplit[1].trim();
          }
          continue;
        }
        if (!institution) {
          institution = part;
        } else if (!field) {
          field = part;
        }
      }

      return {
        id: randomUUID(),
        institution,
        degree,
        field,
        location: "",
        startDate,
        endDate,
        gpa,
      };
    })
    .filter((item) => item.institution || item.degree || item.gpa);
}

export function parseSkills(lines: string[]): SkillGroup[] {
  if (lines.length === 0) return [];

  const groups: SkillGroup[] = [];
  const uncategorized: string[] = [];

  for (const rawLine of lines) {
    const line = isBulletLine(rawLine) ? stripBullet(rawLine) : rawLine;
    const colonIndex = line.indexOf(":");

    if (colonIndex > 0 && colonIndex <= 35) {
      const category = line.slice(0, colonIndex).trim();
      const rest = line.slice(colonIndex + 1).trim();
      const items = rest
        .split(SKILL_SEPARATOR_REGEX)
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      if (items.length > 0) {
        groups.push({
          id: randomUUID(),
          category,
          items,
        });
        continue;
      }
    }

    const items = line
      .split(SKILL_SEPARATOR_REGEX)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    uncategorized.push(...items);
  }

  if (uncategorized.length > 0) {
    groups.push({
      id: randomUUID(),
      category: groups.length === 0 ? "Skills" : "Other",
      items: uncategorized,
    });
  }

  return groups;
}

export function parseProjects(lines: string[]): ProjectItem[] {
  if (lines.length === 0) return [];

  const entries: RawEntry[] = [];
  let current: RawEntry | null = null;

  for (const line of lines) {
    if (LINK_LABEL_LINE_REGEX.test(line.trim())) {
      continue;
    }

    if (isBulletLine(line)) {
      if (!current) {
        current = { headerLines: [], bodyLines: [], highlights: [] };
      }
      appendBulletOrContinuation(current, line);
      continue;
    }

    const dateInfo = extractDateRange(line);
    if (
      dateInfo &&
      !dateInfo.lineWithoutDate &&
      current &&
      !hasDateInHeader(current)
    ) {
      current.headerLines.push(line);
      continue;
    }

    const lastHighlight = current?.highlights[current.highlights.length - 1];
    if (
      current &&
      current.highlights.length > 0 &&
      isContinuationOf(lastHighlight, line)
    ) {
      appendBulletOrContinuation(current, line);
      continue;
    }

    const looksLikeNewHeader =
      !current ||
      current.highlights.length > 0 ||
      Boolean(dateInfo) ||
      URL_IN_LINE_REGEX.test(line) ||
      line.includes("|");

    if (looksLikeNewHeader) {
      if (current) entries.push(current);
      current = { headerLines: [line], bodyLines: [], highlights: [] };
      continue;
    }

    current?.highlights.push(line);
  }

  if (current) entries.push(current);

  return entries
    .map((entry): ProjectItem => {
      let name = "";
      let subtitle = "";
      let role = "";
      let startDate = "";
      let endDate = "";
      let url = "";

      let working = entry.headerLines.join(" | ");

      const urlMatch = URL_IN_LINE_REGEX.exec(working);
      if (urlMatch) {
        url = urlMatch[0].replace(/[.,;:)\]]+$/, "");
        working = cleanSeparators(working.replace(urlMatch[0], " "));
      }

      const dateInfo = extractDateRange(working);
      if (dateInfo) {
        startDate = dateInfo.startDate;
        endDate = dateInfo.endDate;
        working = dateInfo.lineWithoutDate;
      }

      const [first, second] = splitHeaderPair(working);
      name = first;
      if (ROLE_HINT_REGEX.test(stripDiacritics(second))) {
        role = second;
      } else {
        subtitle = second;
      }

      return {
        id: randomUUID(),
        name,
        subtitle,
        role,
        startDate,
        endDate,
        url,
        highlights: entry.highlights,
      };
    })
    .filter((item) => item.name || item.highlights.length > 0);
}

export function parseCertifications(lines: string[]): CertificationItem[] {
  if (lines.length === 0) return [];

  const items: CertificationItem[] = [];

  for (const rawLine of lines) {
    const line = (
      isBulletLine(rawLine) ? stripBullet(rawLine) : rawLine
    ).trim();
    if (!line) continue;

    if (SINGLE_DATE_LINE_REGEX.test(line)) {
      const lastItem = items[items.length - 1];
      if (lastItem && !lastItem.date) {
        lastItem.date = line;
      }
      continue;
    }

    let working = line;
    let url = "";
    let date = "";

    const urlMatch = URL_IN_LINE_REGEX.exec(working);
    if (urlMatch) {
      url = urlMatch[0].replace(/[.,;:)\]]+$/, "");
      working = cleanSeparators(working.replace(urlMatch[0], " "));
    }

    const rangeMatch = extractDateRange(working);
    if (rangeMatch) {
      date = `${rangeMatch.startDate} - ${rangeMatch.endDate}`;
      working = rangeMatch.lineWithoutDate;
    } else {
      const singleDateMatch = SINGLE_DATE_TOKEN_REGEX.exec(working);
      if (singleDateMatch?.[1]) {
        date = singleDateMatch[1].trim();
        working = cleanSeparators(working.replace(singleDateMatch[0], " "));
      }
    }

    const [name, issuer] = splitHeaderPair(working);
    if (!name && !issuer) continue;

    items.push({
      id: randomUUID(),
      name,
      issuer,
      date,
      url,
    });
  }

  return items;
}
