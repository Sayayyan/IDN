import type { Locale } from "@/lib/locale";
import { scriptLang, segmentScript } from "@/lib/script-text";

/**
 * Renders Japanese/Korean text with its Latin reading, and optionally the
 * meaning in the active locale.
 *
 * Inline example (learning material prose):
 *   안녕하세요 (annyeonghaseyo), 처음 뵙겠습니다 (cheoeum boepgetseumnida).
 *
 * The reading is always shown; the meaning is opt-in because prose already
 * explains it in the sentence, while answer options need it to be usable.
 */
export function ScriptText({
  text,
  locale,
  showMeaning = false,
  className,
}: {
  text: string;
  locale: Locale;
  showMeaning?: boolean;
  className?: string;
}) {
  const segments = segmentScript(text);

  if (!segments.some((segment) => segment.type === "script")) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={className}>
      {segments.map((segment, index) => {
        if (segment.type === "text") {
          return <span key={index}>{segment.value}</span>;
        }

        const lang = scriptLang(segment.value);
        const notes: string[] = [];
        if (segment.roman) notes.push(segment.roman);
        if (showMeaning && !segment.translation && segment.meaning) {
          notes.push(segment.meaning[locale]);
        }

        return (
          <span key={index} className="whitespace-normal">
            <span lang={lang}>{segment.value}</span>
            {notes.length > 0 && (
              <span
                lang={`${lang}-Latn`}
                className="ml-1 text-[0.85em] font-normal italic text-text-subtle"
              >
                ({notes.join(" · ")})
              </span>
            )}
            {segment.suffix}
            {segment.translation && (
              <span className="ml-1 text-[0.85em] font-normal text-text-muted">
                ({segment.translation})
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}
