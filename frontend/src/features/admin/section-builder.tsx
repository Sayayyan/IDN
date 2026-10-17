"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { adminApi } from "@/services/admin";
import type { AdminLesson, LessonSection } from "@/types";

const SECTION_TYPE_OPTIONS = [
  { value: "text", labelId: "Teks", labelEn: "Text" },
  { value: "culture_note", labelId: "Catatan Budaya", labelEn: "Culture Note" },
  { value: "example", labelId: "Contoh", labelEn: "Example" },
  { value: "tip", labelId: "Tips", labelEn: "Tip" },
  { value: "warning", labelId: "Perhatian", labelEn: "Warning" },
  { value: "key_takeaway", labelId: "Poin Utama", labelEn: "Key Takeaway" },
];

type Draft = {
  key: number;
  type: string;
  title: string;
  content: string;
};

/**
 * Bahan Belajar builder: add, reorder (move up/down), and remove structured
 * reading sections. Saved with replace-all semantics via PUT /admin/lessons/{id}/sections.
 */
export function SectionBuilder({ lesson, isId }: { lesson: AdminLesson; isId: boolean }) {
  const router = useRouter();
  const [drafts, setDrafts] = useState<Draft[]>(
    (lesson.sections ?? []).map((s: LessonSection, i: number) => ({
      key: i,
      type: s.type,
      title: s.title ?? "",
      content: s.content ?? "",
    }))
  );
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const nextKey = drafts.length + 1;

  const update = (key: number, patch: Partial<Draft>) =>
    setDrafts((prev) => prev.map((d) => (d.key === key ? { ...d, ...patch } : d)));

  const move = (index: number, dir: -1 | 1) =>
    setDrafts((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });

  async function handleSave() {
    setLoading(true);
    setError("");
    setSaved(false);
    try {
      await adminApi.syncSections(
        lesson.id,
        drafts.map((d) => ({ type: d.type, title: d.title || null, content: d.content || null }))
      );
      setSaved(true);
      router.refresh();
    } catch {
      setError(isId ? "Gagal menyimpan bagian materi." : "Failed to save sections.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-lg border border-border bg-surface p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-heading text-base font-semibold text-fg">
          {isId ? "Bagian Bahan Belajar" : "Material Sections"}
        </h2>
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            setDrafts((prev) => [...prev, { key: prev.length + nextKey, type: "text", title: "", content: "" }])
          }
        >
          {isId ? "+ Tambah Bagian" : "+ Add Section"}
        </Button>
      </div>

      {drafts.length === 0 ? (
        <p className="rounded-md border border-dashed border-border p-4 text-center text-sm text-text-muted">
          {isId
            ? "Belum ada bagian. Tambahkan bagian pertama untuk materi ini."
            : "No sections yet. Add the first section for this material."}
        </p>
      ) : (
        <ul className="space-y-3">
          {drafts.map((draft, i) => (
            <li key={draft.key} className="rounded-md border border-border p-3">
              <div className="mb-2 flex items-center gap-2">
                <span className="text-xs font-medium text-text-subtle">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <Select
                  name={`type-${draft.key}`}
                  value={draft.type}
                  onChange={(e) => update(draft.key, { type: e.target.value })}
                  options={SECTION_TYPE_OPTIONS.map((t) => ({
                    value: t.value,
                    label: isId ? t.labelId : t.labelEn,
                  }))}
                />
                <div className="ml-auto flex gap-1">
                  <button
                    type="button"
                    onClick={() => move(i, -1)}
                    disabled={i === 0}
                    aria-label={isId ? "Naikkan" : "Move up"}
                    className="rounded border border-border px-2 py-1 text-xs text-text-muted hover:text-fg disabled:opacity-40"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => move(i, 1)}
                    disabled={i === drafts.length - 1}
                    aria-label={isId ? "Turunkan" : "Move down"}
                    className="rounded border border-border px-2 py-1 text-xs text-text-muted hover:text-fg disabled:opacity-40"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrafts((prev) => prev.filter((d) => d.key !== draft.key))}
                    aria-label={isId ? "Hapus bagian" : "Remove section"}
                    className="rounded border border-border px-2 py-1 text-xs text-danger hover:bg-danger/5"
                  >
                    ✕
                  </button>
                </div>
              </div>
              <Input
                label={isId ? "Judul bagian (opsional)" : "Section title (optional)"}
                name={`title-${draft.key}`}
                value={draft.title}
                onChange={(e) => update(draft.key, { title: e.target.value })}
              />
              <div className="mt-2">
                <Textarea
                  label={isId ? "Isi" : "Content"}
                  name={`content-${draft.key}`}
                  value={draft.content}
                  onChange={(e) => update(draft.key, { content: e.target.value })}
                />
              </div>
            </li>
          ))}
        </ul>
      )}

      {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
      {saved && <p role="status" className="mt-3 text-sm text-success">{isId ? "Bagian tersimpan." : "Sections saved."}</p>}

      <div className="mt-4 flex justify-end">
        <Button onClick={handleSave} isLoading={loading}>
          {isId ? "Simpan Bagian" : "Save Sections"}
        </Button>
      </div>
    </div>
  );
}
