"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Dialog } from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { adminApi } from "@/services/admin";
import { ApiError } from "@/services/api";
import type { AdminLesson, Expression } from "@/types";

interface ExpressionManagerProps {
  lesson: AdminLesson;
  isId: boolean;
}

interface FieldErrors {
  originalText?: string;
  translation?: string;
  formality?: string;
  sortOrder?: string;
}

const FORMALITY_OPTIONS = [
  { value: "formal", label: "Formal" },
  { value: "neutral", label: "Neutral" },
  { value: "informal", label: "Informal" },
  { value: "casual", label: "Casual" },
];

const emptyForm = {
  originalText: "",
  transliteration: "",
  translation: "",
  formality: "neutral",
  usageExplanation: "",
  exampleSituation: "",
  sortOrder: "0",
};

export function ExpressionManager({ lesson, isId }: ExpressionManagerProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Expression | null>(null);
  const [deleting, setDeleting] = useState<Expression | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [originalText, setOriginalText] = useState(emptyForm.originalText);
  const [transliteration, setTransliteration] = useState(emptyForm.transliteration);
  const [translation, setTranslation] = useState(emptyForm.translation);
  const [formality, setFormality] = useState(emptyForm.formality);
  const [usageExplanation, setUsageExplanation] = useState(
    emptyForm.usageExplanation
  );
  const [exampleSituation, setExampleSituation] = useState(
    emptyForm.exampleSituation
  );
  const [sortOrder, setSortOrder] = useState(emptyForm.sortOrder);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  const expressions = lesson.expressions ?? [];

  const resetForm = () => {
    setOriginalText(emptyForm.originalText);
    setTransliteration(emptyForm.transliteration);
    setTranslation(emptyForm.translation);
    setFormality(emptyForm.formality);
    setUsageExplanation(emptyForm.usageExplanation);
    setExampleSituation(emptyForm.exampleSituation);
    setSortOrder(emptyForm.sortOrder);
    setErrors({});
    setFormError("");
  };

  const openCreate = () => {
    setEditing(null);
    resetForm();
    setOpen(true);
  };

  const openEdit = (expr: Expression) => {
    setEditing(expr);
    setOriginalText(expr.originalText);
    setTransliteration(expr.transliteration ?? "");
    setTranslation(expr.translation);
    setFormality(expr.formality || "neutral");
    setUsageExplanation(expr.usageExplanation ?? "");
    setExampleSituation(expr.exampleSituation ?? "");
    setSortOrder(String(expr.sortOrder ?? 0));
    setErrors({});
    setFormError("");
    setOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setFormError("");
    setLoading(true);

    const body = {
      originalText,
      transliteration: transliteration || undefined,
      translation,
      formality,
      usageExplanation: usageExplanation || undefined,
      exampleSituation: exampleSituation || undefined,
      sortOrder: Number(sortOrder) || 0,
    };

    try {
      if (editing) {
        await adminApi.updateExpression(lesson.id, editing.id, body);
      } else {
        await adminApi.createExpression(lesson.id, body);
      }
      router.refresh();
      setOpen(false);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.errors) {
          setErrors({
            originalText: err.errors.originalText?.[0],
            translation: err.errors.translation?.[0],
            formality: err.errors.formality?.[0],
            sortOrder: err.errors.sortOrder?.[0],
          });
        }
        setFormError(err.message);
      } else {
        setFormError(
          isId ? "Gagal menyimpan ekspresi." : "Failed to save expression."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      setBusy(true);
      await adminApi.deleteExpression(lesson.id, deleting.id);
      router.refresh();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to delete expression.");
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-heading text-lg font-semibold text-fg">
          {isId ? "Ekspresi" : "Expressions"}
        </h2>
        <Button size="sm" onClick={openCreate}>
          {isId ? "Tambah ekspresi" : "Add expression"}
        </Button>
      </div>

      {expressions.length === 0 ? (
        <p className="rounded-md border border-border bg-surface px-4 py-6 text-sm text-text-muted">
          {isId
            ? "Belum ada ekspresi pada pelajaran ini."
            : "No expressions in this lesson yet."}
        </p>
      ) : (
        <ul className="space-y-2">
          {expressions.map((expr) => (
            <li
              key={expr.id}
              className="flex items-start justify-between gap-4 rounded-md border border-border bg-surface px-4 py-3"
            >
              <div className="min-w-0">
                <p className="font-medium text-fg">{expr.originalText}</p>
                {expr.transliteration && (
                  <p className="text-sm text-text-muted">{expr.transliteration}</p>
                )}
                <p className="text-sm text-text-muted">{expr.translation}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Button size="sm" variant="ghost" onClick={() => openEdit(expr)}>
                  {isId ? "Sunting" : "Edit"}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-danger hover:text-danger"
                  onClick={() => setDeleting(expr)}
                >
                  {isId ? "Hapus" : "Delete"}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={
          editing
            ? isId ? "Sunting ekspresi" : "Edit expression"
            : isId ? "Tambah ekspresi" : "Add expression"
        }
        className="max-w-lg"
      >
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <Input
            label={isId ? "Teks asli" : "Original text"}
            name="originalText"
            value={originalText}
            onChange={(e) => setOriginalText(e.target.value)}
            error={errors.originalText}
            required
          />
          <Input
            label={isId ? "Transliterasi (opsional)" : "Transliteration (optional)"}
            name="transliteration"
            value={transliteration}
            onChange={(e) => setTransliteration(e.target.value)}
          />
          <Input
            label={isId ? "Terjemahan" : "Translation"}
            name="translation"
            value={translation}
            onChange={(e) => setTranslation(e.target.value)}
            error={errors.translation}
            required
          />
          <Select
            label={isId ? "Formalitas" : "Formality"}
            name="formality"
            value={formality}
            onChange={(e) => setFormality(e.target.value)}
            error={errors.formality}
            options={FORMALITY_OPTIONS}
          />
          <Textarea
            label={isId ? "Penjelasan penggunaan" : "Usage explanation"}
            name="usageExplanation"
            value={usageExplanation}
            onChange={(e) => setUsageExplanation(e.target.value)}
          />
          <Textarea
            label={isId ? "Contoh situasi" : "Example situation"}
            name="exampleSituation"
            value={exampleSituation}
            onChange={(e) => setExampleSituation(e.target.value)}
          />
          <Input
            label={isId ? "Urutan" : "Sort order"}
            name="sortOrder"
            type="number"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            error={errors.sortOrder}
          />

          {formError && (
            <p role="alert" className="text-sm text-danger">
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={loading}
            >
              {isId ? "Batal" : "Cancel"}
            </Button>
            <Button type="submit" isLoading={loading}>
              {editing
                ? isId ? "Simpan" : "Save"
                : isId ? "Buat" : "Create"}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleting)}
        title={isId ? "Hapus ekspresi" : "Delete expression"}
        description={
          isId
            ? `Hapus "${deleting?.originalText}"? Tindakan ini tidak dapat dibatalkan.`
            : `Delete "${deleting?.originalText}"? This action cannot be undone.`
        }
        confirmLabel={isId ? "Hapus" : "Delete"}
        cancelLabel={isId ? "Batal" : "Cancel"}
        onConfirm={handleDelete}
        onClose={() => {
          setDeleting(null);
          setError("");
        }}
      />

      {error && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
      {busy && null}
    </div>
  );
}
