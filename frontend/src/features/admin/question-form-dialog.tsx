"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog } from "@/components/ui/dialog";
import { adminApi } from "@/services/admin";
import { ApiError } from "@/services/api";
import type { AdminQuiz, QuizQuestion } from "@/types";

interface QuestionFormDialogProps {
  open: boolean;
  quiz: AdminQuiz;
  question?: QuizQuestion | null;
  isId: boolean;
  onClose: () => void;
}

interface OptionRow {
  id?: number;
  optionText: string;
  isCorrect: boolean;
  explanation: string;
}

interface FieldErrors {
  questionText?: string;
  type?: string;
  order?: string;
}

/** Create/edit dialog for a quiz question, with a dynamic options editor. */
export function QuestionFormDialog({
  open,
  quiz,
  question,
  isId,
  onClose,
}: QuestionFormDialogProps) {
  const router = useRouter();
  const isEdit = Boolean(question);

  const [questionText, setQuestionText] = useState(
    question?.questionText ?? ""
  );
  const [type, setType] = useState(question?.type ?? "multiple_choice");
  const [order, setOrder] = useState(String(question?.order ?? 0));
  const [options, setOptions] = useState<OptionRow[]>(
    question?.options && question.options.length > 0
      ? [...question.options]
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((o) => ({
            id: o.id,
            optionText: o.optionText,
            isCorrect: Boolean(o.isCorrect),
            explanation: o.explanation ?? "",
          }))
      : [{ optionText: "", isCorrect: false, explanation: "" }]
  );
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  const updateOption = (index: number, patch: Partial<OptionRow>) => {
    setOptions((prev) =>
      prev.map((o, i) => (i === index ? { ...o, ...patch } : o))
    );
  };

  const addOption = () => {
    setOptions((prev) => [
      ...prev,
      { optionText: "", isCorrect: false, explanation: "" },
    ]);
  };

  const removeOption = (index: number) => {
    setOptions((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setFormError("");
    setLoading(true);

    const body = {
      quizId: Number(quiz.id),
      questionText,
      type,
      order: Number(order),
      options: options.map((o, i) => ({
        id: o.id || undefined,
        optionText: o.optionText,
        isCorrect: o.isCorrect,
        explanation: o.explanation || undefined,
        sortOrder: i,
      })),
    };

    try {
      if (isEdit && question) {
        await adminApi.updateQuestion(quiz.id, question.id, body);
      } else {
        await adminApi.createQuestion(quiz.id, body);
      }
      router.refresh();
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.errors) {
          setErrors({
            questionText: err.errors.questionText?.[0],
            type: err.errors.type?.[0],
            order: err.errors.order?.[0],
          });
        }
        setFormError(err.message);
      } else {
        setFormError(
          isId ? "Gagal menyimpan pertanyaan." : "Failed to save question."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={
        isEdit
          ? isId
            ? "Sunting pertanyaan"
            : "Edit question"
          : isId
            ? "Tambah pertanyaan"
            : "Add question"
      }
      className="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <Textarea
          label={isId ? "Teks pertanyaan" : "Question text"}
          name="questionText"
          value={questionText}
          onChange={(e) => setQuestionText(e.target.value)}
          error={errors.questionText}
          required
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label={isId ? "Tipe" : "Type"}
            name="type"
            value={type}
            onChange={(e) => setType(e.target.value)}
            error={errors.type}
            hint={
              isId
                ? "Mis. multiple_choice, true_false"
                : "e.g. multiple_choice, true_false"
            }
          />
          <Input
            label={isId ? "Urutan" : "Order"}
            name="order"
            type="number"
            min={0}
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            error={errors.order}
          />
        </div>

        <fieldset className="space-y-2">
          <div className="flex items-center justify-between">
            <legend className="text-sm font-medium text-fg">
              {isId ? "Pilihan jawaban" : "Answer options"}
            </legend>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={addOption}
              disabled={loading}
            >
              {isId ? "+ Tambah pilihan" : "+ Add option"}
            </Button>
          </div>

          {options.length === 0 ? (
            <p className="text-sm text-text-muted">
              {isId
                ? "Belum ada pilihan. Klik \"Tambah pilihan\" untuk mulai."
                : "No options yet. Click \"Add option\" to start."}
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {options.map((opt, i) => (
                <li
                  key={opt.id ?? `new-${i}`}
                  className="rounded-md border border-border bg-surface-elevated/40 p-3"
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-2 text-xs font-semibold text-text-subtle">
                                      {String.fromCharCode(65 + i)}.
                    </span>
                    <div className="min-w-0 flex-1 space-y-2">
                      <Input
                        label={isId ? "Teks pilihan" : "Option text"}
                        name={`optionText-${i}`}
                        value={opt.optionText}
                        onChange={(e) =>
                          updateOption(i, { optionText: e.target.value })
                        }
                        required
                      />
                      <Input
                        label={isId ? "Penjelasan (opsional)" : "Explanation (optional)"}
                        name={`explanation-${i}`}
                        value={opt.explanation}
                        onChange={(e) =>
                          updateOption(i, { explanation: e.target.value })
                        }
                      />
                      <label className="flex items-center gap-2 text-sm text-fg">
                        <input
                          type="checkbox"
                          checked={opt.isCorrect}
                          onChange={(e) =>
                            updateOption(i, { isCorrect: e.target.checked })
                          }
                          className="h-4 w-4 rounded border-border"
                        />
                        {isId ? "Jawaban benar" : "Correct answer"}
                      </label>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="text-danger hover:text-danger"
                      onClick={() => removeOption(i)}
                      disabled={loading}
                      aria-label={isId ? "Hapus pilihan" : "Remove option"}
                    >
                      {isId ? "Hapus" : "Remove"}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </fieldset>

        {formError && (
          <p role="alert" className="text-sm text-danger">
            {formError}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={loading}
          >
            {isId ? "Batal" : "Cancel"}
          </Button>
          <Button type="submit" isLoading={loading}>
            {isEdit ? (isId ? "Simpan" : "Save") : isId ? "Buat" : "Create"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
