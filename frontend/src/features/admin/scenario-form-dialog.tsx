"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Dialog } from "@/components/ui/dialog";
import { adminApi } from "@/services/admin";
import { ApiError } from "@/services/api";
import type { AdminJourney, AdminScenario } from "@/types";

interface ScenarioFormDialogProps {
  open: boolean;
  scenario?: AdminScenario | null;
  journeys: AdminJourney[];
  isId: boolean;
  onClose: () => void;
}

interface FieldErrors {
  title?: string;
  journeyId?: string;
  description?: string;
  estimatedDurationMinutes?: string;
}

/** Create/edit dialog for a Culture Mission. */
export function ScenarioFormDialog({
  open,
  scenario,
  journeys,
  isId,
  onClose,
}: ScenarioFormDialogProps) {
  const router = useRouter();
  const isEdit = Boolean(scenario);
  const [title, setTitle] = useState(scenario?.title ?? "");
  const [journeyId, setJourneyId] = useState(
    scenario?.journeyId ? String(scenario.journeyId) : ""
  );
  const [description, setDescription] = useState(scenario?.description ?? "");
  const [estimatedDurationMinutes, setEstimatedDurationMinutes] = useState(
    scenario?.estimatedDurationMinutes != null
      ? String(scenario.estimatedDurationMinutes)
      : ""
  );
  const [isPublished, setIsPublished] = useState(scenario?.isPublished ?? false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setFormError("");
    setLoading(true);

    const body = {
      title,
      journeyId: Number(journeyId),
      description: description || undefined,
      estimatedDurationMinutes:
        estimatedDurationMinutes === "" ? null : Number(estimatedDurationMinutes),
      isPublished,
    };

    try {
      if (isEdit && scenario) {
        await adminApi.updateScenario(scenario.id, body);
      } else {
        await adminApi.createScenario(body);
      }
      router.refresh();
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.errors) {
          setErrors({
            title: err.errors.title?.[0],
            journeyId: err.errors.journeyId?.[0],
            description: err.errors.description?.[0],
            estimatedDurationMinutes: err.errors.estimatedDurationMinutes?.[0],
          });
        }
        setFormError(err.message);
      } else {
        setFormError(
          isId ? "Gagal menyimpan Misi Budaya." : "Failed to save Culture Mission."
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
            ? "Sunting Misi Budaya"
            : "Edit Culture Mission"
          : isId
            ? "Tambah Misi Budaya"
            : "Add Culture Mission"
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
        <Select
          label={isId ? "Perjalanan" : "Journey"}
          name="journeyId"
          value={journeyId}
          onChange={(e) => setJourneyId(e.target.value)}
          error={errors.journeyId}
          required
          options={[
            { value: "", label: isId ? "Pilih perjalanan" : "Select journey" },
            ...journeys.map((j) => ({ value: String(j.id), label: j.title })),
          ]}
        />
        <Textarea
          label={isId ? "Deskripsi" : "Description"}
          name="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          error={errors.description}
        />
        <Input
          label={
            isId
              ? "Estimasi durasi (menit, opsional)"
              : "Estimated duration (minutes, optional)"
          }
          name="estimatedDurationMinutes"
          type="number"
          min={1}
          step={1}
          value={estimatedDurationMinutes}
          onChange={(e) => setEstimatedDurationMinutes(e.target.value)}
          error={errors.estimatedDurationMinutes}
          hint={isId ? "Kosongkan jika belum ditentukan." : "Leave blank if not specified."}
        />
        <label className="flex items-center gap-2 text-sm text-fg">
          <input
            type="checkbox"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
            className="h-4 w-4 rounded border-border"
          />
          {isId ? "Publikasikan" : "Publish"}
        </label>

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
