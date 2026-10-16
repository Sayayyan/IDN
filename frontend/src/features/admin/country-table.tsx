"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdminTable, type AdminTableColumn } from "@/components/admin/admin-table";
import { CountryFormDialog } from "./country-form-dialog";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { adminApi } from "@/services/admin";
import { ApiError } from "@/services/api";
import type { AdminCountry } from "@/types";

interface CountryTableProps {
  rows: AdminCountry[];
  isId: boolean;
}

export function CountryTable({ rows, isId }: CountryTableProps) {
  const [editing, setEditing] = useState<AdminCountry | null>(null);
  const [deleting, setDeleting] = useState<AdminCountry | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      setBusy(true);
      await adminApi.deleteCountry(deleting.id);
      window.location.reload();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to delete country.");
      setBusy(false);
    }
  };

  const columns: AdminTableColumn<AdminCountry>[] = [
    {
      header: isId ? "Negara" : "Country",
      cell: (c) => (
        <div className="flex items-center gap-2.5">
          {c.flagEmoji && <span aria-hidden="true" className="text-lg">{c.flagEmoji}</span>}
          <span className="font-medium text-fg">{c.name}</span>
        </div>
      ),
    },
    {
      header: isId ? "Slug" : "Slug",
      hideOnMobile: true,
      cell: (c) => <code className="text-xs text-text-muted">{c.slug}</code>,
    },
    {
      header: isId ? "Topik" : "Topics",
      hideOnMobile: true,
      cell: (c) => (
        <span className="text-text-muted">
          {c.keyTopics?.length ?? 0}
        </span>
      ),
    },
    {
      header: isId ? "Perjalanan" : "Journeys",
      hideOnMobile: true,
      cell: (c) => c.journeyCount ?? 0,
    },
    {
      header: isId ? "Status" : "Status",
      cell: (c) => (
        <Badge variant={c.isPublished ? "success" : "default"}>
          {c.isPublished ? (isId ? "Dipublikasi" : "Published") : (isId ? "Draf" : "Draft")}
        </Badge>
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
        <CountryFormDialog
          open={Boolean(editing)}
          country={editing}
          isId={isId}
          onClose={() => setEditing(null)}
        />
      )}
      <ConfirmDialog
        open={Boolean(deleting)}
        title={isId ? "Hapus negara" : "Delete country"}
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
