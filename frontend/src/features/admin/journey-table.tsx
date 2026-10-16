"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdminTable, type AdminTableColumn } from "@/components/admin/admin-table";
import { JourneyFormDialog } from "./journey-form-dialog";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { adminApi } from "@/services/admin";
import { ApiError } from "@/services/api";
import type { AdminJourney, Country } from "@/types";

interface JourneyTableProps {
  rows: AdminJourney[];
  countries: Country[];
  isId: boolean;
}

const DIFFICULTY_LABEL: Record<string, { id: string; en: string }> = {
  beginner: { id: "Pemula", en: "Beginner" },
  intermediate: { id: "Menengah", en: "Intermediate" },
  advanced: { id: "Mahir", en: "Advanced" },
};

export function JourneyTable({ rows, countries, isId }: JourneyTableProps) {
  const [editing, setEditing] = useState<AdminJourney | null>(null);
  const [deleting, setDeleting] = useState<AdminJourney | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const resolveCountry = (j: AdminJourney): Country | undefined => {
    if (j.country) return j.country;
    return countries.find((c) => c.id === j.countryId);
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      setBusy(true);
      await adminApi.deleteJourney(deleting.id);
      window.location.reload();
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.message
          : isId
            ? "Gagal menghapus perjalanan."
            : "Failed to delete journey."
      );
      setBusy(false);
    }
  };

  const columns: AdminTableColumn<AdminJourney>[] = [
    {
      header: isId ? "Judul" : "Title",
      cell: (j) => (
        <span className="font-medium text-fg">{j.title}</span>
      ),
    },
    {
      header: isId ? "Negara" : "Country",
      cell: (j) => {
        const country = resolveCountry(j);
        return (
          <span className="text-text-muted">
            {country ? country.name : isId ? "—" : "—"}
          </span>
        );
      },
    },
    {
      header: isId ? "Tingkat" : "Difficulty",
      hideOnMobile: true,
      cell: (j) => {
        const label = DIFFICULTY_LABEL[j.difficulty];
        return (
          <span className="text-text-muted">
            {label ? (isId ? label.id : label.en) : j.difficulty}
          </span>
        );
      },
    },
    {
      header: "XP",
      hideOnMobile: true,
      cell: (j) => <span className="text-text-muted">{j.xpReward}</span>,
    },
    {
      header: isId ? "Status" : "Status",
      cell: (j) => (
        <Badge variant={j.isPublished ? "success" : "default"}>
          {j.isPublished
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
      cell: (j) => (
        <div className="flex items-center gap-2">
          <Button size="sm" variant="ghost" onClick={() => setEditing(j)}>
            {isId ? "Sunting" : "Edit"}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-danger hover:text-danger"
            onClick={() => setDeleting(j)}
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
        rowKey={(j) => j.id}
      />
      {editing && (
        <JourneyFormDialog
          open={Boolean(editing)}
          journey={editing}
          countries={countries}
          isId={isId}
          onClose={() => setEditing(null)}
        />
      )}
      <ConfirmDialog
        open={Boolean(deleting)}
        title={isId ? "Hapus perjalanan" : "Delete journey"}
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
