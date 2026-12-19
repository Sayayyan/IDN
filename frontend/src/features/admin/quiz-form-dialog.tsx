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
import type { AdminJourney, AdminQuiz } from "@/types";

interface QuizFormDialogProps {
  open: boolean;
  quiz?: AdminQuiz | null;
  journeys: AdminJourney[];
  isId: boolean;
  onClose: () => void;
}

interface FieldErrors {
  title?: string;
  journeyId?: string;
  description?: string;
  xpReward?: string;
  passThreshold?: string;
}

/** Create/edit dialog for a quiz. */
export function QuizFormDialog({
  open,
  quiz,
  journeys,
  isId,
  onClose,
}: QuizFormDialogProps) {
  const router = useRouter();
  const isEdit = Boolean(quiz);
  const [title, setTitle] = useState(quiz?.title ?? "");
  const [journeyId, setJourneyId] = useState(
    quiz?.journeyId ? String(quiz.journeyId) : ""
  );
  const [description, setDescription] = useState(quiz?.description ?? "");
  const [xpReward, setXpReward] = useState(String(quiz?.xpReward ?? 0));
  const [passThreshold, setPassThreshold] = useState(
    String(quiz?.passThreshold ?? 70)
  );
  const [isPublished, setIsPublished] = useState(quiz?.isPublished ?? false);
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
      xpReward: Number(xpReward),
      passThreshold: Number(passThreshold),
      isPublished,
    };

    try {
      if (isEdit && quiz) {
        await adminApi.updateQuiz(quiz.id, body);
      } else {
        await adminApi.createQuiz(body);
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
            xpReward: err.errors.xpReward?.[0],
            passThreshold: err.errors.passThreshold?.[0],
          });
        }
        setFormError(err.message);
      } else {
        setFormError(isId ? "Gagal menyimpan kuis." : "Failed to save quiz.");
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
            ? "Sunting kuis"
            : "Edit quiz"
          : isId
            ? "Tambah kuis"
            : "Add quiz"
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label={isId ? "Hadiah XP" : "XP reward"}
            name="xpReward"
            type="number"
            min={0}
            value={xpReward}
            onChange={(e) => setXpReward(e.target.value)}
            error={errors.xpReward}
          />
          <Input
            label={isId ? "Ambang lulus (%)" : "Pass threshold (%)"}
            name="passThreshold"
            type="number"
            min={0}
            max={100}
            value={passThreshold}
            onChange={(e) => setPassThreshold(e.target.value)}
            error={errors.passThreshold}
          />
        </div>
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
