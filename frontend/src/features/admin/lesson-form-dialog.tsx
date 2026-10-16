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
import type { AdminJourney, AdminLesson } from "@/types";

interface LessonFormDialogProps {
  open: boolean;
  lesson?: AdminLesson | null;
  journeys: AdminJourney[];
  isId: boolean;
  onClose: () => void;
}

interface FieldErrors {
  title?: string;
  journeyId?: string;
  order?: string;
  content?: string;
}

export function LessonFormDialog({
  open,
  lesson,
  journeys,
  isId,
  onClose,
}: LessonFormDialogProps) {
  const router = useRouter();
  const isEdit = Boolean(lesson);
  const [title, setTitle] = useState(lesson?.title ?? "");
  const [journeyId, setJourneyId] = useState(
    lesson?.journeyId != null ? String(lesson.journeyId) : ""
  );
  const [order, setOrder] = useState(String(lesson?.order ?? 0));
  const [content, setContent] = useState(lesson?.content ?? "");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  const journeyOptions = [
    ...journeys.map((j) => ({ value: String(j.id), label: j.title })),
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setFormError("");
    setLoading(true);

    const body = {
      title,
      journeyId: Number(journeyId),
      order: Number(order),
      content,
    };

    try {
      if (isEdit && lesson) {
        await adminApi.updateLesson(lesson.id, body);
      } else {
        await adminApi.createLesson(body);
      }
      router.refresh();
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.errors) {
          setErrors({
            title: err.errors.title?.[0],
            journeyId: err.errors.journeyId?.[0],
            order: err.errors.order?.[0],
            content: err.errors.content?.[0],
          });
        }
        setFormError(err.message);
      } else {
        setFormError(isId ? "Gagal menyimpan pelajaran." : "Failed to save lesson.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={isEdit ? (isId ? "Sunting pelajaran" : "Edit lesson") : (isId ? "Tambah pelajaran" : "Add lesson")}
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
          options={
            journeys.length === 0
              ? [
                  { value: "", label: isId ? "Tidak ada perjalanan" : "No journeys" },
                ]
              : journeyOptions
          }
          required
        />
        <Input
          label={isId ? "Urutan" : "Order"}
          name="order"
          type="number"
          value={order}
          onChange={(e) => setOrder(e.target.value)}
          error={errors.order}
        />
        <Textarea
          label={isId ? "Konten" : "Content"}
          name="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          error={errors.content}
        />

        {formError && <p role="alert" className="text-sm text-danger">{formError}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
            {isId ? "Batal" : "Cancel"}
          </Button>
          <Button type="submit" isLoading={loading}>
            {isEdit ? (isId ? "Simpan" : "Save") : (isId ? "Buat" : "Create")}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
