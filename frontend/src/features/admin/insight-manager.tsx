"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog } from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { adminApi } from "@/services/admin";
import { ApiError } from "@/services/api";
import type { AdminLesson, CultureInsight } from "@/types";

interface InsightManagerProps {
  lesson: AdminLesson;
  isId: boolean;
}

interface FieldErrors {
  title?: string;
  body?: string;
  sortOrder?: string;
}

const emptyForm = {
  title: "",
  body: "",
  sortOrder: "0",
};

export function InsightManager({ lesson, isId }: InsightManagerProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CultureInsight | null>(null);
  const [deleting, setDeleting] = useState<CultureInsight | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [title, setTitle] = useState(emptyForm.title);
  const [body, setBody] = useState(emptyForm.body);
  const [sortOrder, setSortOrder] = useState(emptyForm.sortOrder);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  const insights = lesson.cultureInsights ?? [];

  const resetForm = () => {
    setTitle(emptyForm.title);
    setBody(emptyForm.body);
    setSortOrder(emptyForm.sortOrder);
    setErrors({});
    setFormError("");
  };

  const openCreate = () => {
    setEditing(null);
    resetForm();
    setOpen(true);
  };

  const openEdit = (insight: CultureInsight) => {
    setEditing(insight);
    setTitle(insight.title);
    setBody(insight.body);
    setSortOrder(String(insight.sortOrder ?? 0));
    setErrors({});
    setFormError("");
    setOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setFormError("");
    setLoading(true);

    const bodyPayload = {
      title,
      body,
      sortOrder: Number(sortOrder) || 0,
    };

    try {
      if (editing) {
        await adminApi.updateInsight(lesson.id, editing.id, bodyPayload);
      } else {
        await adminApi.createInsight(lesson.id, bodyPayload);
      }
      router.refresh();
      setOpen(false);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.errors) {
          setErrors({
            title: err.errors.title?.[0],
            body: err.errors.body?.[0],
            sortOrder: err.errors.sortOrder?.[0],
          });
        }
        setFormError(err.message);
      } else {
        setFormError(
          isId ? "Gagal menyimpan wawasan." : "Failed to save insight."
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
      await adminApi.deleteInsight(lesson.id, deleting.id);
      router.refresh();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to delete insight.");
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-heading text-lg font-semibold text-fg">
          {isId ? "Wawasan budaya" : "Culture insights"}
        </h2>
        <Button size="sm" onClick={openCreate}>
          {isId ? "Tambah wawasan" : "Add insight"}
        </Button>
      </div>

      {insights.length === 0 ? (
        <p className="rounded-md border border-border bg-surface px-4 py-6 text-sm text-text-muted">
          {isId
            ? "Belum ada wawasan budaya pada pelajaran ini."
            : "No culture insights in this lesson yet."}
        </p>
      ) : (
        <ul className="space-y-2">
          {insights.map((insight) => (
            <li
              key={insight.id}
              className="flex items-start justify-between gap-4 rounded-md border border-border bg-surface px-4 py-3"
            >
              <div className="min-w-0">
                <p className="font-medium text-fg">{insight.title}</p>
                <p className="text-sm text-text-muted">{insight.body}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Button size="sm" variant="ghost" onClick={() => openEdit(insight)}>
                  {isId ? "Sunting" : "Edit"}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-danger hover:text-danger"
                  onClick={() => setDeleting(insight)}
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
            ? isId ? "Sunting wawasan" : "Edit insight"
            : isId ? "Tambah wawasan" : "Add insight"
        }
        className="max-w-lg"
      >
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <Input
            label={isId ? "Judul" : "Title"}
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            error={errors.title}
            required
          />
          <Textarea
            label={isId ? "Isi" : "Body"}
            name="body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            error={errors.body}
            required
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
        title={isId ? "Hapus wawasan" : "Delete insight"}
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
    </div>
  );
}
