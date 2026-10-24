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
import type { AdminJourney, Country } from "@/types";

interface JourneyFormDialogProps {
  open: boolean;
  journey?: AdminJourney | null;
  countries: Country[];
  isId: boolean;
  onClose: () => void;
}

interface FieldErrors {
  title?: string;
  countryId?: string;
  categoryId?: string;
  description?: string;
  difficulty?: string;
  xpReward?: string;
  isPublished?: string;
}

export function JourneyFormDialog({
  open,
  journey,
  countries,
  isId,
  onClose,
}: JourneyFormDialogProps) {
  const router = useRouter();
  const isEdit = Boolean(journey);
  const [title, setTitle] = useState(journey?.title ?? "");
  const [countryId, setCountryId] = useState(
    journey?.countryId ? String(journey.countryId) : ""
  );
  const [categoryId, setCategoryId] = useState(
    journey?.categoryId ? String(journey.categoryId) : ""
  );
  const [description, setDescription] = useState(journey?.description ?? "");
  const [difficulty, setDifficulty] = useState(journey?.difficulty ?? "beginner");
  const [xpReward, setXpReward] = useState(String(journey?.xpReward ?? 0));
  const [isPublished, setIsPublished] = useState(journey?.isPublished ?? false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  const difficultyOptions = [
    { value: "beginner", label: isId ? "Pemula" : "Beginner" },
    { value: "intermediate", label: isId ? "Menengah" : "Intermediate" },
    { value: "advanced", label: isId ? "Mahir" : "Advanced" },
  ];

  const countryOptions = [
    { value: "", label: isId ? "Pilih negara" : "Select country" },
    ...countries.map((c) => ({ value: String(c.id), label: c.name })),
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setFormError("");
    setLoading(true);

    const body = {
      title,
      countryId: Number(countryId),
      categoryId: Number(categoryId),
      description: description || undefined,
      difficulty,
      xpReward: Number(xpReward),
      isPublished,
    };

    try {
      if (isEdit && journey) {
        await adminApi.updateJourney(journey.id, body);
      } else {
        await adminApi.createJourney(body);
      }
      router.refresh();
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.errors) {
          setErrors({
            title: err.errors.title?.[0],
            countryId: err.errors.countryId?.[0],
            categoryId: err.errors.categoryId?.[0],
            description: err.errors.description?.[0],
            difficulty: err.errors.difficulty?.[0],
            xpReward: err.errors.xpReward?.[0],
            isPublished: err.errors.isPublished?.[0],
          });
        }
        setFormError(err.message);
      } else {
        setFormError(
          isId ? "Gagal menyimpan perjalanan." : "Failed to save journey."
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
            ? "Sunting perjalanan"
            : "Edit journey"
          : isId
            ? "Tambah perjalanan"
            : "Add journey"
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
          label={isId ? "Negara" : "Country"}
          name="countryId"
          value={countryId}
          onChange={(e) => setCountryId(e.target.value)}
          options={countryOptions}
          error={errors.countryId}
          required
        />
        <Input
          label={isId ? "ID Kategori" : "Category ID"}
          name="categoryId"
          type="number"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          error={errors.categoryId}
          required
          hint={
            isId
              ? "ID numerik kategori dari halaman Kategori."
              : "Numeric category ID from the Categories page."
          }
        />
        <Textarea
          label={isId ? "Deskripsi" : "Description"}
          name="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          error={errors.description}
        />
        <Select
          label={isId ? "Tingkat" : "Difficulty"}
          name="difficulty"
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          options={difficultyOptions}
          error={errors.difficulty}
        />
        <Input
          label={isId ? "Hadiah XP" : "XP reward"}
          name="xpReward"
          type="number"
          value={xpReward}
          onChange={(e) => setXpReward(e.target.value)}
          error={errors.xpReward}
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
        {errors.isPublished && (
          <p role="alert" className="text-sm text-danger">
            {errors.isPublished}
          </p>
        )}

        {formError && (
          <p role="alert" className="text-sm text-danger">
            {formError}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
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
