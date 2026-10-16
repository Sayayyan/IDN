"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdminTable, type AdminTableColumn } from "@/components/admin/admin-table";
import { QuizFormDialog } from "./quiz-form-dialog";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { adminApi } from "@/services/admin";
import { ApiError } from "@/services/api";
import type { AdminJourney, AdminQuiz } from "@/types";

interface QuizTableProps {
  rows: AdminQuiz[];
  journeys: AdminJourney[];
  isId: boolean;
}

export function QuizTable({ rows, journeys, isId }: QuizTableProps) {
  const [editing, setEditing] = useState<AdminQuiz | null>(null);
  const [deleting, setDeleting] = useState<AdminQuiz | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const journeyLookup = new Map(journeys.map((j) => [j.id, j.title]));

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      setBusy(true);
      await adminApi.deleteQuiz(deleting.id);
      window.location.reload();
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.message
          : isId
            ? "Gagal menghapus kuis."
            : "Failed to delete quiz."
      );
      setBusy(false);
    }
  };

  const columns: AdminTableColumn<AdminQuiz>[] = [
    {
      header: isId ? "Judul" : "Title",
      cell: (q) => <span className="font-medium text-fg">{q.title}</span>,
    },
    {
      header: isId ? "Perjalanan" : "Journey",
      cell: (q) => (
        <span className="text-text-muted">
          {journeyLookup.get(q.journeyId) ?? `#${q.journeyId}`}
        </span>
      ),
    },
    {
      header: isId ? "Pertanyaan" : "Questions",
      hideOnMobile: true,
      cell: (q) => q.questionCount ?? q.questions?.length ?? 0,
    },
    {
      header: isId ? "XP" : "XP",
      hideOnMobile: true,
      cell: (q) => <span className="text-text-muted">{q.xpReward}</span>,
    },
    {
      header: isId ? "Status" : "Status",
      cell: (q) => (
        <Badge variant={q.isPublished ? "success" : "default"}>
          {q.isPublished
            ? isId
              ? "Dipublikasi"
              : "Published"
            : isId
              ? "Draf"
              : "Draft"}
        </Badge>
      ),
    },
    {
      header: isId ? "Aksi" : "Actions",
      cell: (q) => (
        <div className="flex items-center gap-2">
          <Link href={`/admin/quizzes/${q.id}`}>
            <Button size="sm" variant="outline">
              {isId ? "Kelola" : "Manage"}
            </Button>
          </Link>
          <Button size="sm" variant="ghost" onClick={() => setEditing(q)}>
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
      ),
    },
  ];

  return (
    <>
      <AdminTable columns={columns} rows={rows} rowKey={(q) => q.id} />
      {editing && (
        <QuizFormDialog
          open={Boolean(editing)}
          quiz={editing}
          journeys={journeys}
          isId={isId}
          onClose={() => setEditing(null)}
        />
      )}
      <ConfirmDialog
        open={Boolean(deleting)}
        title={isId ? "Hapus kuis" : "Delete quiz"}
        description={
          isId
            ? `Hapus "${deleting?.title}"? Tindakan ini tidak dapat dibatalkan.`
            : `Delete "${deleting?.title}"? This action cannot be undone.`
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
    </>
  );
}
