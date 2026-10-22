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
  latitude?: string;
  longitude?: string;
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
  const [latitude, setLatitude] = useState(
    country?.latitude === null || country?.latitude === undefined ? "" : String(country.latitude)
  );
  const [longitude, setLongitude] = useState(
    country?.longitude === null || country?.longitude === undefined ? "" : String(country.longitude)
  );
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
      // Empty string clears the coordinate and removes the map marker.
      latitude: latitude.trim() === "" ? null : latitude.trim(),
      longitude: longitude.trim() === "" ? null : longitude.trim(),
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
            latitude: err.errors.latitude?.[0],
            longitude: err.errors.longitude?.[0],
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
      description={
        isId
          ? "Detail ini dipakai di halaman Jelajah dan perjalanan budaya."
          : "These details appear on the Explore page and in cultural journeys."
      }
      className="max-w-5xl p-6 sm:p-8"
      blurBackdrop
    >
      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-6">
        {/* Two balanced columns: identity on the left, description on the
            right, with breathing room between both columns and rows. */}
        <div className="grid gap-x-10 gap-y-5 md:grid-cols-2">
          <div className="flex flex-col gap-5">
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
              hint={isId ? "Contoh: 🇮🇩" : "For example: 🇮🇩"}
            />
          </div>

          <div className="flex flex-col gap-5">
            <Textarea
              label={isId ? "Pengantar" : "Introduction"}
              name="introduction"
              value={introduction}
              onChange={(e) => setIntroduction(e.target.value)}
              error={errors.introduction}
              rows={5}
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
              hint={
                isId
                  ? "Menentukan urutan tampil pada daftar budaya."
                  : "Controls the position in the culture list."
              }
            />
          </div>
        </div>

        {/* Optional explorer-map coordinates: the country stays in the
            catalog list, it just has no marker on the map when empty. */}
        <div className="grid gap-x-10 gap-y-5 border-t border-border pt-5 sm:grid-cols-2">
          <Input
            label={isId ? "Lintang (opsional)" : "Latitude (optional)"}
            name="latitude"
            type="number"
            inputMode="decimal"
            step="0.001"
            min={-90}
            max={90}
            value={latitude}
            onChange={(e) => setLatitude(e.target.value)}
            error={errors.latitude}
            hint={
              isId
                ? "Antara -90 dan 90. Kosongkan agar budaya tidak tampil di peta."
                : "Between -90 and 90. Leave empty to keep it off the map."
            }
          />
          <Input
            label={isId ? "Bujur (opsional)" : "Longitude (optional)"}
            name="longitude"
            type="number"
            inputMode="decimal"
            step="0.001"
            min={-180}
            max={180}
            value={longitude}
            onChange={(e) => setLongitude(e.target.value)}
            error={errors.longitude}
            hint={
              isId
                ? "Antara -180 dan 180. Dipakai untuk penanda di Peta Penjelajah."
                : "Between -180 and 180. Used for the explorer map marker."
            }
          />
        </div>

        <label className="flex items-center gap-2 border-t border-border pt-5 text-sm text-fg">
          <input
            type="checkbox"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
            className="h-4 w-4 rounded border-border"
          />
          {isId ? "Publikasikan" : "Publish"}
        </label>

        {formError && <p role="alert" className="text-sm text-danger">{formError}</p>}

        <div className="flex justify-end gap-2 border-t border-border pt-5">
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
