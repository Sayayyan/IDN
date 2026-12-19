import { SCRIPT_MEANING, SCRIPT_ROMAN, type ScriptMeaning } from "./script-glossary";

/**
 * Japanese/Korean script detection and romanisation.
 *
 * The catalog mixes three kinds of text:
 *  - script with the romanisation already in parentheses, e.g. `안녕하세요 (annyeonghaseyo)`
 *  - bare script, e.g. `안녕하세요`
 *  - script followed by a translation in parentheses, e.g. `저기요 (excuse me)`
 *
 * `segmentScript` keeps all three readable: it always emits a romanisation when
 * one is known, and only treats a parenthetical as the romanisation when it
 * actually matches the known reading. Otherwise the parenthetical is kept as a
 * translation so nothing authored is lost.
 */

const SCRIPT_RANGE =
  "\\u3040-\\u30FF\\u3400-\\u4DBF\\u4E00-\\u9FFF\\uAC00-\\uD7AF\\u1100-\\u11FF";
const SCRIPT_RUN = `[${SCRIPT_RANGE}]+(?:[ \\t]+[${SCRIPT_RANGE}]+)*`;
const HANGUL = /[\uAC00-\uD7AF\u1100-\u11FF]/;
const HAS_SCRIPT = new RegExp(`[${SCRIPT_RANGE}]`);

/**
 * Built per call instead of shared: `lastIndex` on a global regex is mutable
 * state, and React may interleave renders while a component is suspended.
 */
function scriptTokenRegex(): RegExp {
  return new RegExp(`(${SCRIPT_RUN})([.!?。！？]*)(?:[ \\t]*\\(([^()]*)\\))?`, "gu");
}

export type ScriptSegment =
  | { type: "text"; value: string }
  | {
      type: "script";
      value: string;
      /** Punctuation that belongs to the script run, e.g. the `?` in `같이 할까요?`. */
      suffix: string;
      roman: string | null;
      /** A parenthetical that is a translation, not a reading. */
      translation: string | null;
      meaning: ScriptMeaning | null;
    };

/** True when the text contains at least one Japanese or Korean character. */
export function hasScript(text: string | null | undefined): boolean {
  return typeof text === "string" && HAS_SCRIPT.test(text);
}

/** True when the script is Korean (Hangul), false for Japanese kana/kanji. */
export function scriptLang(text: string): "ko" | "ja" {
  return HANGUL.test(text) ? "ko" : "ja";
}

/** Strip case, diacritics and punctuation so `Ohayō gozaimasu` matches `ohayo gozaimasu`. */
function normalizeLatin(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function looksLikeReading(parenthetical: string, roman: string): boolean {
  return normalizeLatin(parenthetical) === normalizeLatin(roman);
}

/** Split text into plain runs and script runs with their reading/meaning. */
export function segmentScript(text: string): ScriptSegment[] {
  if (!hasScript(text)) return [{ type: "text", value: text }];

  const segments: ScriptSegment[] = [];
  let lastIndex = 0;
  const token = scriptTokenRegex();

  for (let match = token.exec(text); match; match = token.exec(text)) {
    if (match.index > lastIndex) {
      segments.push({ type: "text", value: text.slice(lastIndex, match.index) });
    }

    const value = match[1];
    const suffix = match[2] ?? "";
    const parenthetical = match[3]?.trim() || null;
    const knownRoman = SCRIPT_ROMAN[value] ?? null;

    const parentheticalIsReading =
      parenthetical !== null && knownRoman !== null && looksLikeReading(parenthetical, knownRoman);

    segments.push({
      type: "script",
      value,
      suffix,
      roman: parentheticalIsReading ? parenthetical : knownRoman,
      translation: parenthetical !== null && !parentheticalIsReading ? parenthetical : null,
      meaning: SCRIPT_MEANING[value] ?? null,
    });

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    segments.push({ type: "text", value: text.slice(lastIndex) });
  }

  return segments;
}

/**
 * Parse an expression such as `おはようございます (Ohayō gozaimasu)` into the
 * script and its reading, so callers can render the pair on separate lines
 * instead of duplicating the romanisation inside the expression text.
 */
export function splitExpression(text: string): {
  block: boolean;
  script: string;
  roman: string | null;
} {
  const segments = segmentScript(text);
  const scriptSegments = segments.filter(
    (segment): segment is Extract<ScriptSegment, { type: "script" }> => segment.type === "script"
  );

  if (scriptSegments.length === 1) {
    const plain = segments
      .filter((segment): segment is Extract<ScriptSegment, { type: "text" }> => segment.type === "text")
      .map((segment) => segment.value)
      .join("");
    const trailing = plain.trim();
    const onlyPunctuation = trailing === "" || /^[.!?。！？]$/.test(trailing);

    if (onlyPunctuation) {
      return {
        block: true,
        script: scriptSegments[0].value + scriptSegments[0].suffix + trailing,
        roman: scriptSegments[0].roman,
      };
    }
  }

  return { block: false, script: text, roman: null };
}
