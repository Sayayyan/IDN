"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { adminApi } from "@/services/admin";
import { ApiError } from "@/services/api";
import type {
  AdminLesson,
  AdminScenario,
  ScenarioChoice,
  ScenarioFeedback,
  ScenarioSituation,
} from "@/types";

interface SituationManagerProps {
  scenario: AdminScenario;
  isId: boolean;
}

const FEEDBACK_OPTIONS: Array<{ value: ScenarioFeedback; labelId: string; labelEn: string }> = [
  { value: "great", labelId: "Sangat baik", labelEn: "Great" },
  { value: "good", labelId: "Baik", labelEn: "Good" },
  { value: "could_be_better", labelId: "Bisa lebih baik", labelEn: "Could be better" },
];

/**
 * Manages the situations of a scenario, plus the nested choices for each
 * situation. Renders an ordered list of situation cards, each containing a
 * ChoiceList.
 */
export function SituationManager({ scenario, isId }: SituationManagerProps) {
  const router = useRouter();
  const situations = (scenario.situations ?? []).slice().sort(
    (a, b) => a.order - b.order
  );

  const [editingSit, setEditingSit] = useState<ScenarioSituation | null>(null);
  const [creatingSit, setCreatingSit] = useState(false);
  const [deletingSit, setDeletingSit] = useState<ScenarioSituation | null>(null);
  const [sitError, setSitError] = useState("");
  const [sitBusy, setSitBusy] = useState(false);

  const handleDeleteSituation = async () => {
    if (!deletingSit) return;
    try {
      setSitBusy(true);
      await adminApi.deleteSituation(scenario.id, deletingSit.id);
      router.refresh();
    } catch (e) {
      setSitError(
        e instanceof ApiError
          ? e.message
          : isId
            ? "Gagal menghapus situasi."
            : "Failed to delete situation."
      );
      setSitBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-heading text-xl font-semibold text-fg">
          {isId ? "Situasi" : "Situations"}
          <span className="ml-2 text-sm font-normal text-text-muted">
            ({situations.length})
          </span>
        </h2>
        <Button size="sm" onClick={() => setCreatingSit(true)}>
          {isId ? "Tambah situasi" : "Add situation"}
        </Button>
      </div>

      {situations.length === 0 ? (
        <p className="rounded-md border border-dashed border-border bg-surface px-4 py-10 text-center text-sm text-text-muted">
          {isId
            ? "Belum ada situasi. Tambahkan situasi pertama untuk memulai percakapan."
            : "No situations yet. Add the first situation to start the conversation."}
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {situations.map((sit) => (
            <div
              key={sit.id}
              className="rounded-md border border-border bg-surface p-5"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">#{sit.order}</Badge>
                    {sit.isEntry && (
                      <Badge variant="primary">
                        {isId ? "Pintu masuk" : "Entry"}
                      </Badge>
                    )}
                    {sit.characterName && (
                      <span className="text-sm font-medium text-fg">
                        {sit.characterName}
                      </span>
                    )}
                  </div>
                  <p className="text-sm leading-relaxed text-text-muted">
                    {sit.storyText}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setEditingSit(sit)}
                  >
                    {isId ? "Sunting" : "Edit"}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-danger hover:text-danger"
                    onClick={() => setDeletingSit(sit)}
                  >
                    {isId ? "Hapus" : "Delete"}
                  </Button>
                </div>
              </div>

              <div className="mt-5 border-t border-border pt-4">
                <ChoiceList
                  scenarioId={scenario.id}
                  journeyId={scenario.journeyId}
                  situation={sit}
                  situations={situations}
                  isId={isId}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {creatingSit && (
        <SituationFormDialog
          open={Boolean(creatingSit)}
          scenarioId={scenario.id}
          isId={isId}
          onClose={() => setCreatingSit(false)}
        />
      )}
      {editingSit && (
        <SituationFormDialog
          open={Boolean(editingSit)}
          scenarioId={scenario.id}
          situation={editingSit}
          isId={isId}
          onClose={() => setEditingSit(null)}
        />
      )}
      <ConfirmDialog
        open={Boolean(deletingSit)}
        title={isId ? "Hapus situasi" : "Delete situation"}
        description={
          isId
            ? `Hapus situasi #${deletingSit?.order}? Pilihan di dalamnya juga akan dihapus. Tindakan ini tidak dapat dibatalkan.`
            : `Delete situation #${deletingSit?.order}? Choices inside will also be removed. This action cannot be undone.`
        }
        confirmLabel={isId ? "Hapus" : "Delete"}
        cancelLabel={isId ? "Batal" : "Cancel"}
        onConfirm={handleDeleteSituation}
        onClose={() => {
          setDeletingSit(null);
          setSitError("");
        }}
      />
      {sitError && (
        <p role="alert" className="text-sm text-danger">
          {sitError}
        </p>
      )}
      {sitBusy && null}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Situation form dialog
// ---------------------------------------------------------------------------

interface SituationFormDialogProps {
  open: boolean;
  scenarioId: number;
  situation?: ScenarioSituation | null;
  isId: boolean;
  onClose: () => void;
}

function SituationFormDialog({
  open,
  scenarioId,
  situation,
  isId,
  onClose,
}: SituationFormDialogProps) {
  const router = useRouter();
  const isEdit = Boolean(situation);
  const [order, setOrder] = useState(String(situation?.order ?? 1));
  const [storyText, setStoryText] = useState(situation?.storyText ?? "");
  const [characterName, setCharacterName] = useState(
    situation?.characterName ?? ""
  );
  const [characterAvatar, setCharacterAvatar] = useState(
    situation?.characterAvatar ?? ""
  );
  const [illustrationUrl, setIllustrationUrl] = useState(
    situation?.illustrationUrl ?? ""
  );
  const [isEntry, setIsEntry] = useState(situation?.isEntry ?? false);
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setLoading(true);

    const body = {
      order: Number(order) || 1,
      storyText,
      characterName: characterName || undefined,
      characterAvatar: characterAvatar || undefined,
      illustrationUrl: illustrationUrl || undefined,
      isEntry,
    };

    try {
      if (isEdit && situation) {
        await adminApi.updateSituation(scenarioId, situation.id, body);
      } else {
        await adminApi.createSituation(scenarioId, body);
      }
      router.refresh();
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message);
      } else {
        setFormError(
          isId ? "Gagal menyimpan situasi." : "Failed to save situation."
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
            ? "Sunting situasi"
            : "Edit situation"
          : isId
            ? "Tambah situasi"
            : "Add situation"
      }
      className="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <Input
          label={isId ? "Urutan" : "Order"}
          name="order"
          type="number"
          value={order}
          onChange={(e) => setOrder(e.target.value)}
        />
        <Textarea
          label={isId ? "Teks cerita" : "Story text"}
          name="storyText"
          value={storyText}
          onChange={(e) => setStoryText(e.target.value)}
          required
        />
        <Input
          label={isId ? "Nama karakter" : "Character name"}
          name="characterName"
          value={characterName}
          onChange={(e) => setCharacterName(e.target.value)}
        />
        <Input
          label={isId ? "URL avatar karakter" : "Character avatar URL"}
          name="characterAvatar"
          value={characterAvatar}
          onChange={(e) => setCharacterAvatar(e.target.value)}
        />
        <Input
          label={isId ? "URL ilustrasi" : "Illustration URL"}
          name="illustrationUrl"
          value={illustrationUrl}
          onChange={(e) => setIllustrationUrl(e.target.value)}
        />
        <label className="flex items-center gap-2 text-sm text-fg">
          <input
            type="checkbox"
            checked={isEntry}
            onChange={(e) => setIsEntry(e.target.checked)}
            className="h-4 w-4 rounded border-border"
          />
          {isId ? "Situasi pintu masuk" : "Entry situation"}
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

// ---------------------------------------------------------------------------
// Choice list (nested under each situation)
// ---------------------------------------------------------------------------

interface ChoiceListProps {
  scenarioId: number;
  journeyId: number;
  situation: ScenarioSituation;
  situations: ScenarioSituation[];
  isId: boolean;
}

function ChoiceList({
  scenarioId,
  journeyId,
  situation,
  situations,
  isId,
}: ChoiceListProps) {
  const router = useRouter();
  const choices = situation.choices ?? [];

  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<ScenarioChoice | null>(null);
  const [deleting, setDeleting] = useState<ScenarioChoice | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      setBusy(true);
      await adminApi.deleteChoice(scenarioId, situation.id, deleting.id);
      router.refresh();
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.message
          : isId
            ? "Gagal menghapus pilihan."
            : "Failed to delete choice."
      );
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-fg">
          {isId ? "Pilihan" : "Choices"}
          <span className="ml-1.5 font-normal text-text-muted">
            ({choices.length})
          </span>
        </h3>
        <Button size="sm" variant="subtle" onClick={() => setCreating(true)}>
          {isId ? "Tambah pilihan" : "Add choice"}
        </Button>
      </div>

      {choices.length === 0 ? (
        <p className="text-xs text-text-subtle">
          {isId
            ? "Belum ada pilihan untuk situasi ini."
            : "No choices for this situation yet."}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {choices.map((c) => {
            const fb = FEEDBACK_OPTIONS.find((o) => o.value === c.feedbackCategory);
            return (
              <li
                key={c.id}
                className="flex flex-col gap-2 rounded-md border border-border bg-surface-elevated p-3 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-fg">
                      {c.choiceText}
                    </span>
                    <Badge
                      variant={
                        c.feedbackCategory === "great"
                          ? "success"
                          : c.feedbackCategory === "good"
                            ? "primary"
                            : "warning"
                      }
                    >
                      {isId ? fb?.labelId : fb?.labelEn}
                    </Badge>
                  </div>
                  <p className="text-xs font-medium text-text-muted">
                    {c.feedbackTitle}
                  </p>
                  <p className="text-xs text-text-subtle">{c.feedbackBody}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setEditing(c)}
                  >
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
              </li>
            );
          })}
        </ul>
      )}

      {creating && (
        <ChoiceFormDialog
          open={Boolean(creating)}
          scenarioId={scenarioId}
          journeyId={journeyId}
          situations={situations}
          situationId={situation.id}
          isId={isId}
          onClose={() => setCreating(false)}
        />
      )}
      {editing && (
        <ChoiceFormDialog
          open={Boolean(editing)}
          scenarioId={scenarioId}
          journeyId={journeyId}
          situations={situations}
          situationId={situation.id}
          choice={editing}
          isId={isId}
          onClose={() => setEditing(null)}
        />
      )}
      <ConfirmDialog
        open={Boolean(deleting)}
        title={isId ? "Hapus pilihan" : "Delete choice"}
        description={
          isId
            ? `Hapus pilihan "${deleting?.choiceText}"? Tindakan ini tidak dapat dibatalkan.`
            : `Delete choice "${deleting?.choiceText}"? This action cannot be undone.`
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
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
      {busy && null}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Choice form dialog
// ---------------------------------------------------------------------------

interface ChoiceFormDialogProps {
  open: boolean;
  scenarioId: number;
  journeyId: number;
  situations: ScenarioSituation[];
  situationId: number;
  choice?: ScenarioChoice | null;
  isId: boolean;
  onClose: () => void;
}

function ChoiceFormDialog({
  open,
  scenarioId,
  journeyId,
  situations,
  situationId,
  choice,
  isId,
  onClose,
}: ChoiceFormDialogProps) {
  const router = useRouter();
  const isEdit = Boolean(choice);
  const [choiceText, setChoiceText] = useState(choice?.choiceText ?? "");
  const [feedbackTitle, setFeedbackTitle] = useState(
    choice?.feedbackTitle ?? ""
  );
  const [feedbackBody, setFeedbackBody] = useState(choice?.feedbackBody ?? "");
  const [feedbackCategory, setFeedbackCategory] = useState<ScenarioFeedback>(
    choice?.feedbackCategory ?? "good"
  );
  const [communicationImpact, setCommunicationImpact] = useState(
    String(choice?.communicationImpact ?? 0)
  );
  const [respectImpact, setRespectImpact] = useState(
    String(choice?.respectImpact ?? 0)
  );
  const [adaptabilityImpact, setAdaptabilityImpact] = useState(
    String(choice?.adaptabilityImpact ?? 0)
  );
  const [culturalKnowledgeImpact, setCulturalKnowledgeImpact] = useState(
    String(choice?.culturalKnowledgeImpact ?? 0)
  );
  const [nextSituationId, setNextSituationId] = useState(
    choice?.nextSituationId ? String(choice.nextSituationId) : ""
  );
  const [relatedLessonId, setRelatedLessonId] = useState(
    choice && choice.relatedLessonId === undefined
      ? "__keep"
      : choice?.relatedLessonId != null
        ? String(choice.relatedLessonId)
        : ""
  );
  const [materials, setMaterials] = useState<AdminLesson[]>([]);
  const [materialsLoading, setMaterialsLoading] = useState(true);
  const [materialsError, setMaterialsError] = useState(false);
  const [materialsRetry, setMaterialsRetry] = useState(0);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;

    adminApi.lessons(journeyId)
      .then((lessons) => {
        if (active) {
          setMaterials(lessons.filter((lesson) => lesson.journeyId === journeyId));
          setMaterialsError(false);
        }
      })
      .catch(() => {
        if (active) setMaterialsError(true);
      })
      .finally(() => {
        if (active) setMaterialsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [journeyId, materialsRetry]);

  const destinations = situations.filter(
    (s) => s.scenarioId === scenarioId && s.id !== situationId
  );
  const keepUnknownRelation = Boolean(choice && choice.relatedLessonId === undefined);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setLoading(true);

    setFieldErrors({});

    const body = {
      choiceText,
      feedbackTitle,
      feedbackBody,
      feedbackCategory,
      communicationImpact: Number(communicationImpact) || 0,
      respectImpact: Number(respectImpact) || 0,
      adaptabilityImpact: Number(adaptabilityImpact) || 0,
      culturalKnowledgeImpact: Number(culturalKnowledgeImpact) || 0,
      nextSituationId: nextSituationId ? Number(nextSituationId) : null,
      ...(relatedLessonId === "__keep"
        ? {}
        : { relatedLessonId: relatedLessonId ? Number(relatedLessonId) : null }),
    };

    try {
      if (isEdit && choice) {
        await adminApi.updateChoice(
          scenarioId,
          situationId,
          choice.id,
          body
        );
      } else {
        await adminApi.createChoice(scenarioId, situationId, body);
      }
      router.refresh();
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        setFieldErrors({
          relatedLessonId: err.errors?.relatedLessonId?.[0] ?? "",
          nextSituationId: err.errors?.nextSituationId?.[0] ?? "",
        });
        setFormError(err.message);
      } else {
        setFormError(
          isId ? "Gagal menyimpan pilihan." : "Failed to save choice."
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
            ? "Sunting pilihan"
            : "Edit choice"
          : isId
            ? "Tambah pilihan"
            : "Add choice"
      }
      className="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <Input
          label={isId ? "Teks pilihan" : "Choice text"}
          name="choiceText"
          value={choiceText}
          onChange={(e) => setChoiceText(e.target.value)}
          required
        />
        <Input
          label={isId ? "Judul umpan balik" : "Feedback title"}
          name="feedbackTitle"
          value={feedbackTitle}
          onChange={(e) => setFeedbackTitle(e.target.value)}
          required
        />
        <p className="rounded-md border border-border bg-surface-elevated p-3 text-xs leading-relaxed text-text-muted">
          {isId
            ? "Jelaskan mengapa pilihan ini sesuai atau kurang sesuai dalam situasi, hubungan, dan lingkungan ini. Gunakan bahasa seperti ‘dapat’ atau ‘sering’, bukan klaim bahwa semua orang dari suatu budaya selalu bertindak sama."
            : "Explain why this choice works or needs care in this setting and relationship. Use contextual language such as ‘can’ or ‘often’; avoid claims that everyone from a culture always behaves the same way."}
        </p>
        <Textarea
          label={isId ? "Isi umpan balik" : "Feedback body"}
          name="feedbackBody"
          value={feedbackBody}
          onChange={(e) => setFeedbackBody(e.target.value)}
          required
        />
        <Select
          label={isId ? "Kategori umpan balik" : "Feedback category"}
          name="feedbackCategory"
          value={feedbackCategory}
          onChange={(e) =>
            setFeedbackCategory(e.target.value as ScenarioFeedback)
          }
          options={FEEDBACK_OPTIONS.map((o) => ({
            value: o.value,
            label: isId ? o.labelId : o.labelEn,
          }))}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label={isId ? "Dampak komunikasi" : "Communication impact"}
            name="communicationImpact"
            type="number"
            value={communicationImpact}
            onChange={(e) => setCommunicationImpact(e.target.value)}
          />
          <Input
            label={isId ? "Dampak rasa hormat" : "Respect impact"}
            name="respectImpact"
            type="number"
            value={respectImpact}
            onChange={(e) => setRespectImpact(e.target.value)}
          />
          <Input
            label={isId ? "Dampak adaptabilitas" : "Adaptability impact"}
            name="adaptabilityImpact"
            type="number"
            value={adaptabilityImpact}
            onChange={(e) => setAdaptabilityImpact(e.target.value)}
          />
          <Input
            label={
              isId ? "Dampak pengetahuan budaya" : "Cultural knowledge impact"
            }
            name="culturalKnowledgeImpact"
            type="number"
            value={culturalKnowledgeImpact}
            onChange={(e) => setCulturalKnowledgeImpact(e.target.value)}
          />
        </div>
        <Select
          label={isId ? "Situasi berikutnya" : "Next situation"}
          name="nextSituationId"
          value={nextSituationId}
          onChange={(e) => setNextSituationId(e.target.value)}
          error={fieldErrors.nextSituationId}
          options={[
            { value: "", label: isId ? "Akhiri cabang" : "End branch" },
            ...(nextSituationId && !destinations.some((s) => String(s.id) === nextSituationId)
              ? [{ value: nextSituationId, label: isId ? "Tujuan tersimpan (periksa alur)" : "Saved destination (review flow)" }]
              : []),
            ...destinations.map((s) => ({
              value: String(s.id),
              label: `#${s.order} · ${s.characterName ? `${s.characterName}: ` : ""}${s.storyText.slice(0, 80)}`,
            })),
          ]}
        />
        <div className="space-y-2">
          <Select
            label={isId ? "Materi terkait (opsional)" : "Related material (optional)"}
            name="relatedLessonId"
            value={relatedLessonId}
            onChange={(e) => setRelatedLessonId(e.target.value)}
            disabled={materialsLoading}
            error={fieldErrors.relatedLessonId}
            options={[
              ...(keepUnknownRelation
                ? [{ value: "__keep", label: isId ? "Pertahankan tautan tersimpan" : "Keep existing link" }]
                : []),
              { value: "", label: isId ? "Tanpa materi terkait" : "No related material" },
              ...(relatedLessonId && relatedLessonId !== "__keep" && !materials.some((m) => String(m.id) === relatedLessonId)
                ? [{ value: relatedLessonId, label: isId ? "Materi tersimpan (tidak tersedia di daftar)" : "Saved material (unavailable in list)" }]
                : []),
              ...materials.map((m) => ({ value: String(m.id), label: m.title })),
            ]}
          />
          <p role="status" className="text-xs text-text-muted">
            {materialsLoading
              ? (isId ? "Memuat materi…" : "Loading materials…")
              : materialsError
                ? (isId ? "Materi gagal dimuat. Tautan tersimpan tetap dipertahankan kecuali Anda mengubahnya." : "Materials could not load. Existing links are preserved unless you change them.")
                : materials.length === 0
                  ? (isId ? "Belum ada materi dalam perjalanan ini." : "No materials in this journey yet.")
                  : (isId ? "Hanya materi dari perjalanan misi ini yang ditampilkan." : "Only materials from this mission’s journey are listed.")}
          </p>
          {materialsError && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={materialsLoading}
              onClick={() => {
                setMaterialsLoading(true);
                setMaterialsRetry((value) => value + 1);
              }}
            >
              {isId ? "Muat ulang materi" : "Retry materials"}
            </Button>
          )}
        </div>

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
