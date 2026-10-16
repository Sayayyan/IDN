"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog } from "@/components/ui/dialog";
import { adminApi } from "@/services/admin";
import { ApiError } from "@/services/api";
import type { AdminCountry } from "@/types";

interface CountryFormDialogProps {
  open: boolean;
  country?: AdminCountry | null;
  isId: boolean;
  onClose: () => void;
}

interface FieldErrors {
  name?: string;
  slug?: string;
  introduction?: string;
}

export function CountryFormDialog({
  open,
  country,
  isId,
  onClose,
}: CountryFormDialogProps) {
  const router = useRouter();
  const isEdit = Boolean(country);
  const [name, setName] = useState(country?.name ?? "");
  const [slug, setSlug] = useState(country?.slug ?? "");
  const [flagEmoji, setFlagEmoji] = useState(country?.flagEmoji ?? "");
  const [introduction, setIntroduction] = useState(country?.introduction ?? "");
  const [keyTopics, setKeyTopics] = useState((country?.keyTopics ?? []).join(", "));
  const [sortOrder, setSortOrder] = useState(String(country?.sortOrder ?? 0));
  const [isPublished, setIsPublished] = useState(country?.isPublished ?? false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setFormError("");
    setLoading(true);

    const body = {
      name,
      slug: slug || undefined,
      flagEmoji: flagEmoji || undefined,
      introduction: introduction || undefined,
      keyTopics: keyTopics
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      sortOrder: Number(sortOrder) || 0,
      isPublished,
    };

    try {
      if (isEdit && country) {
        await adminApi.updateCountry(country.id, body);
      } else {
        await adminApi.createCountry(body);
      }
      router.refresh();
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.errors) {
          setErrors({
            name: err.errors.name?.[0],
            slug: err.errors.slug?.[0],
            introduction: err.errors.introduction?.[0],
          });
        }
        setFormError(err.message);
      } else {
        setFormError(isId ? "Gagal menyimpan negara." : "Failed to save country.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={isEdit ? (isId ? "Sunting negara" : "Edit country") : (isId ? "Tambah negara" : "Add country")}
      className="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <Input
          label={isId ? "Nama" : "Name"}
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.name}
          required
        />
        <Input
          label={isId ? "Slug (opsional)" : "Slug (optional)"}
          name="slug"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          error={errors.slug}
          hint={isId ? "Otomatis dari nama jika dikosongkan." : "Auto-generated from name if empty."}
        />
        <Input
          label={isId ? "Emoji bendera" : "Flag emoji"}
          name="flagEmoji"
          value={flagEmoji}
          onChange={(e) => setFlagEmoji(e.target.value)}
        />
        <Textarea
          label={isId ? "Pengantar" : "Introduction"}
          name="introduction"
          value={introduction}
          onChange={(e) => setIntroduction(e.target.value)}
          error={errors.introduction}
        />
        <Input
          label={isId ? "Topik utama (pisahkan koma)" : "Key topics (comma-separated)"}
          name="keyTopics"
          value={keyTopics}
          onChange={(e) => setKeyTopics(e.target.value)}
        />
        <Input
          label={isId ? "Urutan" : "Sort order"}
          name="sortOrder"
          type="number"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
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
