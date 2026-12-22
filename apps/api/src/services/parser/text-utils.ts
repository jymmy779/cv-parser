const BULLET_PREFIX_REGEX = /^(?:[•●▪◦‣■□▸▹►·]\s*|[-–—*]\s+)/;
const LOWERCASE_START_REGEX = /^\p{Ll}/u;
const MID_PHRASE_END_REGEX =
  /(?:[,;&]|(?:^|\s)(?:and|or|with|using|of|in|on|for|to|by|via|from|the|a|an|và|với|cho|để|của|trong))$/i;
const ICON_GLYPH_REGEX = /[\uE000-\uF8FF]/g;
const ZERO_WIDTH_REGEX = /[\u200B-\u200D\uFEFF]/g;

export function normalizeLines(rawText: string): string[] {
  return rawText
    .replace(/\r\n?/g, "\n")
    .replace(ZERO_WIDTH_REGEX, "")
    .replace(ICON_GLYPH_REGEX, " ")
    .replace(/\u00a0/g, " ")
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .filter((line) => line.length > 0);
}

export function stripDiacritics(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
}

export function isBulletLine(line: string): boolean {
  return BULLET_PREFIX_REGEX.test(line);
}

export function stripBullet(line: string): string {
  return line.replace(BULLET_PREFIX_REGEX, "").trim();
}

export function isContinuationOf(
  prevLine: string | undefined,
  line: string,
): boolean {
  if (LOWERCASE_START_REGEX.test(line)) return true;
  if (prevLine && MID_PHRASE_END_REGEX.test(prevLine.trim())) return true;
  return false;
}

export function cleanSeparators(input: string): string {
  return input
    .replace(/\(\s*\)/g, "")
    .replace(/\[\s*\]/g, "")
    .replace(/^[\s|,\-–—/:]+|[\s|,\-–—/:]+$/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function roundScore(value: number): number {
  return Math.round(Math.min(1, Math.max(0, value)) * 100) / 100;
}

const MONTH_PATTERN =
  "(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?|Th[áa]ng\\s*\\d{1,2})";
const DATE_TOKEN = `(?:(?:0?[1-9]|1[0-2])[\\/.-](?:19|20)\\d{2}|${MONTH_PATTERN}\\.?\\s+(?:19|20)\\d{2}|(?:19|20)\\d{2})`;
const CURRENT_TOKEN =
  "(?:Present|Current|Now|Ongoing|Hi[ệe]n\\s*t[ạa]i|Hi[ệe]n\\s*nay|Nay)";

const DATE_RANGE_REGEX = new RegExp(
  `(${DATE_TOKEN})(?:\\s*[-–—]\\s*|\\s+to\\s+|\\s+đến\\s+)(${CURRENT_TOKEN}|${DATE_TOKEN})(?=\\s|$|[).,\\]|])`,
  "i",
);

const CURRENT_CHECK_REGEX = new RegExp(`^${CURRENT_TOKEN}$`, "i");

export interface DateRangeResult {
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  lineWithoutDate: string;
}

export function extractDateRange(line: string): DateRangeResult | null {
  const match = DATE_RANGE_REGEX.exec(line);
  if (!match) return null;

  const fullMatch = match[0];
  const startDate = match[1]?.trim() ?? "";
  const endDate = match[2]?.trim() ?? "";
  if (!startDate || !endDate) return null;

  const isCurrent = CURRENT_CHECK_REGEX.test(endDate);
  const lineWithoutDate = cleanSeparators(line.replace(fullMatch, " "));

  return {
    startDate,
    endDate,
    isCurrent,
    lineWithoutDate,
  };
}
