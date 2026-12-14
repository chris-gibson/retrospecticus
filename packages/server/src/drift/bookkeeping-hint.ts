/**
 * A guess, from one scrubbed drift sample, at whether an unknown record type
 * is bookkeeping: no field named like conversation text and no string long
 * enough to be prose, so ignoring it would lose nothing searchable. It only
 * informs the admin's choice; it never ignores anything by itself.
 */

/** Keys that carry conversation in the formats we read, or plausibly would in a new record. */
const TEXT_KEYS = new Set([
  "arguments",
  "body",
  "command",
  "content",
  "description",
  "input",
  "message",
  "output",
  "prompt",
  "query",
  "result",
  "stderr",
  "stdout",
  "summary",
  "text",
  "thinking",
  "title",
]);

/** Longer than any ID, hash, path or name the formats use, short of most prose. */
export const BOOKKEEPING_MAX_STRING = 120;

const SCRUBBED_STRING = /^<str:(\d+)>$/;

function stringLength(value: string): number {
  const scrubbed = SCRUBBED_STRING.exec(value);
  return scrubbed ? Number(scrubbed[1]) : value.length;
}

function looksLikeText(value: unknown): boolean {
  if (typeof value === "string") return stringLength(value) > BOOKKEEPING_MAX_STRING;
  if (Array.isArray(value)) return value.some(looksLikeText);
  if (value !== null && typeof value === "object") {
    for (const [key, inner] of Object.entries(value)) {
      if (TEXT_KEYS.has(key.toLowerCase())) return true;
      if (looksLikeText(inner)) return true;
    }
  }
  return false;
}

/** Whether the sample looks like bookkeeping; false when there is no sample to judge. */
export function looksLikeBookkeeping(sample: string | null): boolean {
  if (sample === null) return false;
  let json: unknown;
  try {
    json = JSON.parse(sample);
  } catch {
    return false;
  }
  return json !== null && typeof json === "object" && !looksLikeText(json);
}
