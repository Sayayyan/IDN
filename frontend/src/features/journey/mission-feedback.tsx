import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { ScriptText } from "@/components/ui/script-text";
import { tx } from "@/lib/content-id";
import type { Locale } from "@/lib/locale";
import type { MissionDecision, ScenarioChoice, ScenarioFeedback } from "@/types";

export function missionFeedbackLabel(category: ScenarioFeedback, isId: boolean) {
  const labels = isId
    ? { great: "Sangat sesuai", good: "Cukup sesuai", could_be_better: "Bisa lebih tepat" }
    : { great: "Great fit", good: "Good fit", could_be_better: "Could be better" };
  return labels[category] ?? labels.could_be_better;
}

export function MissionFeedback({ choice, relatedMaterial, locale }: {
  choice: MissionDecision["choice"];
  relatedMaterial?: ScenarioChoice["relatedMaterial"];
  locale: Locale;
}) {
  const isId = locale === "id";
  return (
    <div className="space-y-3">
      <Badge variant={choice.feedbackCategory === "great" ? "success" : choice.feedbackCategory === "good" ? "primary" : "warning"}>
        {missionFeedbackLabel(choice.feedbackCategory, isId)}
      </Badge>
      <h3 className="font-heading text-lg font-semibold text-fg">
        <ScriptText text={tx(choice.feedbackTitle, locale)} locale={locale} />
      </h3>
      <p className="whitespace-pre-line text-sm leading-relaxed text-text-muted">
        <ScriptText text={tx(choice.feedbackBody, locale)} locale={locale} />
      </p>
      {relatedMaterial && (
        <div className="border-t border-border pt-3">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-text-muted">{isId ? "Pembelajaran terkait" : "Related learning"}</p>
          <Link href={relatedMaterial.url} className="inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-medium text-primary underline-offset-4 hover:underline">
            {tx(relatedMaterial.title, locale)}
          </Link>
        </div>
      )}
    </div>
  );
}
