"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AdminTable, type AdminTableColumn } from "@/components/admin/admin-table";
import { CategoryFormDialog } from "./category-form-dialog";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { adminApi } from "@/services/admin";
import { ApiError } from "@/services/api";
import type { Category } from "@/types";

interface CategoryTableProps {
  rows: Category[];
  isId: boolean;
}

export function CategoryTable({ rows, isId }: CategoryTableProps) {
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      setBusy(true);
      await adminApi.deleteCategory(deleting.id);
      window.location.reload();
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.message
          : isId
            ? "Gagal menghapus kategori."
            : "Failed to delete category."
      );
      setBusy(false);
    }
  };

  const columns: AdminTableColumn<Category>[] = [
    {
      header: isId ? "Nama" : "Name",
      cell: (c) => (
        <span className="font-medium text-fg">{c.name}</span>
      ),
    },
    {
      header: "Slug",
      hideOnMobile: true,
      cell: (c) => <code className="text-xs text-text-muted">{c.slug}</code>,
    },
    {
      header: isId ? "Deskripsi" : "Description",
      hideOnMobile: true,
      cell: (c) => (
        <span className="text-text-muted line-clamp-1">
          {c.description || "-"}
        </span>
      ),
    },
    {
      header: isId ? "Aksi" : "Actions",
      cell: (c) => (
        <div className="flex items-center gap-2">
          <Button size="sm" variant="ghost" onClick={() => setEditing(c)}>
            {isId ? "Sunting" : "Edit"}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-danger hover:text-danger"
            onClick={() => setDeleting(c)}
          >
            {isId ? "Hapus" : "Delete"}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <AdminTable
        columns={columns}
        rows={rows}
        rowKey={(c) => c.id}
      />
      {editing && (
        <CategoryFormDialog
          open={Boolean(editing)}
          category={editing}
          isId={isId}
          onClose={() => setEditing(null)}
        />
      )}
      <ConfirmDialog
        open={Boolean(deleting)}
        title={isId ? "Hapus kategori" : "Delete category"}
        description={
          isId
            ? `Hapus "${deleting?.name}"? Tindakan ini tidak dapat dibatalkan.`
            : `Delete "${deleting?.name}"? This action cannot be undone.`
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
