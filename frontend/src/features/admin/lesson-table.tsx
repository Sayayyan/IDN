"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AdminTable, type AdminTableColumn } from "@/components/admin/admin-table";
import { LessonFormDialog } from "./lesson-form-dialog";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { adminApi } from "@/services/admin";
import { ApiError } from "@/services/api";
import type { AdminJourney, AdminLesson } from "@/types";

interface LessonTableProps {
  rows: AdminLesson[];
  journeys: AdminJourney[];
  isId: boolean;
}

export function LessonTable({ rows, journeys, isId }: LessonTableProps) {
  const [editing, setEditing] = useState<AdminLesson | null>(null);
  const [deleting, setDeleting] = useState<AdminLesson | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const journeyTitle = (id: number): string =>
    journeys.find((j) => j.id === id)?.title ?? String(id);

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      setBusy(true);
      await adminApi.deleteLesson(deleting.id);
      window.location.reload();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to delete lesson.");
      setBusy(false);
    }
  };

  const columns: AdminTableColumn<AdminLesson>[] = [
    {
      header: isId ? "Judul" : "Title",
      cell: (l) => (
        <span className="font-medium text-fg">{l.title}</span>
      ),
    },
    {
      header: isId ? "Perjalanan" : "Journey",
      cell: (l) => (
        <span className="text-text-muted">{journeyTitle(l.journeyId)}</span>
      ),
    },
    {
      header: isId ? "Urutan" : "Order",
      hideOnMobile: true,
      cell: (l) => <span className="text-text-muted">{l.order}</span>,
    },
    {
      header: isId ? "Ekspresi" : "Expressions",
      hideOnMobile: true,
      cell: (l) => <span className="text-text-muted">{l.expressionCount ?? 0}</span>,
    },
    {
      header: isId ? "Wawasan" : "Insights",
      hideOnMobile: true,
      cell: (l) => (
        <span className="text-text-muted">{l.cultureInsightCount ?? 0}</span>
      ),
    },
    {
      header: isId ? "Aksi" : "Actions",
      cell: (l) => (
        <div className="flex items-center gap-2">
          <Button size="sm" variant="ghost" onClick={() => setEditing(l)}>
            {isId ? "Sunting" : "Edit"}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-danger hover:text-danger"
            onClick={() => setDeleting(l)}
          >
            {isId ? "Hapus" : "Delete"}
          </Button>
          <Link href={`/admin/lessons/${l.id}`}>
            <Button size="sm" variant="outline">
              {isId ? "Kelola" : "Manage"}
            </Button>
          </Link>
        </div>
      ),
    },
  ];

  return (
    <>
      <AdminTable
        columns={columns}
        rows={rows}
        rowKey={(l) => l.id}
      />
      {editing && (
        <LessonFormDialog
          open={Boolean(editing)}
          lesson={editing}
          journeys={journeys}
          isId={isId}
          onClose={() => setEditing(null)}
        />
      )}
      <ConfirmDialog
        open={Boolean(deleting)}
        title={isId ? "Hapus pelajaran" : "Delete lesson"}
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
