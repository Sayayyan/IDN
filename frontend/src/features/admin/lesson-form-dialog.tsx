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
  const [topic, setTopic] = useState(lesson?.topic ?? "");
  const [content, setContent] = useState(lesson?.content ?? "");
  const [summary, setSummary] = useState(lesson?.summary ?? "");
  const [estimatedMinutes, setEstimatedMinutes] = useState(
    String(lesson?.estimatedMinutes ?? 5)
  );
  const [isRequired, setIsRequired] = useState(lesson?.isRequired ?? true);
  const [isPublished, setIsPublished] = useState(lesson?.isPublished ?? true);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  const journeyOptions = [
    ...journeys.map((j) => ({ value: String(j.id), label: j.title })),
  ];

  const topicOptions = [
    { value: "", label: isId ? "Tanpa topik" : "No topic" },
    { value: "basics", label: isId ? "Dasar / komunikasi" : "Basics / communication" },
    { value: "school", label: isId ? "Sekolah" : "School" },
    { value: "home", label: isId ? "Rumah" : "Home" },
    { value: "community", label: isId ? "Masyarakat umum" : "Community" },
    { value: "climate", label: isId ? "Iklim & cuaca" : "Climate & weather" },
    { value: "unique", label: isId ? "Hal unik" : "Unique highlights" },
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
      topic: topic || null,
      content,
      summary,
      estimatedMinutes: Number(estimatedMinutes),
      isRequired,
      isPublished,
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
        <Select
          label={isId ? "Topik bahan" : "Material topic"}
          name="topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          options={topicOptions}
        />
        <Textarea
          label={isId ? "Konten" : "Content"}
          name="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          error={errors.content}
        />
        <Textarea
          label={isId ? "Ringkasan" : "Summary"}
          name="summary"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
        />
        <div className="grid grid-cols-2 gap-3">
          <Input
            label={isId ? "Estimasi baca (menit)" : "Reading time (minutes)"}
            name="estimatedMinutes"
            type="number"
            min={1}
            value={estimatedMinutes}
            onChange={(e) => setEstimatedMinutes(e.target.value)}
          />
          <div className="flex flex-col justify-end gap-2 pb-1">
            <label className="flex items-center gap-2 text-sm text-fg">
              <input
                type="checkbox"
                checked={isRequired}
                onChange={(e) => setIsRequired(e.target.checked)}
                className="h-4 w-4 accent-[var(--color-primary)]"
              />
              {isId ? "Materi wajib" : "Required"}
            </label>
            <label className="flex items-center gap-2 text-sm text-fg">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 accent-[var(--color-primary)]"
              />
              {isId ? "Publikasikan" : "Published"}
            </label>
          </div>
        </div>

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
