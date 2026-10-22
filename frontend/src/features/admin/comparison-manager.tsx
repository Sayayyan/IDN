"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";

export interface ComparisonTopic {
  id: number;
  slug: string;
  title: string;
  titleId: string | null;
  sortOrder: number;
  isPublished: boolean;
}

export interface ComparisonEntry {
  id: number;
  topicId: number;
  countryId: number;
  content: string;
  contentId: string | null;
  contextNote: string | null;
  contextNoteId: string | null;
  sourceNote: string | null;
  relatedLessonId: number | null;
  isPublished: boolean;
}

type TopicDraft = Omit<ComparisonTopic, "id">;
type EntryDraft = Omit<ComparisonEntry, "id">;
type CountryOption = { id: number; name: string };
type JourneyOption = { id: number; countryId: number; isPublished: boolean };
type LessonOption = { id: number; journeyId: number; title: string };
const blankTopic: TopicDraft = { slug: "", title: "", titleId: "", sortOrder: 0, isPublished: false };
const blankEntry: EntryDraft = {
  topicId: 0, countryId: 0, content: "", contentId: "", contextNote: "",
  contextNoteId: "", sourceNote: "", relatedLessonId: null, isPublished: false,
};

async function adminFetch<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const response = await fetch(`/api/admin/${path}`, {
    method,
    credentials: "same-origin",
    headers: { Accept: "application/json", ...(body !== undefined ? { "Content-Type": "application/json" } : {}) },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  if (response.status === 204) return undefined as T;
  const result = await response.json();
  if (!response.ok) {
    const details = Object.values(result.errors ?? {}).flat().join(" ");
    throw new Error(details || result.message || `Request failed (${response.status}).`);
  }
  return result.data as T;
}

function fetchComparisonData() {
  return Promise.all([
    adminFetch<ComparisonTopic[]>("comparison-topics"),
    adminFetch<ComparisonEntry[]>("comparison-entries"),
    adminFetch<CountryOption[]>("countries"),
    adminFetch<JourneyOption[]>("journeys"),
    adminFetch<LessonOption[]>("lessons"),
  ]);
}

export function ComparisonManager({ isId }: { isId: boolean }) {
  const [topics, setTopics] = useState<ComparisonTopic[]>([]);
  const [entries, setEntries] = useState<ComparisonEntry[]>([]);
  const [countries, setCountries] = useState<CountryOption[]>([]);
  const [journeys, setJourneys] = useState<JourneyOption[]>([]);
  const [lessons, setLessons] = useState<LessonOption[]>([]);
  const [topic, setTopic] = useState<TopicDraft>(blankTopic);
  const [entry, setEntry] = useState<EntryDraft>(blankEntry);
  const [topicId, setTopicId] = useState<number | null>(null);
  const [entryId, setEntryId] = useState<number | null>(null);
  const [topicFilter, setTopicFilter] = useState("");
  const [countryFilter, setCountryFilter] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const text = (en: string, id: string) => isId ? id : en;

  const applyData = useCallback(([nextTopics, nextEntries, nextCountries, nextJourneys, nextLessons]: Awaited<ReturnType<typeof fetchComparisonData>>) => {
    setTopics(nextTopics);
    setEntries(nextEntries);
    setCountries(nextCountries);
    setJourneys(nextJourneys);
    setLessons(nextLessons);
  }, []);

  async function load() {
    applyData(await fetchComparisonData());
  }

  useEffect(() => {
    let active = true;
    fetchComparisonData().then((data) => { if (active) applyData(data); }).catch((err: unknown) => {
      if (active) setError(err instanceof Error ? err.message : "Could not load comparison content.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [applyData]);

  async function save(kind: "topic" | "entry", event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setStatus("");
    try {
      const id = kind === "topic" ? topicId : entryId;
      const path = kind === "topic" ? "comparison-topics" : "comparison-entries";
      const draft = kind === "topic" ? topic : entry;
      const body = Object.fromEntries(Object.entries(draft).map(([key, value]) => [key, value === "" ? null : value]));
      await adminFetch(`${path}${id !== null ? `/${id}` : ""}`, id !== null ? "PUT" : "POST", body);
      if (kind === "topic") { setTopic(blankTopic); setTopicId(null); }
      else { setEntry(blankEntry); setEntryId(null); }
      await load();
      setStatus(text("Saved.", "Tersimpan."));
    } catch (err) {
      setError(err instanceof Error ? err.message : text("Save failed.", "Gagal menyimpan."));
    } finally { setBusy(false); }
  }

  async function remove(kind: "topic" | "entry", id: number) {
    if (!window.confirm(kind === "topic"
      ? text("Delete this topic and all its country entries?", "Hapus topik ini beserta seluruh entri negaranya?")
      : text("Delete this entry?", "Hapus entri ini?"))) return;
    setBusy(true);
    setError("");
    setStatus("");
    try {
      await adminFetch(`${kind === "topic" ? "comparison-topics" : "comparison-entries"}/${id}`, "DELETE");
      setTopicId(null); setTopic(blankTopic); setEntryId(null); setEntry(blankEntry);
      await load();
      setStatus(text("Deleted.", "Terhapus."));
    } catch (err) {
      setError(err instanceof Error ? err.message : text("Delete failed.", "Gagal menghapus."));
    } finally { setBusy(false); }
  }

  const topicOptions = [{ value: "0", label: text("Choose topic", "Pilih topik") }, ...topics.map((row) => ({ value: String(row.id), label: isId ? row.titleId || row.title : row.title }))];
  const countryOptions = [{ value: "0", label: text("Choose country", "Pilih negara") }, ...countries.map((row) => ({ value: String(row.id), label: row.name }))];
  const countryJourneyIds = new Set(journeys.filter((row) => row.countryId === entry.countryId && row.isPublished).map((row) => row.id));
  const sourceOptions = [{ value: "", label: text("No related material", "Tanpa bahan terkait") }, ...lessons.filter((row) => countryJourneyIds.has(row.journeyId)).map((row) => ({ value: String(row.id), label: row.title }))];
  if (entry.relatedLessonId && !sourceOptions.some((row) => row.value === String(entry.relatedLessonId))) {
    sourceOptions.push({ value: String(entry.relatedLessonId), label: `${text("Existing material", "Bahan saat ini")} #${entry.relatedLessonId}` });
  }
  const visibleEntries = entries.filter((row) => (!topicFilter || row.topicId === Number(topicFilter)) && (!countryFilter || row.countryId === Number(countryFilter)));

  return (
    <div className="space-y-8" aria-busy={loading || busy}>
      {error && <div role="alert" className="rounded-md border border-danger p-4 text-sm text-danger">{error}</div>}
      <p role="status" className="text-sm text-fg-muted">{loading ? text("Loading…", "Memuat…") : status}</p>
      {!loading && error && <Button variant="outline" disabled={busy} onClick={() => { setError(""); load().catch((err: unknown) => setError(err instanceof Error ? err.message : "Load failed.")); }}>{text("Retry loading", "Muat ulang")}</Button>}

      <section aria-labelledby="comparison-topics-heading" className="space-y-4">
        <h2 id="comparison-topics-heading" className="text-lg font-semibold text-fg">{text("Topics", "Topik")}</h2>
        <form onSubmit={(event) => save("topic", event)} className="rounded-lg border border-border bg-surface p-4">
          <fieldset disabled={busy || loading} className="space-y-4">
            <legend className="mb-3 font-medium text-fg">{topicId ? text("Edit topic", "Sunting topik") : text("Add topic", "Tambah topik")}</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Slug" name="comparison-slug" value={topic.slug} onChange={(e) => setTopic({ ...topic, slug: e.target.value })} required maxLength={120} pattern="[a-z0-9]+(-[a-z0-9]+)*" />
              <Input label={text("Order", "Urutan")} name="comparison-order" type="number" min={0} max={65535} value={topic.sortOrder} onChange={(e) => setTopic({ ...topic, sortOrder: Number(e.target.value) })} required />
              <Input label="Title (English)" name="comparison-title" value={topic.title} onChange={(e) => setTopic({ ...topic, title: e.target.value })} required maxLength={200} />
              <Input label="Judul (Indonesia)" name="comparison-title-id" value={topic.titleId ?? ""} onChange={(e) => setTopic({ ...topic, titleId: e.target.value })} maxLength={200} />
            </div>
            <label className="flex items-center gap-2 text-sm text-fg"><input type="checkbox" checked={topic.isPublished} onChange={(e) => setTopic({ ...topic, isPublished: e.target.checked })} />{text("Published", "Dipublikasikan")}</label>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" isLoading={busy}>{text("Save topic", "Simpan topik")}</Button>
              {topicId !== null && <Button type="button" variant="outline" onClick={() => { setTopicId(null); setTopic(blankTopic); }}>{text("Cancel edit", "Batal sunting")}</Button>}
            </div>
          </fieldset>
        </form>
        {topics.length === 0 && !loading && <p className="text-sm text-fg-muted">{text("No topics yet. Add a topic, then curate country entries below.", "Belum ada topik. Tambahkan topik, lalu susun entri negara di bawah.")}</p>}
        <ul className="space-y-2">
          {topics.map((row) => <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border p-3">
            <div className="min-w-0"><h3 className="break-words font-medium text-fg">{row.title}{row.titleId ? ` / ${row.titleId}` : ""}</h3><p className="break-words text-sm text-fg-muted">{row.slug} · {row.sortOrder} · {row.isPublished ? text("Published", "Terbit") : text("Draft", "Draf")}</p></div>
            <div className="flex gap-2"><Button size="sm" variant="outline" disabled={busy} onClick={() => { setTopicId(row.id); setTopic({ slug: row.slug, title: row.title, titleId: row.titleId, sortOrder: row.sortOrder, isPublished: row.isPublished }); }}>{text("Edit", "Sunting")}<span className="sr-only"> {row.title}</span></Button><Button size="sm" variant="danger" disabled={busy} onClick={() => remove("topic", row.id)}>{text("Delete", "Hapus")}<span className="sr-only"> {row.title}</span></Button></div>
          </li>)}
        </ul>
      </section>

      <section aria-labelledby="comparison-entries-heading" className="space-y-4">
        <h2 id="comparison-entries-heading" className="text-lg font-semibold text-fg">{text("Country entries", "Entri negara")}</h2>
        <form onSubmit={(event) => save("entry", event)} className="rounded-lg border border-border bg-surface p-4">
          <fieldset disabled={busy || loading || topics.length === 0 || countries.length === 0} className="space-y-4">
            <legend className="mb-3 font-medium text-fg">{entryId ? text("Edit entry", "Sunting entri") : text("Add entry", "Tambah entri")}</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Select label={text("Topic", "Topik")} name="entry-topic" options={topicOptions} value={entry.topicId} onChange={(e) => setEntry({ ...entry, topicId: Number(e.target.value) })} />
              <Select label={text("Country", "Negara")} name="entry-country" options={countryOptions} value={entry.countryId} onChange={(e) => setEntry({ ...entry, countryId: Number(e.target.value), relatedLessonId: null })} />
              <Textarea label="Content (English)" name="entry-content" value={entry.content} onChange={(e) => setEntry({ ...entry, content: e.target.value })} required maxLength={20000} rows={4} />
              <Textarea label="Konten (Indonesia)" name="entry-content-id" value={entry.contentId ?? ""} onChange={(e) => setEntry({ ...entry, contentId: e.target.value })} maxLength={20000} rows={4} />
              <Textarea label="Context note (English)" name="entry-context" value={entry.contextNote ?? ""} onChange={(e) => setEntry({ ...entry, contextNote: e.target.value })} maxLength={5000} />
              <Textarea label="Catatan konteks (Indonesia)" name="entry-context-id" value={entry.contextNoteId ?? ""} onChange={(e) => setEntry({ ...entry, contextNoteId: e.target.value })} maxLength={5000} />
              <Textarea label={text("Source note", "Catatan sumber")} name="entry-source" value={entry.sourceNote ?? ""} onChange={(e) => setEntry({ ...entry, sourceNote: e.target.value })} maxLength={2000} />
              <Select label={text("Related material (optional)", "Bahan terkait (opsional)")} name="entry-material" options={sourceOptions} value={entry.relatedLessonId ?? ""} onChange={(e) => setEntry({ ...entry, relatedLessonId: e.target.value ? Number(e.target.value) : null })} />
            </div>
            <p className="text-xs text-fg-muted">{text("Indonesian fields fall back to English. Related materials must be published and belong to this country; the server checks this on save.", "Kolom Indonesia memakai bahasa Inggris jika kosong. Bahan terkait harus diterbitkan dan milik negara ini; server memeriksanya saat disimpan.")}</p>
            <label className="flex items-center gap-2 text-sm text-fg"><input type="checkbox" checked={entry.isPublished} onChange={(e) => setEntry({ ...entry, isPublished: e.target.checked })} />{text("Published", "Dipublikasikan")}</label>
            <div className="flex flex-wrap gap-2"><Button type="submit" disabled={!entry.topicId || !entry.countryId} isLoading={busy}>{text("Save entry", "Simpan entri")}</Button>{entryId !== null && <Button type="button" variant="outline" onClick={() => { setEntryId(null); setEntry(blankEntry); }}>{text("Cancel edit", "Batal sunting")}</Button>}</div>
          </fieldset>
        </form>
        <div className="grid gap-3 sm:grid-cols-2">
          <Select label={text("Filter topic", "Filter topik")} name="filter-topic" options={[{ value: "", label: text("All topics", "Semua topik") }, ...topicOptions.slice(1)]} value={topicFilter} onChange={(e) => setTopicFilter(e.target.value)} />
          <Select label={text("Filter country", "Filter negara")} name="filter-country" options={[{ value: "", label: text("All countries", "Semua negara") }, ...countryOptions.slice(1)]} value={countryFilter} onChange={(e) => setCountryFilter(e.target.value)} />
        </div>
        {!loading && visibleEntries.length === 0 && <p className="text-sm text-fg-muted">{text("No entries for these filters. Nothing is shown to learners until shared topics are published for two learned cultures.", "Belum ada entri untuk filter ini. Pelajar memerlukan topik bersama yang diterbitkan untuk dua budaya yang telah dipelajari.")}</p>}
        <ul className="grid gap-3 lg:grid-cols-2">
          {visibleEntries.map((row) => {
            const heading = `${topics.find((item) => item.id === row.topicId)?.title ?? row.topicId} · ${countries.find((item) => item.id === row.countryId)?.name ?? row.countryId}`;
            return <li key={row.id} className="min-w-0 space-y-3 rounded-lg border border-border p-4">
              <h3 className="break-words font-medium text-fg">{heading}</h3>
              <p className="text-xs text-fg-muted">{row.isPublished ? text("Published", "Terbit") : text("Draft", "Draf")}</p>
              <p className="whitespace-pre-wrap break-words text-sm text-fg">{row.content}</p>
              {row.contentId && <p lang="id" className="whitespace-pre-wrap break-words text-sm text-fg-muted">{row.contentId}</p>}
              <div className="flex gap-2"><Button size="sm" variant="outline" disabled={busy} onClick={() => { setEntryId(row.id); setEntry({ topicId: row.topicId, countryId: row.countryId, content: row.content, contentId: row.contentId, contextNote: row.contextNote, contextNoteId: row.contextNoteId, sourceNote: row.sourceNote, relatedLessonId: row.relatedLessonId, isPublished: row.isPublished }); }}>{text("Edit", "Sunting")}<span className="sr-only"> {heading}</span></Button><Button size="sm" variant="danger" disabled={busy} onClick={() => remove("entry", row.id)}>{text("Delete", "Hapus")}<span className="sr-only"> {heading}</span></Button></div>
            </li>;
          })}
        </ul>
      </section>
    </div>
  );
}
