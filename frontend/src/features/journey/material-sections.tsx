import { KnowledgeCheck } from "./knowledge-check";
import { ScriptText } from "@/components/ui/script-text";
import { tx } from "@/lib/content-id";
import type { Locale } from "@/lib/locale";
import type { LessonSection } from "@/types";

interface MaterialSectionsProps {
  sections: LessonSection[];
  locale: Locale;
  materialId: number;
}

/**
 * Shared renderer for structured reading sections.
 *
 * The same material is reachable through the Bahan Belajar reader and the
 * legacy lesson URL, so both pages must render the prose, culture notes, tips,
 * takeaways, examples, and knowledge checks identically.
 */
export function MaterialSections({ sections, locale, materialId }: MaterialSectionsProps) {
  const isId = locale === "id";

  return (
    <div className="space-y-8">
      {sections.map((section, i) => {
        if (section.type === "knowledge_check") {
          const options = Array.isArray(section.metadata?.options)
            ? section.metadata.options
                .filter(
                  (option): option is { id: string; text: string } =>
                    typeof option === "object" &&
                    option !== null &&
                    typeof option.id === "string" &&
                    typeof option.text === "string"
                )
                .map(({ id, text }) => ({ id, text }))
            : [];

          if (options.length < 2 || !section.content) return null;

          return (
            <KnowledgeCheck
              key={section.id}
              materialId={materialId}
              sectionId={section.id}
              question={section.content}
              options={options}
              locale={locale}
            />
          );
        }

        if (
          section.type === "culture_note" ||
          section.type === "tip" ||
          section.type === "warning" ||
          section.type === "key_takeaway"
        ) {
          const tone =
            section.type === "warning"
              ? "border-coral/40 bg-coral/5"
              : section.type === "culture_note"
                ? "border-sky/40 bg-sky/5"
                : section.type === "key_takeaway"
                  ? "border-primary/40 bg-primary/5"
                  : "border-gold/40 bg-gold/5";

          return (
            <aside key={section.id} className={`rounded-lg border p-5 ${tone}`}>
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-text-subtle">
                {section.type === "culture_note"
                  ? isId
                    ? "Catatan Budaya"
                    : "Culture Note"
                  : section.type === "tip"
                    ? isId
                      ? "Tips"
                      : "Tip"
                    : section.type === "warning"
                      ? isId
                        ? "Perhatian"
                        : "Watch out"
                      : isId
                        ? "Poin Utama"
                        : "Key Takeaway"}
              </p>
              {section.title && (
                <h2 className="mb-1 font-heading text-base font-semibold text-fg">
                  <ScriptText text={tx(section.title, locale)} locale={locale} />
                </h2>
              )}
              <p className="text-[15px] leading-relaxed text-fg-muted">
                <ScriptText text={tx(section.content ?? "", locale)} locale={locale} />
              </p>
            </aside>
          );
        }

        return (
          <section key={section.id} aria-label={section.title ?? undefined}>
            {section.title && (
              <h2 className="mb-3 font-heading text-lg font-semibold text-fg">
                <span className="mr-2 text-text-subtle">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <ScriptText text={tx(section.title, locale)} locale={locale} />
              </h2>
            )}
            {section.content && (
              <p className="text-[15px] leading-relaxed text-fg-muted whitespace-pre-line">
                <ScriptText text={tx(section.content, locale)} locale={locale} />
              </p>
            )}
          </section>
        );
      })}
    </div>
  );
}
