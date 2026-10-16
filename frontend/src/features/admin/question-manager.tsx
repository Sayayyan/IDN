"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { QuestionFormDialog } from "./question-form-dialog";
import { adminApi } from "@/services/admin";
import { ApiError } from "@/services/api";
import type { AdminQuiz, QuizQuestion } from "@/types";

interface QuestionManagerProps {
  quiz: AdminQuiz;
  isId: boolean;
}

export function QuestionManager({ quiz, isId }: QuestionManagerProps) {
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<QuizQuestion | null>(null);
  const [deleting, setDeleting] = useState<QuizQuestion | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const questions = [...(quiz.questions ?? [])].sort(
    (a, b) => a.order - b.order
  );

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      setBusy(true);
      await adminApi.deleteQuestion(quiz.id, deleting.id);
      window.location.reload();
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.message
          : isId
            ? "Gagal menghapus pertanyaan."
            : "Failed to delete question."
      );
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-fg">
          {isId ? "Pertanyaan" : "Questions"}
          <span className="ml-2 text-sm font-normal text-text-muted">
            ({questions.length})
          </span>
        </h2>
        <Button size="sm" onClick={() => setCreating(true)}>
          {isId ? "Tambah pertanyaan" : "Add question"}
        </Button>
      </div>

      {questions.length === 0 ? (
        <div className="rounded-md border border-dashed border-border bg-surface px-6 py-10 text-center">
          <p className="text-sm text-text-muted">
            {isId
              ? "Belum ada pertanyaan. Tambahkan pertanyaan pertama."
              : "No questions yet. Add your first question."}
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {questions.map((q, i) => (
            <li
              key={q.id}
              className="rounded-md border border-border bg-surface p-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-text-subtle">
                      #{i + 1}
                    </span>
                    <Badge variant="outline">{q.type}</Badge>
                    {q.audioUrl && (
                      <Badge variant="primary">
                        {isId ? "Audio" : "Audio"}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-fg whitespace-pre-wrap">
                    {q.questionText}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setEditing(q)}
                  >
                    {isId ? "Sunting" : "Edit"}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-danger hover:text-danger"
                    onClick={() => setDeleting(q)}
                  >
                    {isId ? "Hapus" : "Delete"}
                  </Button>
                </div>
              </div>

              {q.options && q.options.length > 0 && (
                <ul className="mt-3 flex flex-col gap-2 border-t border-border pt-3">
                  {[...q.options]
                    .sort((a, b) => a.sortOrder - b.sortOrder)
                    .map((opt, oi) => (
                      <li
                        key={opt.id}
                        className="flex items-start gap-2 text-sm"
                      >
                        <span className="mt-0.5 text-xs font-semibold text-text-subtle">
                          {String.fromCharCode(65 + oi)}.
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-fg">{opt.optionText}</span>
                            {opt.isCorrect && (
                              <Badge variant="success">
                                {isId ? "Benar" : "Correct"}
                              </Badge>
                            )}
                          </div>
                          {opt.explanation && (
                            <p className="mt-0.5 text-xs text-text-muted">
                              {opt.explanation}
                            </p>
                          )}
                        </div>
                      </li>
                    ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}

      <QuestionFormDialog
        open={creating}
        quiz={quiz}
        isId={isId}
        onClose={() => setCreating(false)}
      />
      {editing && (
        <QuestionFormDialog
          open={Boolean(editing)}
          quiz={quiz}
          question={editing}
          isId={isId}
          onClose={() => setEditing(null)}
        />
      )}
      <ConfirmDialog
        open={Boolean(deleting)}
        title={isId ? "Hapus pertanyaan" : "Delete question"}
        description={
          isId
            ? "Hapus pertanyaan ini? Tindakan ini tidak dapat dibatalkan."
            : "Delete this question? This action cannot be undone."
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
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      {busy && null}
    </div>
  );
}
