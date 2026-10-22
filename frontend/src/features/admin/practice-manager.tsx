"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Dialog } from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { adminApi } from "@/services/admin";
import { ApiError } from "@/services/api";
import { cn } from "@/lib/utils";
import {
  BuilderBoard,
  builderLabels,
  practicePromptText,
  practiceTypeLabels,
  useWordBuilder,
} from "@/features/journey/practice-core";
import type { AdminLesson, AdminLessonPractice, PracticeType } from "@/types";

interface PracticeManagerProps {
  lesson: AdminLesson;
  isId: boolean;
}

type OptionRow = { expressionId: string; isCorrect: boolean };

type FormState = {
  type: PracticeType;
  expressionId: string;
  situation: string;
  prompt: string;
  sourceText: string;
  expectedAnswer: string;
  tokens: string;
  options: OptionRow[];
  feedbackCorrect: string;
  feedbackRetry: string;
  cultureNote: string;
  sortOrder: string;
  isRequired: boolean;
  isPublished: boolean;
};

const emptyOptionRows = (): OptionRow[] => [
  { expressionId: "", isCorrect: false },
  { expressionId: "", isCorrect: false },
];

const emptyForm: FormState = {
  type: "translation",
  expressionId: "",
  situation: "",
  prompt: "",
  sourceText: "",
  expectedAnswer: "",
  tokens: "",
  options: emptyOptionRows(),
  feedbackCorrect: "",
  feedbackRetry: "",
  cultureNote: "",
  sortOrder: "1",
  isRequired: true,
  isPublished: true,
};

/** Types that ask a contextual question; they answer with options. */
const isChoiceType = (type: PracticeType): boolean => type !== "translation";

/**
 * Admin editor for the Latihan (Practice) exercises of one material.
 *
 * Exercises are authored here and graded by the backend; the preview renders
 * the same word-arranging core the learner uses so content mistakes (for
 * example an answer that cannot be arranged) are visible before publishing.
 */
