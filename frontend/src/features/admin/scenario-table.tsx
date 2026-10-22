"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdminTable, type AdminTableColumn } from "@/components/admin/admin-table";
import { ScenarioFormDialog } from "./scenario-form-dialog";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { adminApi } from "@/services/admin";
import { ApiError } from "@/services/api";
import type { AdminJourney, AdminScenario } from "@/types";

interface ScenarioTableProps {
  rows: AdminScenario[];
  journeys: AdminJourney[];
  isId: boolean;
}

export function ScenarioTable({ rows, journeys, isId }: ScenarioTableProps) {
  const [editing, setEditing] = useState<AdminScenario | null>(null);
  const [deleting, setDeleting] = useState<AdminScenario | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const journeyLookup = new Map(journeys.map((j) => [j.id, j.title]));

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      setBusy(true);
      await adminApi.deleteScenario(deleting.id);
      window.location.reload();
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.message
          : isId
            ? "Gagal menghapus Misi Budaya."
            : "Failed to delete Culture Mission."
      );
      setBusy(false);
    }
  };

  const columns: AdminTableColumn<AdminScenario>[] = [
    {
      header: isId ? "Judul" : "Title",
      cell: (s) => (
        <span className="font-medium text-fg">{s.title}</span>
      ),
    },
    {
      header: isId ? "Perjalanan" : "Journey",
      cell: (s) => (
        <span className="text-text-muted">
          {journeyLookup.get(s.journeyId) ?? `#${s.journeyId}`}
        </span>
      ),
    },
    {
      header: isId ? "Situasi" : "Situations",
      hideOnMobile: true,
      cell: (s) => s.situationCount ?? s.situations?.length ?? 0,
    },
    {
      header: isId ? "Status" : "Status",
      cell: (s) => (
        <Badge variant={s.isPublished ? "success" : "default"}>
          {s.isPublished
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
      cell: (s) => (
        <div className="flex items-center gap-2">
          <Link href={`/admin/scenarios/${s.id}`}>
            <Button size="sm" variant="outline">
              {isId ? "Kelola" : "Manage"}
            </Button>
          </Link>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setEditing(s)}
          >
            {isId ? "Sunting" : "Edit"}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-danger hover:text-danger"
            onClick={() => setDeleting(s)}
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
        rowKey={(s) => s.id}
      />
      {editing && (
        <ScenarioFormDialog
          open={Boolean(editing)}
          scenario={editing}
          journeys={journeys}
          isId={isId}
          onClose={() => setEditing(null)}
        />
      )}
      <ConfirmDialog
        open={Boolean(deleting)}
        title={isId ? "Hapus Misi Budaya" : "Delete Culture Mission"}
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
