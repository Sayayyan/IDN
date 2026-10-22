"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { tx } from "@/lib/content-id";
import type { JourneyMaterialsIndex, MaterialTopic } from "@/types";

type Material = JourneyMaterialsIndex["materials"][number];
type TopicKey = "all" | MaterialTopic;

const TOPIC_LABELS: Record<MaterialTopic, { id: string; en: string }> = {
  basics: { id: "Dasar", en: "Basics" },
  school: { id: "Sekolah", en: "School" },
  home: { id: "Rumah", en: "Home" },
  community: { id: "Masyarakat umum", en: "Community" },
  climate: { id: "Iklim & cuaca", en: "Climate & weather" },
  unique: { id: "Hal unik", en: "Unique highlights" },
};

/** Filter chips shown only when the journey actually has more than one topic. */
export function MaterialList({ journeySlug, materials, locale }: {
  journeySlug: string;
  materials: Material[];
  locale: "id" | "en";
}) {
  const isId = locale === "id";
  const [active, setActive] = useState<TopicKey>("all");
  const groupId = useId();

  const topics: TopicKey[] = ["all"];
  for (const material of materials) {
    const topic = material.topic;
    if (topic && !topics.includes(topic)) topics.push(topic);
  }

  const visible = active === "all" ? materials : materials.filter((material) => material.topic === active);
  const topicLabel = (topic: TopicKey) =>
    topic === "all" ? (isId ? "Semua" : "All") : TOPIC_LABELS[topic][locale];

  const statusBadge = (status: string) =>
    status === "completed" ? (
      <Badge variant="success">{isId ? "Selesai" : "Done"}</Badge>
    ) : status === "in_progress" ? (
      <Badge variant="primary">{isId ? "Lanjutkan" : "Continue"}</Badge>
    ) : null;

  return (
    <div className="flex flex-col gap-4">
      {topics.length > 2 && (
        <div className="flex flex-wrap items-center gap-2" role="group" aria-labelledby={groupId}>
          <span id={groupId} className="mr-1 text-xs font-medium uppercase tracking-wide text-text-subtle">
            {isId ? "Pilih topik" : "Choose a topic"}
          </span>
          {topics.map((topic) => {
            const selected = active === topic;
            return (
              <button
                key={topic}
                type="button"
                aria-pressed={selected}
                onClick={() => setActive(topic)}
                className={`inline-flex min-h-9 items-center rounded-full border px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
                  selected
                    ? "border-primary bg-primary text-white"
                    : "border-border bg-surface text-text-muted hover:border-border-strong hover:text-fg"
                }`}
              >
                {topicLabel(topic)}
              </button>
            );
          })}
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        {isId ? `${visible.length} bahan belajar ditampilkan.` : `${visible.length} learning materials shown.`}
      </p>

      <ol className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
        {visible.map((material, index) => {
          const position = materials.indexOf(material);
          return (
            <li key={material.id} className={index > 0 ? "border-t border-border" : undefined}>
              <Link
                href={`/journeys/${journeySlug}/materials/${material.slug ?? material.id}`}
                className="flex items-center gap-4 p-4 transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
              >
                <span
                  aria-hidden="true"
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-medium ${
                    material.status === "completed"
                      ? "border-success bg-success/10 text-success"
                      : "border-primary bg-primary/10 text-primary"
                  }`}
                >
                  {material.status === "completed" ? "✓" : String(position + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-fg">{tx(material.title, locale)}</p>
                  {material.summary && (
                    <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-text-subtle">
                      {tx(material.summary, locale)}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-text-subtle">
                    {material.estimatedMinutes} {isId ? "menit baca" : "min read"}
                    {material.topic && <> · {topicLabel(material.topic)}</>}
                    {!material.isRequired && (isId ? " · Opsional" : " · Optional")}
                  </p>
                </div>
                {statusBadge(material.status)}
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