export function PracticeManager({ lesson, isId }: PracticeManagerProps) {
  const router = useRouter();
  const typeLabels = practiceTypeLabels(isId);
  const practices = lesson.practices ?? [];

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<AdminLessonPractice | null>(null);
  const [preview, setPreview] = useState<AdminLessonPractice | null>(null);
  const [deleting, setDeleting] = useState<AdminLessonPractice | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formError, setFormError] = useState("");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [listError, setListError] = useState("");

  const typeOptions = (["translation", "situation_response", "formality"] as PracticeType[]).map((value) => ({
    value,
    label: typeLabels[value],
  }));

  const expressionOptions = [
    { value: "", label: isId ? "— tanpa ekspresi —" : "— no expression —" },
    ...(lesson.expressions ?? []).map((expression) => ({
      value: String(expression.id),
      label: `${expression.originalText} — ${expression.translation}`,
    })),
  ];

  function openCreate() {
    setEditing(null);
    setForm({ ...emptyForm, sortOrder: String(practices.length + 1) });
    setErrors({});
    setFormError("");
    setOpen(true);
  }

  function openEdit(practice: AdminLessonPractice) {
    setEditing(practice);
    setForm({
      type: practice.type,
      expressionId: practice.expressionId ? String(practice.expressionId) : "",
      situation: practice.situation ?? "",
      prompt: practice.prompt ?? "",
      sourceText: practice.sourceText ?? "",
      expectedAnswer: practice.expectedAnswer,
      tokens: practice.tokens.join(", "),
      options: practice.options?.length
        ? practice.options.map((option) => ({
            expressionId: String(option.expressionId),
            isCorrect: option.isCorrect,
          }))
        : emptyOptionRows(),
      feedbackCorrect: practice.feedbackCorrect ?? "",
      feedbackRetry: practice.feedbackRetry ?? "",
      cultureNote: practice.cultureNote ?? "",
      sortOrder: String(practice.sortOrder),
      isRequired: practice.isRequired,
      isPublished: practice.isPublished,
    });
    setErrors({});
    setFormError("");
    setOpen(true);
  }

  function updateOption(index: number, patch: Partial<OptionRow>) {
    setForm((previous) => ({
      ...previous,
      options: previous.options.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    }));
  }

  /** Exactly one option is correct; marking another clears the previous one. */
  function markCorrect(index: number) {
    setForm((previous) => ({
      ...previous,
      options: previous.options.map((row, i) => ({ ...row, isCorrect: i === index })),
    }));
  }

  function addOption() {
    setForm((previous) => ({
      ...previous,
      options: [...previous.options, { expressionId: "", isCorrect: false }],
    }));
  }

  function removeOption(index: number) {
    setForm((previous) => ({
      ...previous,
      options: previous.options.filter((_, i) => i !== index),
    }));
  }

  function bodyFrom(practice: AdminLessonPractice, sortOrder: number): Record<string, unknown> {
    return {
      lessonId: lesson.id,
      expressionId: practice.expressionId ?? undefined,
      type: practice.type,
      situation: practice.situation ?? undefined,
      prompt: practice.prompt ?? undefined,
      sourceText: practice.sourceText ?? undefined,
      expectedAnswer: practice.expectedAnswer,
      tokens: practice.tokens,
      // Options must travel with every update: the backend replaces the whole
      // set, so omitting them would silently drop the authored choices.
      options: (practice.options ?? []).map((option) => ({
        expressionId: option.expressionId,
        isCorrect: option.isCorrect,
      })),
      feedbackCorrect: practice.feedbackCorrect ?? undefined,
      feedbackRetry: practice.feedbackRetry ?? undefined,
      cultureNote: practice.cultureNote ?? undefined,
      sortOrder,
      isRequired: practice.isRequired,
      isPublished: practice.isPublished,
    };
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setErrors({});
    setFormError("");
    setLoading(true);

    const tokens = form.tokens
      .split(",")
      .map((token) => token.trim())
      .filter(Boolean);

    const choice = isChoiceType(form.type);
    const optionRows = form.options
      .filter((row) => row.expressionId !== "")
      .map((row) => ({ expressionId: Number(row.expressionId), isCorrect: row.isCorrect }));

    const body = {
      lessonId: lesson.id,
      expressionId: form.expressionId ? Number(form.expressionId) : undefined,
      type: form.type,
      situation: form.situation || undefined,
      prompt: form.prompt || undefined,
      sourceText: form.sourceText || undefined,
      // A choice derives its expected answer from the correct option.
      expectedAnswer: choice ? undefined : form.expectedAnswer,
      tokens: choice ? [] : tokens,
      options: choice ? optionRows : [],
      feedbackCorrect: form.feedbackCorrect || undefined,
      feedbackRetry: form.feedbackRetry || undefined,
      cultureNote: form.cultureNote || undefined,
      sortOrder: Number(form.sortOrder) || 0,
      isRequired: form.isRequired,
      isPublished: form.isPublished,
    };

    try {
      if (editing) {
        await adminApi.updatePractice(lesson.id, editing.id, body);
      } else {
        await adminApi.createPractice(lesson.id, body);
      }
      router.refresh();
      setOpen(false);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrors({
          type: error.errors?.type?.[0],
          expectedAnswer: error.errors?.expectedAnswer?.[0],
          tokens: error.errors?.tokens?.[0],
          options: error.errors?.options?.[0],
          sortOrder: error.errors?.sortOrder?.[0],
        });
        setFormError(error.message);
      } else {
        setFormError(isId ? "Gagal menyimpan latihan." : "Failed to save the exercise.");
      }
    } finally {
      setLoading(false);
    }
  }

  /** Reorder by rewriting sequential sort orders, so duplicates cannot stick. */
  async function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= practices.length) return;

    const reordered = [...practices];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];

    setBusy(true);
    setListError("");

    try {
      for (const [position, practice] of reordered.entries()) {
        const sortOrder = position + 1;
        if (practice.sortOrder === sortOrder) continue;
        await adminApi.updatePractice(lesson.id, practice.id, bodyFrom(practice, sortOrder));
      }
      router.refresh();
    } catch (error) {
      setListError(error instanceof ApiError ? error.message : "Failed to reorder.");
    } finally {
      setBusy(false);
    }
  }

  async function togglePublished(practice: AdminLessonPractice) {
    setBusy(true);
    setListError("");

    try {
      await adminApi.updatePractice(lesson.id, practice.id, {
        ...bodyFrom(practice, practice.sortOrder),
        isPublished: !practice.isPublished,
      });
      router.refresh();
    } catch (error) {
      setListError(error instanceof ApiError ? error.message : "Failed to update.");
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;

    try {
      setBusy(true);
      await adminApi.deletePractice(lesson.id, deleting.id);
      router.refresh();
    } catch (error) {
      setListError(error instanceof ApiError ? error.message : "Failed to delete.");
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-semibold text-fg">{isId ? "Latihan" : "Practice"}</h2>
          <p className="text-sm text-text-muted">
            {isId
              ? "Latihan penyusun kata yang dinilai server. Jawaban tidak dikirim ke pelajar sebelum memeriksa."
              : "Server-graded word builder exercises. The answer is never sent to the learner before checking."}
          </p>
        </div>
        <Button size="sm" onClick={openCreate}>
          {isId ? "Tambah latihan" : "Add exercise"}
        </Button>
      </div>

      {practices.length === 0 ? (
        <p className="rounded-md border border-border bg-surface px-4 py-6 text-sm text-text-muted">
          {isId
            ? "Belum ada latihan pada pelajaran ini. Pelajar akan melihat tahap Latihan kosong."
            : "No exercises in this lesson yet. Learners will see an empty Practice stage."}
        </p>
      ) : (
        <ul aria-label={isId ? "Daftar latihan" : "Practice exercises"} className="space-y-2">
          {practices.map((practice, index) => (
            <li
              key={practice.id}
              className="flex flex-wrap items-start justify-between gap-4 rounded-md border border-border bg-surface px-4 py-3"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="primary">{typeLabels[practice.type]}</Badge>
                  <Badge variant={practice.isPublished ? "success" : "default"}>
                    {practice.isPublished ? (isId ? "Terbit" : "Published") : isId ? "Draf" : "Draft"}
                  </Badge>
                  <Badge variant={practice.isRequired ? "outline" : "default"}>
                    {practice.isRequired ? (isId ? "Wajib" : "Required") : isId ? "Tambahan" : "Optional"}
                  </Badge>
                  {!practice.isPlayable && (
                    <Badge variant="warning">{isId ? "Belum bisa dijawab" : "Not playable"}</Badge>
                  )}
                </div>

                <p className="mt-2 font-medium text-fg">{practice.expectedAnswer}</p>
                {practice.situation && <p className="text-sm text-text-muted">{practice.situation}</p>}
                {!practice.isPlayable && (
                  <p className="mt-1 text-xs text-warning">
                    {isId
                      ? "Latihan ini dilewati di halaman pelajar: susun kata perlu minimal dua kata, pilihan perlu minimal dua ekspresi dengan tepat satu jawaban benar."
                      : "The learner player skips this exercise: a word builder needs at least two tokens, a choice needs at least two expressions with exactly one correct answer."}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label={isId ? `Naikkan "${practice.expectedAnswer}"` : `Move "${practice.expectedAnswer}" up`}
                  disabled={busy || index === 0}
                  onClick={() => move(index, -1)}
                >
                  {isId ? "Naik" : "Up"}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label={isId ? `Turunkan "${practice.expectedAnswer}"` : `Move "${practice.expectedAnswer}" down`}
                  disabled={busy || index === practices.length - 1}
                  onClick={() => move(index, 1)}
                >
                  {isId ? "Turun" : "Down"}
                </Button>
                <Button size="sm" variant="outline" onClick={() => setPreview(practice)}>
                  {isId ? "Pratinjau" : "Preview"}
                </Button>
                <Button size="sm" variant="ghost" disabled={busy} onClick={() => togglePublished(practice)}>
                  {practice.isPublished ? (isId ? "Jadikan draf" : "Unpublish") : isId ? "Terbitkan" : "Publish"}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => openEdit(practice)}>
                  {isId ? "Sunting" : "Edit"}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-danger hover:text-danger"
                  onClick={() => setDeleting(practice)}
                >
                  {isId ? "Hapus" : "Delete"}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {listError && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {listError}
        </p>
      )}

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={
          editing
            ? isId
              ? "Sunting latihan"
              : "Edit exercise"
            : isId
              ? "Latihan baru"
              : "New exercise"
        }
        className="max-h-[85vh] max-w-2xl overflow-y-auto"
      >
        <form onSubmit={submit} className="mt-4 space-y-4">
          <Select
            label={isId ? "Jenis latihan" : "Exercise type"}
            name="type"
            value={form.type}
            onChange={(event) => {
              const type = event.target.value as PracticeType;

              setForm((previous) => ({
                ...previous,
                type,
                options:
                  isChoiceType(type) && previous.options.length < 2
                    ? emptyOptionRows()
                    : previous.options,
              }));
            }}
            error={errors.type}
            options={typeOptions}
          />
          <p className="-mt-2 text-xs text-text-subtle">
            {isChoiceType(form.type)
              ? isId
                ? "Pertanyaan kontekstual: pelajar memilih satu ekspresi. Cocok untuk ungkapan pendek seperti “Apa kabar?”."
                : "Contextual question: the learner picks one expression. Best for short expressions such as “Apa kabar?”."
              : isId
                ? "Susun kata: pelajar menyusun urutan. Cocok saat urutan kata memang perlu dilatih."
                : "Word builder: the learner arranges the order. Best when word order is worth practising."}
          </p>

          <Select
            label={isId ? "Ekspresi terkait (opsional)" : "Related expression (optional)"}
            name="expressionId"
            value={form.expressionId}
            onChange={(event) => setForm({ ...form, expressionId: event.target.value })}
            options={expressionOptions}
          />

          <Textarea
            label={isId ? "Situasi (opsional)" : "Situation (optional)"}
            name="situation"
            value={form.situation}
            onChange={(event) => setForm({ ...form, situation: event.target.value })}
          />

          <Textarea
            label={isId ? "Instruksi (opsional)" : "Instruction (optional)"}
            name="prompt"
            value={form.prompt}
            onChange={(event) => setForm({ ...form, prompt: event.target.value })}
          />
          <p className="-mt-2 text-xs text-text-subtle">
            {isId
              ? "Kosongkan untuk memakai instruksi standar sesuai jenis latihan."
              : "Leave empty to use the standard instruction for the selected type."}
          </p>

          {form.type === "formality" && (
            <Input
              label={isId ? "Teks yang perlu diperbaiki" : "Text to improve"}
              name="sourceText"
              value={form.sourceText}
              onChange={(event) => setForm({ ...form, sourceText: event.target.value })}
            />
          )}

          {isChoiceType(form.type) ? (
            <div className="space-y-2 rounded-lg border border-border p-3">
              <p className="text-sm font-medium text-fg">{isId ? "Pilihan jawaban" : "Answer options"}</p>
              <p className="text-xs text-text-subtle">
                {isId
                  ? "Minimal dua ekspresi dari bahan ini, tandai tepat satu sebagai jawaban benar. Teks pilihan diambil dari ekspresi, jadi tidak ditulis dua kali."
                  : "At least two expressions from this material, with exactly one marked correct. The option text comes from the expression, so it is never written twice."}
              </p>

              {form.options.map((row, index) => (
                <div key={index} className="flex items-end gap-2">
                  <div className="min-w-0 flex-1">
                    <Select
                      label={`${isId ? "Pilihan" : "Option"} ${index + 1}`}
                      name={`option-${index}`}
                      value={row.expressionId}
                      onChange={(event) => updateOption(index, { expressionId: event.target.value })}
                      options={expressionOptions}
                    />
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant={row.isCorrect ? "primary" : "outline"}
                    aria-pressed={row.isCorrect}
                    onClick={() => markCorrect(index)}
                  >
                    {row.isCorrect ? (isId ? "Jawaban benar" : "Correct") : isId ? "Jadikan benar" : "Mark correct"}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="text-danger hover:text-danger"
                    disabled={form.options.length <= 2}
                    aria-label={isId ? `Hapus pilihan ${index + 1}` : `Remove option ${index + 1}`}
                    onClick={() => removeOption(index)}
                  >
                    ×
                  </Button>
                </div>
              ))}

              <Button type="button" size="sm" variant="outline" onClick={addOption}>
                {isId ? "Tambah pilihan" : "Add option"}
              </Button>

              {errors.options && (
                <p role="alert" className="text-xs text-danger">
                  {errors.options}
                </p>
              )}
            </div>
          ) : (
            <>
              <Input
                label={isId ? "Jawaban yang benar" : "Correct answer"}
                name="expectedAnswer"
                value={form.expectedAnswer}
                onChange={(event) => setForm({ ...form, expectedAnswer: event.target.value })}
                error={errors.expectedAnswer}
                required
              />

              <Input
                label={
                  isId
                    ? "Kata tersedia (opsional, pisahkan dengan koma)"
                    : "Available words (optional, comma separated)"
                }
                name="tokens"
                value={form.tokens}
                onChange={(event) => setForm({ ...form, tokens: event.target.value })}
                error={errors.tokens}
              />
              <p className="-mt-2 text-xs text-text-subtle">
                {isId
                  ? "Isi hanya bila urutan kata perlu ditentukan sendiri; kosongkan agar kata diambil otomatis dari jawaban benar."
                  : "Fill this only when the word order must be set by hand; leave empty to take the words from the correct answer."}
              </p>
            </>
          )}

          <Textarea
            label={isId ? "Umpan balik saat tepat" : "Feedback when correct"}
            name="feedbackCorrect"
            value={form.feedbackCorrect}
            onChange={(event) => setForm({ ...form, feedbackCorrect: event.target.value })}
          />

          <Textarea
            label={isId ? "Umpan balik saat belum tepat" : "Feedback when incorrect"}
            name="feedbackRetry"
            value={form.feedbackRetry}
            onChange={(event) => setForm({ ...form, feedbackRetry: event.target.value })}
          />

          <Textarea
            label={isId ? "Catatan budaya (opsional)" : "Culture note (optional)"}
            name="cultureNote"
            value={form.cultureNote}
            onChange={(event) => setForm({ ...form, cultureNote: event.target.value })}
          />
          <p className="-mt-2 text-xs text-text-subtle">
            {isId
              ? "Kosongkan untuk memakai wawasan budaya pelajaran ini."
              : "Leave empty to reuse this lesson's first culture insight."}
          </p>

          <Input
            label={isId ? "Urutan" : "Sort order"}
            name="sortOrder"
            type="number"
            value={form.sortOrder}
            onChange={(event) => setForm({ ...form, sortOrder: event.target.value })}
            error={errors.sortOrder}
          />

          <div className="flex flex-wrap gap-4 text-sm text-fg">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isRequired}
                onChange={(event) => setForm({ ...form, isRequired: event.target.checked })}
              />
              {isId ? "Wajib (menghalangi Culture Mission)" : "Required (blocks Culture Mission)"}
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(event) => setForm({ ...form, isPublished: event.target.checked })}
              />
              {isId ? "Dipublikasikan" : "Published"}
            </label>
          </div>

          {formError && (
            <p role="alert" className="text-sm text-danger">
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={loading}>
              {isId ? "Batal" : "Cancel"}
            </Button>
            <Button type="submit" isLoading={loading}>
              {editing ? (isId ? "Simpan" : "Save") : isId ? "Buat" : "Create"}
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={Boolean(preview)}
        onClose={() => setPreview(null)}
        title={isId ? "Pratinjau latihan" : "Exercise preview"}
        className="max-h-[85vh] max-w-2xl overflow-y-auto"
      >
        {preview && <PracticePreview practice={preview} isId={isId} meaning={preview.expression?.translation ?? null} />}
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleting)}
        title={isId ? "Hapus latihan" : "Delete exercise"}
        description={
          isId
            ? `Hapus latihan "${deleting?.expectedAnswer}"? Progres pelajar untuk latihan ini juga akan hilang.`
            : `Delete the "${deleting?.expectedAnswer}" exercise? Learner progress for it is removed as well.`
        }
        confirmLabel={isId ? "Hapus" : "Delete"}
        cancelLabel={isId ? "Batal" : "Cancel"}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}

/** Renders the exercise with the learner's own word-arranging core. */
function PracticePreview({
  practice,
  isId,
  meaning,
}: {
  practice: AdminLessonPractice;
  isId: boolean;
  meaning: string | null;
}) {
  const builder = useWordBuilder(practice.tokens);
  const labels = builderLabels(isId);
  const typeLabels = practiceTypeLabels(isId);
  const choice = (practice.options ?? []).some((option) => option.isCorrect)
    && (practice.options ?? []).length >= 2;

  return (
    <div className="mt-4 flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="primary">{typeLabels[practice.type]}</Badge>
        <Badge variant={practice.isPublished ? "success" : "default"}>
          {practice.isPublished ? (isId ? "Terbit" : "Published") : isId ? "Draf" : "Draft"}
        </Badge>
      </div>

      {practice.situation && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
            {isId ? "Situasi" : "Situation"}
          </p>
          <p className="mt-1 text-sm text-fg">{practice.situation}</p>
        </div>
      )}

      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">{isId ? "Tugas" : "Task"}</p>
        <p className="mt-1 font-heading text-base font-semibold text-fg">
          {practice.prompt ?? practicePromptText(isId, practice.type, meaning, choice ? "choose" : "build")}
        </p>
        {practice.sourceText && (
          <p className="mt-2 rounded-md border border-border bg-surface-alt px-3 py-2 text-sm text-fg">
            {practice.sourceText}
          </p>
        )}
      </div>

      {choice ? (
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
            {isId ? "Pilihan jawaban" : "Answer options"}
          </p>
          <ul className="mt-2 flex flex-col gap-2">
            {(practice.options ?? []).map((option) => (
              <li
                key={option.id}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm",
                  option.isCorrect ? "border-success/50 bg-success/5" : "border-border bg-surface"
                )}
              >
                <span className="font-heading text-base text-fg">{option.label ?? "—"}</span>
                <span className="text-xs text-text-muted">
                  {option.isCorrect ? (isId ? "Jawaban benar" : "Correct answer") : option.formality ?? ""}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <BuilderBoard tokens={practice.tokens} builder={builder} labels={labels} />
      )}

      <dl className="grid gap-2 rounded-md border border-border bg-surface-alt p-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs text-text-subtle">{isId ? "Jawaban benar" : "Correct answer"}</dt>
          <dd className="text-fg">{practice.expectedAnswer}</dd>
        </div>
        <div>
          <dt className="text-xs text-text-subtle">{isId ? "Kata" : "Words"}</dt>
          <dd className="text-fg">{practice.tokens.join(" · ")}</dd>
        </div>
      </dl>

      {practice.feedbackCorrect && (
        <p className="text-sm text-text-muted">
          <span className="font-medium text-success">✓ </span>
          {practice.feedbackCorrect}
        </p>
      )}
      {practice.feedbackRetry && (
        <p className="text-sm text-text-muted">
          <span className="font-medium text-warning">↺ </span>
          {practice.feedbackRetry}
        </p>
      )}
      {practice.cultureNote && (
        <p className="rounded-md border border-coral/40 bg-coral/5 p-3 text-sm text-text-muted">
          💡 {practice.cultureNote}
        </p>
      )}
    </div>
  );
}
