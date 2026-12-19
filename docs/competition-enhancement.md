# CultureBridge — competition enhancement

## Implementation sequence

The existing Next.js BFF, Sanctum cookie, Laravel domain models, progression engine, and CMS remain in place. Phase completion is recorded only after implementation and verification; the list below is not a claim that every feature is already delivered.

| Phase | Scope | Status |
| --- | --- | --- |
| 1 | Repository audit | Complete |
| 2 | Culture Mission presentation and scenario reliability | Implemented; backend, browser, and CMS checks passed |
| 3 | Stored Decision Map | Implemented; persisted path/reload/owner checks passed |
| 4 | Deterministic personalized learning path | Implemented; backend ranking and dashboard integration checked |
| 5 | Derived Smart Review | Implemented; latest-attempt recovery verified in browser |
| 6 | Authoritative Culture Passport and earned stamps | Implemented; MySQL stage completion, retention, date/count checks passed |
| 7–8 | Comparison content model, CMS, learner UI | Implemented; gates/publication/localization verified; three authored comparison topics seeded |
| 9 | Evidence-based Culture Mastery | Implemented; formulas/sparse evidence, live MySQL, keyboard/48-case page matrix passed |
| 10 | Formative Knowledge Checks | Implemented; Admin round-trip, secrecy, keyboard retry/no-reward, 48-case page matrix passed |
| 11 | Learning preferences and accessibility | Implemented; reading/theme persistence and enlarged-text mobile checks passed |
| 12 | Optional accessible explorer map | Implemented; inlined public-domain land silhouette, Admin-authored country coordinates, keyboard/text alternative, no map dependency; **102-check** browser matrix plus backend coordinate tests passed |
| 13–16 | Responsive, regression/build, demo polish | Local final regression/build/production smoke and demo guide complete; deployment/editorial limitations below |
| 17 | Practice (Latihan) experience and CMS | Implemented; server-graded choice and word-builder exercises with backend-projected options, evidence-based stage completion, DB-driven CMS, localized authored instructions; backend + 75-check browser matrix passed |

The shared-chrome polish that followed phase 17 (account controls in the top-right of both shells, blurred and scrollable dialogs, role-aware *back home*) refines the phase 13–16 presentation work rather than adding a new phase; its evidence is recorded under *Recorded verification (2026-10-19)*.

## Latest integration (commit `77e41ef`, 27 Oktober 2026)

- **Cross-Cultural Challenge** — backend-authoritative country-pair challenges; the catalog stays locked until two Culture Paths are completed. Seeded data has 6 challenges / 18 situations / 54 choices; the default reward is 150 XP (`GAMIFICATION_CROSS_CULTURAL_XP`). Completion is idempotent and exposed in Passport/achievements. Admin CRUD API and tests exist; a dedicated admin UI is not yet present.
- **Module content & enrichment** — `ModuleContentSeeder` imports `database/data/module_content.json`; Korea/UK required content, Japan/Indonesia enrichment, comparison, practice, and cross-cultural seeders run from `DatabaseSeeder` in order.
- **Progress and journey controls** — `GET /api/me/learning-progress`, `DELETE /api/journeys/{journey}/stop`, and the BFF progress route allowlist are wired; learner copy, auth flows, and publication guards were aligned.
- **Verification (19 Desember 2026)** — fresh MySQL `migrate:fresh --seed` succeeded (45 migrations; 4 countries, 7 journeys, 31 lessons, 27 practices, 4 scenarios, 4 quizzes, 6 cross-cultural challenges). Backend suite: **252 tests / 2,787 assertions passed**; ESLint and Pint clean; Next.js `16.4.2` production build succeeded. The first compile hit the built-in security-upgrade nudge and retry succeeded; the dependency upgrade is still pending.

## Audit findings

### Reuse

- Learning Materials: `lessons`, `lesson_sections`, `user_lesson_progress`.
- Culture Insights and expressions: lesson-owned authored content.
- Practice: existing Word Builder interaction (kept for in-material use) plus the journey Latihan stage, now backed by authored `lesson_practices` exercises; the stage keeps its `practice` progression key and legacy completion flag.
- Culture Mission: existing `scenarios`, `scenario_situations`, `scenario_choices`.
- Mission history: `user_scenario_attempts`, `user_scenario_choices`.
- Assessment: existing Quiz/Question/Option/Attempt/Answer models.
- Progress/unlocks: `ProgressionService`; keep stage key `scenario` for compatibility.
- Interests/goals: user culture-interest pivot and `user_profiles.learning_goal`.
- CMS: extend the existing scenario/situation/choice builders.

### Product gaps identified at audit (addressed in phases 4–10)

- Dashboard ranks saved interests but not learning goals. Ranking currently lives in React/server page code and should move to a backend read model.
- Review signals exist in answer and choice records, but there is no derived review endpoint or learning-focused review page.
- Passport is a presentation of progress, not a persisted earned completion stamp. Culture Path completion is currently recalculated; it has no immutable earned-at record.
- Culture comparison requires aligned topic/country cells. Existing lesson insights cannot guarantee a single published entry for each country/topic. Dedicated comparison topics/entries are preferable to country-specific frontend logic.
- Journey score columns are not a Mastery calculation. Compute dimensions from actual evidence; absent evidence must remain unavailable, not zero or an invented percentage.
- Structured lesson sections support future formative checks, but resource serialization/metadata round-trip and answer secrecy need attention before adding a check type.

## Mission implementation contract

Culture Mission is a product name, not a replacement domain. Existing scenario IDs, routes, progression keys, and XP reason/source remain compatible.

- Mission title/description/status reuse existing fields.
- Optional estimated duration is authored in the CMS; do not infer a duration when absent.
- Optional choice → lesson reference connects feedback to the same journey's published learning material.
- Feedback is revealed after the choice; an owner-authorized Decision Map reveals only selected choices.
- Browser mutations use the existing `/api/progress/...` BFF. Never serialize a bearer token as a player prop.
- Use transactions and row locks for authoritative choice/score/completion persistence.
- A terminal decision is required before completion. Calling the completion endpoint must not skip gameplay.
- UUID request keys make retries safe. Reusing a key with a different choice is invalid.
- History is ordered by selection time and record ID; no duplicate decision-history table is introduced.

### Scores

The existing persisted score contract is an accumulated, nonnegative point total for each of four dimensions. Each selected choice contributes `max(0, authored impact)` to each dimension. Negative impacts do not reduce persisted totals. The authenticated player displays totals returned by Laravel, not a parallel React calculation. These are activity points, not percentages, a scientific cultural-competence test, or a psychological assessment.

`respect_score` remains unchanged for compatibility; the learner-facing label is situation awareness. Admin still authors its existing impact field. Guest demo points are illustrative, use the same nonnegative rule, and never persist or award XP.

### Decision Map and reflection

`GET /api/scenarios/attempts/{attempt}` is authenticated and owner-only. It exposes the actual ordered path, selected feedback, authoritative totals, and published related-material links. The frontend verifies the route's scenario ID matches the attempt. A semantic ordered list and native expandable details provide a keyboard-accessible alternative to a graphical path.

Reflection uses actual feedback plus a short reflection prompt. No fabricated strengths, mastery, user decisions, XP, or achievements are generated.

### Content caveat

Existing choice history references authored scenario content rather than frozen content snapshots. Admin edits can change the wording shown for an old decision; destructive edits can remove history through existing foreign-key cascades. Immutable content versioning is not introduced in this phase. Treat published mission deletion/rewiring cautiously; evaluate versioning before offering permanent historical transcripts.

## Practice (Latihan) implementation contract

Latihan is the existing journey `practice` stage, now fed by authored exercises instead of a manual "mark complete" button. Progress, grading, XP, and unlocks stay backend-authoritative, and the in-material Word Builder keeps its formative role.

### Data model

- `lesson_practices` — one row per exercise: `lesson_id`, optional `expression_id`, `type`, optional `situation`/`prompt`/`source_text`, `expected_answer` (locale-independent target-language text), optional `tokens` JSON (explicit segmentation), optional `feedback_correct`/`feedback_retry`/`culture_note`, `sort_order`, `is_required`, `is_published`.
- `lesson_practice_options` — one row per choice option: `lesson_practice_id`, `expression_id`, `is_correct`, `sort_order`, unique per (practice, expression). Option text always comes from the referenced catalog expression, so a label is never copied or translated twice.
- `user_practice_progress` — one row per learner × exercise: `attempts`, `completed_at`.
- Nothing is duplicated: exercises reference the existing expressions and culture insights instead of copying their text into a second store.

### Interaction is authored, never guessed

- The client renders what the authored data says. A practice with **≥2 options and exactly one correct option** is a choice; anything else falls back to the word builder, which keeps legacy rows working.
- A choice that is mis-authored (fewer than two options, or two or more correct) is **not playable**: `isPlayable()` is false, so it is excluded from the learner payload, from the required-progress denominator, and from the grading endpoint (404). The Admin sees the warning instead of the exercise silently changing meaning.
- The word builder is only auto-derived when the answer has **≥3 tokens** (`MIN_WORD_BUILDER_TOKENS`, capped by `MAX_WORD_BUILDERS = 3`); short expressions get authored contextual choices instead. Formality choices are always authored — the seeder never infers register from a word count.
- `formality` and situation-response choices are both authored in the content catalog, so exercises exist for all three types.

### Payload secrecy

`GET /journeys/{slug}/practice` returns the situation, the instruction, the available words or answer options, the authoritative stage stepper, and the XP/level snapshot — never `expected_answer`, the correct order, the correct option, the feedback text, the explanation, or the culture note. Options carry only an id, the catalog label, and its transliteration (deterministically shuffled per exercise); `is_correct` stays on the server. The solution is revealed only after two wrong attempts (`REVEAL_AFTER_ATTEMPTS = 2`), and by then the attempt has already been recorded.

### Grading, XP, progression

- `POST /practices/{practice}/attempts` grades on the server inside a transaction with a row lock: a choice submits one `optionId`, a builder submits the arranged `tokens` (duplicate words, punctuation, and Unicode included). The request shape is decided by the authored interaction, not by the client.
- Item XP (`practice_item_xp`, reason `practice_item_completed`, source `lesson_practice`) is awarded once per required, published exercise; stage XP (`practice_xp`, reason `practice_completed`) is awarded once per journey. Replays report `xpAwarded: 0` rather than restating an older award.
- The stage completes when every required, published, *playable* exercise is correct, or when the legacy `practice_completed_at` flag already exists. Unplayable exercises are excluded from the denominator, so a mis-authored exercise can never make the stage impossible.
- Submitting while the stage is still locked returns 403 `PREREQUISITE_NOT_COMPLETED`; the client explains the prerequisite instead of redirecting to login.
- Exercise progress (evidence) and journey progress (stage status) are separate numbers with separate labels; the exercise footer shows `Latihan n / m` with the backend's own count.
- Level titles live in one place (`backend/config/gamification.php` `level_titles`, mirrored by the ID catalog): the rail, the XP panel and the level-up card read the same title.

### Content rules

- The instruction is either authored (`prompt`, localized through the frontend content catalog like every other seeded string) or composed from `type` plus the translated expression meaning; the server never emits a `meaning` equal to the answer.
- Authored instructions are passed through `tx()`, so an Admin-authored English prompt is shown in Indonesian for the ID locale instead of leaking English into the interface.
- A culture note uses the authored `culture_note`, otherwise the lesson's own insight — skipping any insight that quotes the expected answer, so a note can never spoil the arrangement.
- Feedback has three separate responsibilities: the retry/verdict card states whether the answer was right, `MENGAPA INI TEPAT` explains why it is right (Ungkapan, Arti, Kesopanan, Konteks umum), and `CATATAN BUDAYA` adds cultural context. The culture note never repeats the explanation, and the persistence line is stated exactly once.
- `Arti` always renders the expression's own `translation` from the database; the ID catalog deliberately has no reverse mapping for a gloss that equals another expression, so the meaning cannot be silently overwritten.
- Cultural wording stays contextual ("commonly", "in many situations", "depending on context", "may be considered"). No seeded copy claims a fixed reply to a greeting, and nothing is asserted about what a learner must say.
- `PracticeSeeder` is reconciling and idempotent: it matches desired exercises to existing rows by `(lesson_id, expression_id)` (preferring the same type), updates them in place so learner progress survives, and unpublishes unconsumed leftovers instead of deleting them.

### Learning materials (Bahan Belajar)

- English is the source language for every seeded entity, reading materials included. `database/seeders/LearningMaterialContent.php` is the canonical material copy (title, summary, section headings and bodies); Indonesian lives in the frontend catalog and is keyed by those exact English strings, so a copy edit must touch both files.
- `LearningMaterialSeeder` matches a material by `journey_id` + **slug** (never `order`, so an Admin material at the same position survives) and replaces only the single untitled section produced by `LearningMaterialBackfillSeeder`. Sections an Admin built in the CMS are never overwritten, and re-seeding never duplicates sections.
- Every material carries an optional `topic` (`basics`, `school`, `home`, `community`, `climate`, `unique`). Core materials are backfilled to `basics`; context materials are reading-only. The Bahan Belajar index shows a topic chooser (with a localized live count) once a journey has more than two topics; topic labels are UI-localized, material copy still comes from the backend.
- `ContextMaterialContent.php` holds the ten Japan/Indonesia context materials (5 per country: school, home, community, climate & weather, unique facts). They are seeded as `is_required = false`, so the practice gate (4 required Japan / 2 required Indonesia) never moves for an existing learner.
- `2026_10_20_000005_seed_context_materials.php` applies the same materials to existing installs: it backfills null topics and inserts each material once, keyed by slug (an existing row is left alone, and an order collision moves the new material to the next free slot). `down()` deletes only the exact seeded slug/title pairs.
- `LearningMaterialBackfillSeeder` only converts lessons that still carry legacy `content`; structured materials (empty `content`, curated slug/summary) are skipped so a backfill run cannot rename their URLs.
- `2026_10_20_000003_align_learning_material_copy.php` repairs installs seeded before this rule: it replaces the legacy placeholder section with the authored material and moves titles/headings/summaries to the English source, each update guarded by the exact old copy so Admin edits survive and re-running is a no-op.
- The material check (`verify-material-localization.cjs`) derives every expected string from the PHP source, compiles the catalog, and fails if any seeded string lacks a translation, renders in the wrong language, or a page still shows the legacy placeholder. The script is a local verification tool and is not currently available in the repository; see *Operational and content limitations*.

### Word Builder target language

The builder inside a lesson arranges the sentence in the **language being studied** (`originalText`), never the English gloss: arranging English while learning Indonesian taught the wrong thing. When the original script has no spaces (Japanese), the romanization is arranged instead. The prompt states the meaning (localized, with a "romaji" note when the tokens are romanized), and the circular-translation guard compares the target against that meaning rather than against the stored translation.

### Icon-free action labels

Buttons and text labels carry no arrow characters (`→ ← ↑ ↓`) or arrow icons. Forward motion is expressed by the label itself plus the existing hover/focus treatment; the admin reorder controls read *Naik*/*Turun* (*Up*/*Down*). Only source comments still diagram flows with arrows.

### Country silhouettes (dashboard)

The dashboard's continue card shows the **shape of the culture being studied**, not a world map with a marker. `scripts/generate-country-shapes.mjs` builds the outlines offline from public-domain Natural Earth `ne_110m_admin_0_countries.geojson` (Web Mercator, per-country normalized `viewBox`, Douglas–Peucker simplified) and writes `src/features/explore/country-shapes.ts`; the server component renders an accessible `role="img"` with a localized name. No mapping library and no runtime or build-time download. A culture without outline data still renders the labelled panel — the shape is simply absent, so the card never breaks.

### CMS

`/admin/lessons/{id}` gains a Latihan manager: create/edit/delete/reorder/publish/required, an options editor for choice exercises (add/remove option, mark the single correct one, reorder), and a preview that renders the learner's own interaction core and shows the stored answer, feedback, and culture note. The CMS derives the expected answer from the correct option, re-validates that a choice has ≥2 options with exactly one correct, and flags an exercise whose answer cannot be arranged as "not playable" instead of failing silently for learners. Reordering or moving an exercise always sends its options, so an option set is never wiped by an unrelated edit.

## Shared chrome (admin and learner)

Both app shells keep one convention: the top-right corner owns the account controls, the sidebar owns navigation.

- `AppTopbar` (learner) and `AdminTopbar` (admin) render the language switcher, the theme toggle, and the circular profile menu. The admin top bar is visible at every breakpoint because the sidebar no longer carries those controls.
- Sidebars keep the brand, the navigation and (when unlocked) the logout action only. The learner's "Profil" link was removed from the sidebar; the profile page stays reachable from the avatar menu, which already handled the admin role.
- The admin main column reserves room for the fixed top bar (`lg:pt-20`), so a page header's action button is never covered by it.
- `Dialog` gained an opt-in `blurBackdrop` and stacks above the app chrome (backdrop `z-[60]`, panel `z-[70]`) so the page behind a form card — sidebar and top bar included — is blurred. A tall card scrolls inside the dialog instead of being clipped on short viewports, and clicking the padding or the space around the card still closes it.
- The country form (`/admin/countries`) is a widened two-column card: identity on the left (name, slug, flag emoji), description on the right (introduction, key topics, sort order), with an optional *Latitude*/*Longitude* row (bounded ±90/±180, only used to place the culture on the explorer map) and the publish toggle and actions spanning both columns.
- *Back home* on the error boundary and the 404 page resolves by role: an admin returns to `/admin`, a learner to `/dashboard`, and a signed-out visitor to the landing page. The label states the destination instead of saying "home" while linking elsewhere.

## Verification

Run after each major phase:

```powershell
# backend/
php artisan test --compact
php vendor/bin/pint --dirty --format agent

# frontend/
npm run lint
npm run build
```

Browser checks distinguish actual authenticated content from streamed login/404 responses. The tested viewport matrix is **375, 430, 768, 1024, 1280, and 1440px**, in **ID/EN × light/dark**, with reduced motion. Temporary accounts/content are cleaned up after each run.

### Page layout convention

Both app shells render `main` as a flex column (`app/(app)/layout.tsx`, `app/(public)/layout.tsx`). A page root that only sets `mx-auto max-w-*` therefore **shrink-wraps to its content width**, because auto margins cancel flex stretch — which is what produced the narrow columns and large empty areas on the journey, practice, quiz and mission pages.

Convention for every page root:

- `mx-auto flex w-full max-w-* flex-1 flex-col` — `w-full` restores full width, `flex-1` lets the page own the remaining viewport height.
- Screens that hold a single focus (empty, locked, error, intro, "nothing to continue") centre their card inside `flex flex-1 items-center justify-center` instead of being padded out with filler.
- Space is only ever filled with real, data-driven content (backend figures, real stage names, the learner's own items). Short pages stay short and centred.

Reading and detail pages add a second column instead of one narrow column:

- Page root `mx-auto flex w-full max-w-[1400px] flex-1 flex-col`, then `grid flex-1 items-start gap-8 xl:grid-cols-[minmax(0,1fr)_21rem] xl:gap-10`.
- The reading column keeps its comfortable measure (`max-w-[72ch]`); the rail carries the learner's own context — backend material progress, the journey's material list with the open entry marked `aria-current="page"`, the practice gate, and the saved mission decisions/summary. No decorative filler.
- The rail is a side column only from `xl` (at `lg`/1024px the shell leaves ~704px, too little for a usable side column). Below that it stacks under the content as ordinary cards, so the reading order stays content-first.
- Sticky rails use `xl:sticky xl:top-16`, which clears the fixed top-right language/theme/profile controls.
- Focused activity screens (quiz player, mission player, auth cards, single-focus locked/intro states) stay centred on purpose; the rail is for context around content, not around an in-progress quiz or mission.
- Stat grids (`dl` with several `dt`/`dd` pairs) make each cell `flex h-full flex-col justify-between`, so the values share one baseline even when the labels wrap to a different number of lines (e.g. *Aktivitas pendukung* on Performa Belajar).

### Progress semantics

- The dashboard's continue card names one journey and its bar reports **finished learning stages out of four** (Bahan Belajar, Latihan, Culture Mission, Final Challenge). The percentage and the “n of 4 stages” label come from the same count, so they cannot disagree; progress inside a stage is shown on the journey/materials pages, not claimed by the stage bar.
- Lesson percentages elsewhere (“% pelajaran selesai” on My Learning, “x of y lessons complete” on a journey) are labelled as lessons and keep the real completed/published-lesson ratio.
- The materials stage is gated by **required** materials only. `/me/progress` journey rows carry `requiredLessons`, `requiredCompleted` and `materialsCompleted`; the dashboard, journey page and rail read the same gate, so an unread optional context material never keeps Latihan locked and never makes the card look like it is still in Bahan Belajar.
- The continue card's action resumes the journey it names (its current stage: materials index, practice, mission or quiz). `/continue` resolves the same way — most recently active in-progress journey first, active-culture `nextAction` only as a fallback — so a card that says Japan cannot open Indonesia.

### Recorded verification (2026-10-21)

- The reported “1 of 4 stages done but 100%” came from mixing two metrics: the label counted stages while the bar counted finished lessons (all nine, optional materials included). The card now derives both from `completedStageCount`, so 1 of 4 always reads 25%, 0 of 4 reads 0%, and the component renders the percentage once (right side of the label row) instead of embedding it in the label too.
- The same investigation found the stage derivation still used the all-lesson ratio: a learner with the four required Japan materials read but the five optional ones unread was shown as stuck in Bahan Belajar even though the practice gate was open. `enrichJourneyRows` now counts published lessons and computes the required gate (`requiredLessons`, `requiredCompleted`, `materialsCompleted`) from `is_required`; `currentStageIndex` prefers that authoritative flag. `JourneyProgressSignalsTest` covers required counts, the optional-material case, unpublished drafts and the single-journey detail payload: full suite **217 tests / 2,058 assertions passed**, Pint clean.
- The “Japan card opens Indonesia” report was a destination mismatch: the card was data-driven by most recent activity, but its button pointed at `/continue`, which preferred the active culture's `nextAction`. The button now resumes the card's own journey and stage, and `/continue` prefers the most recently active in-progress journey before falling back to `nextAction`. Browser checks follow the click to `/journeys/meeting-new-people-japan/practice` and `/continue` to the Japan journey page while Indonesia is the active culture.
- The country map column widened from 14/16rem to 16/19rem (lg/xl) and the silhouette from `h-24`/13rem to `h-28`/15rem, so it reads at a glance without competing with the CTA. The learner sidebar's logout section had a second inner `border-t`; it now renders a single separator.
- Browser matrix: **44 checks passed** (ID at 390/768/1024/1280/1440 plus dark at 390, EN at 1440) — stage label and `aria-valuenow` agree (25%/0%), no `100%` claim, the stage chips mark Latihan (then Bahan Belajar once one required material is unread) as current, all four stage dots are visible with distinct accents, the CTA points at the matching stage route, the silhouette measures ≥ 230×100px with a ≥ 290px panel at 1440, exactly one `border-top` above Logout, and no horizontal overflow. A follow-up 1024/430 sweep measured 256/348px panels with no overflow. The run also caught the stage dots using stale accent keys (`language`/`challenge`), which left the first and last dots invisible; the keys now match the stage ids. Screenshots reviewed at 390/1024/1280/1440 in both themes; temporary learner and fixtures removed afterwards.

### Recorded verification (2026-10-20)

- Context materials and topics: `ContextMaterialContent` adds ten reading-only Japan/Indonesia materials (`school`, `home`, `community`, `climate`, `unique`), seeded as optional; the topic chooser filters the index by backend `topic` with `aria-pressed` chips and a live-region count. `ContextMaterialMigrationTest` proves the existing-install migration backfills `basics`, inserts each material once, copies all sections, and leaves an Admin material at the same order untouched; `LearningMaterialSeederTest` proves slug-keyed merging, idempotency and that optional materials never move the required gate; `AdminLearningMaterialTest` proves topic validation, public exposure, and that the admin list carries every editable field. Full suite: **216 tests / 2,037 assertions passed**; Pint, `tsc --noEmit`, ESLint and the production build are clean.
- Browser matrix for this round: **367 checks passed**. Materials index: chip labels and `aria-pressed` state per locale, the live count, per-topic result counts and filtered titles (9 Japan, 7 Indonesia), no horizontal overflow at 375/430/768/1024/1280/1440 in ID/EN. Dashboard: the country panel exists with a non-empty `0 0 100 …` viewBox and a real outline path, a localized `role="img"` name matching the card's country, a map that stays inside the card, and no overflow across ID/EN × light/dark × 390/768/1024/1280/1440. Latihan: the reveal button reads *Lihat Pilihan* / *See choices*, no *Periksa Jawaban* remains, and pressing it after a choice produces feedback. Word Builder: the Indonesian lesson offers *Senang / bertemu / dengan / Anda* with the meaning prompt, the Japanese lesson offers *Ohayou / gozaimasu*, and no English gloss token is arrangeable. No `→ ← ↑ ↓` glyph appears on the landing, materials, dashboard or practice pages.
- The run found one real defect: the admin lessons **list** payload omitted `summary`, `estimatedMinutes`, `topic`, `isRequired` and `isPublished`, so opening *Sunting* from the list and saving would have cleared an existing topic (the older fields were already at risk). The payload now carries every editable field, asserted in `AdminLearningMaterialTest`; the live dialog shows the stored `basics` topic and the reorder controls read *Naik*/*Turun*.
- Screenshot review at 375 and 1440 in both themes: the silhouette is recognisable and centred on mobile, the chips wrap without clipping, the reading material and its rail fill the viewport, and the focused practice/word-builder screens remain centred.

- Phase 12 (optional accessible explorer map): backend gained nullable `countries.latitude`/`longitude` (migration + a slug-keyed backfill of real country centroids that never overwrites an Admin value), exposed on both country resources, validated as optional between ±90/±180, and editable as an optional *Lintang/Bujur* row in the CMS country dialog. `AdminCmsTest` covers coordinate round-trip, clearing, optionality, out-of-range/non-numeric rejection, and public exposure: **205 tests / 1,485 assertions passed**; `pint --test`, `tsc --noEmit`, ESLint and the production build are all clean.
- Explorer map browser matrix: **102 checks passed** (ID/EN × light/dark plus a 375/430/768/1024/1280/1440px sweep). Each run asserts the inlined silhouette is `aria-hidden` decoration, four real markers exist with localized accessible names carrying state + percent, every marker links to its own culture page, dots and callouts stay inside the map with no overlap, the three-state legend, the parallel text list that also covers cultures without coordinates, the "positions are approximate" caption, and that switching layout preserves the live search and status filter. The sweep additionally proves no horizontal overflow, that callouts declutter below 640px while the list still names every culture, and that system reduced motion removes the marker transitions. Keyboard-only Tab reaches a marker, the focus indicator measures a real 1.5× dot scale (13.5px → 20.3px) plus a ring on the callout, and Enter opens the focused culture page. Empty search results keep the honest empty state.
- The run found and fixed two real defects instead of documenting around them: `ExploreSearch` scheduled its debounced URL replace from stale params, which could roll back a new `view`/`status` param (the layout switch appeared to "bounce back"), and the catalog's "Jelajahi …" call to action was a non-interactive `span` styled as a button. The debounce now only rewrites the URL when the field actually changed, and the card CTA plus every map marker/list row link to the real `/explore/{slug}` culture page (verified end to end).
- Admin coordinate round-trip: **22 checks passed** against live MySQL. The dialog keeps its wide two-column layout with the optional coordinate row in place, bounds are enforced by both the browser guard and a 422 from the API (which is also asserted directly), a blocked submit creates nothing, a created culture's coordinates round-trip through the API, appear as a fifth real map marker with honest 0% progress, pre-fill correctly when edited, and the temporary culture is deleted through the UI afterwards, leaving the existing coordinates byte-identical.
- Reading materials localization: the reported page (`/journeys/meeting-new-people-japan/materials/formalitas-dan-hierarki`) rendered English bodies in the Indonesian UI, and `materials`-list summaries were English too. Every seeded material string is now translated, titles/headings were moved to the English source, and three installs' first materials no longer show the legacy greeting lesson under a different title (they were overwritten by the seeder's `order` match while its sections were skipped). `LearningMaterialSeederTest` covers the seeder contract (6 tests), the full suite is **211 tests / 1,659 assertions**, and the material check is **26/26** (ID/EN × six materials + both indexes + journey page, one-language-per-locale, legacy copy absent, 375/768/1280 without overflow).
- Page-fill layout: the reported reading page, the Bahan Belajar index, the lesson page and the Decision Map moved from 720–896px centred columns to the 1400px two-column layout with a real context rail (`JourneyRail`: backend progress, the journey's own materials with the open one marked `aria-current="page"`, the practice gate; Decision Map: mission status, saved-decision count, reflection and links). Browser matrix: **544 checks passed** (4 pages × 375/430/768/1024/1280/1440 × ID/EN × light/dark) asserting no horizontal overflow, a prose measure ≤ 800px, the rail beside the content only from `xl` and stacked below it at smaller widths, the rail landmark name localized per locale, and a sticky offset of 64px. The 26/26 material localization check, `tsc --noEmit`, ESLint and the production build are still clean; screenshots reviewed at 375 and 1440 in both themes. A separate 11-check behaviour run proved the rail is not static decoration: the client-side ID↔EN switch re-renders it in the new language, marking the open material `Tandai Selesai` advances to the next material and the rail moves to “1 dari 4” with a ✓ on the finished one, and a reload keeps the same backend figures. No backend or component logic changed — only page composition and new presentational rail copy derived from existing payload fields.

### Recorded verification (2026-10-19)

- Practice refinement: `PracticeTest` now covers the choice interaction in addition to the builder regressions — option secrecy, single-correct enforcement, mis-authored exclusion from payload/progress/grading, `optionId` validation, and the choice explanation shape. Suite: **204 tests / 1,467 assertions passed**; ESLint and the production build passed.
- Latihan browser matrix: **75 checks × 4 runs (ID/EN × light/dark) = 300 checks passed** against live MySQL. Each run asserts the situation/instruction/option structure in the correct language, the Admin-authored instruction rendered in the learner's locale (no English leak — this check found and fixed a real `tx()` gap), no solution or XP before checking, a disabled check button until an option is picked, `COBA LAGI` with a contextual hint and no explanation/XP on a wrong answer, `TEPAT` with exactly one persistence line and `+10 XP`, the why-panel rows (Ungkapan/Arti/Kesopanan/Konteks umum) with `Arti` showing the database translation, a separate culture note that adds context, `Latihan n / m` plus the required-count footer, the level-up card naming the explorer title exactly once at the authoritative level, the word builder reached and solved through its chips, the stage verdict with its own `+30 XP`, and the mission call to action resolving to `/scenarios/{id}` on a journey that has one (a journey without a published mission honestly falls back to the journey page).
- Practice responsive check: no horizontal overflow at 375/430/768/1024/1280/1440 in every run; the initial, retry, builder, level-up and complete states were screenshot-reviewed in both locales.
- Admin/learner chrome: **160 checks** (ID/EN × 375/430/768/1024/1440) confirmed the top bar is visible with language + theme + profile and does not cover the page action, the sidebars list no profile link and no toggles while keeping logout, and everything behind the country card — sidebar, top bar, content — paints below the blurred backdrop (`backdrop-filter: blur(8px)`, backdrop z=60 over sidebar z=50), with Escape, outside-click and inside-click behaviour intact. A further **30 checks** at 375×667, 430×740, 768×700 and 1280×900 verified the tall card is no longer clipped (it previously started at `top = -144px` with the submit button unreachable) and scrolls to a reachable submit button with body scroll restored on close.
- Error/404 routing: verified in the browser for both roles — an admin gets "Kembali ke dasbor admin" → `/admin`, a learner "Kembali ke dasbor" → `/dashboard`, a visitor "Kembali ke beranda" → `/`.

### Recorded verification (2026-10-18)

- Backend: **198 tests / 1,394 assertions passed**, including final publication-hierarchy, legacy completion, preserved-history, dated-evidence, password-recovery, and Practice regressions. SQLite feature tests are supplemented with live MySQL flows; they are not a substitute for deployment testing.
- Frontend: ESLint passed with no warnings; production build passed (exit 0). `git diff --check` passed; Git only reports platform line-ending conversion warnings.
- Mission: no bearer token in HTML; keyboard-only three-decision flow; persisted ordered Decision Map after reload; owner/branch/idempotency tests; CMS creates duration, situation, terminal choice and related-material link.
- Recommendations/Review: real active-culture recommendation; started-only material appears unfinished; weak completed mission/quiz appear with concrete links; newer successful attempts suppress stale signals.
- Passport: no early stamp; all four stages required; authoritative counts/date; stamp survives switching culture; MySQL strict GROUP BY regression fixed.
- Comparison: two-culture completion gate, published shared topic, bilingual CMS payload, learner pair view at all six widths. CMS browser checks create/edit/reload/publish/unpublish two entries, validate related-material links, and confirm unavailable-pair 422 plus republish recovery. Admin light/dark across six widths and Indonesian labels passed with no page errors. Three example-context topics (six Japan/Indonesia entries) seeded with honest lesson references and variation notes.
- Knowledge Check/Mastery: Admin UI creation and BFF reload preserve private answer/explanation; learner HTML/RSC/API redact them. Native-keyboard wrong → feedback → retry → correct creates no XP/completion/attempt records. Live MySQL Mastery changes from null/no evidence to actual 100/100 fixture results after mission/quiz completion; meters and expandable evidence verified. The two pages passed all **48** ID/EN × light/dark × six-width cases, including expanded formulas and system reduced motion, with zero page errors. Existing Word Builder passed keyboard select/add/remove, click construction/check, and keyboard reset.
- Practice: `PracticeTest` (17 tests) covers payload secrecy, server grading including duplicate words/punctuation/Unicode, wrong-then-correct ordering, reveal after two attempts, the culture-note no-leak guard, per-item and per-stage XP idempotency, required-vs-optional progress, the locked-stage 403, single-token exclusion, the legacy flag, the empty state, and Admin CRUD. Browser verification (67 checks, live MySQL) confirmed the journey context and real stage stepper, the situation/task/answer/pool structure, a disabled check button with an accessible reason, no solution in the HTML before checking, `TRY AGAIN` with no culture note or XP on a wrong attempt, `CORRECT` with the why-panel, culture note and `+10 XP`, the dominant action switching to next-practice or mission continuation, the stage-complete card with `+30 XP`, "Continue to Culture Mission →" resolving to the real `/scenarios/{id}` (with an honest journey fallback where no mission is published), a level-up announcement observed exactly once at the authoritative level, a completed-item badge plus a replay that awards no XP, a clean **24-case matrix** (ID/EN × light/dark × 375/430/768/1024/1280/1440px) with no overflow, missing copy, hidden control, or wrong theme in any case, system reduced motion, and the in-material Word Builder still adding and returning words by click. The admin round-trip (26 checks) created a playable exercise, flagged a single-token exercise as not playable, and deleted both, leaving no QA content behind.
- Practice XP ledger (live MySQL): the practice stage awarded six item awards (60 XP) plus two stage awards (60 XP) for six solved exercises across two journeys, while a replayed exercise recorded three attempts and only one award; achievement XP, where awarded by the existing achievement system, is included in the account total but not in these figures.
- Preferences: larger text/reduced motion/contrast/theme persist after reload; enlarged mobile profile does not overflow. Mobile drawer focus stays inside, Escape closes it, and focus returns to the hamburger. Closed drawer links are not keyboard targets. The ID/EN switcher renders as a compact pill (28px tall, 10px text) while keeping a 44px-tall touch target, verified on the landing page and the app shell.
- Completion BFF: using only the normal httpOnly frontend session, actual UI buttons complete a material and practice; repeat completion returns zero XP; mission unlocks; stored history reopens the Decision Map.
- Production smoke: a temporary `next start --port 3001` instance rendered dashboard/review/passport/mastery/compare/profile at 375px, without token serialization or page errors. Material completion BFF returned 200; guest Passport access redirected to login. The temporary production server was stopped afterwards; development servers were not stopped.
- Account recovery: "Forgot password" now calls the Laravel password broker through the BFF instead of faking a delay. Browser verification at 375px requested a link, read the real link from the configured `log` mailer, reset the password on `/reset-password`, confirmed the token is single-use, the old password is rejected, all previous API sessions are revoked, and the new password signs in; the incomplete-link and mismatch states are explained in ID and EN. The API never reveals whether an email has an account.
- Layout sweep (fills the viewport without filler): the Practice page is now a full-page two-column layout — journey-context header carrying a real four-stage trail, a connected stepper (icon + label + state-coloured connector, `LockIcon`/`CheckIcon` instead of emoji glyphs), an exercise-progress block driven by the backend's `progress.completed`/`percent`, and a right rail (exercise list, real XP/Level, interaction guide) built from the shared `SectionCard`. Screenshot-verified at 375/430/768/1024/1280/1440px (ID, light) plus 1440px dark; at 1440×900 the page's used width went from 537 to 1104px with no horizontal overflow. Re-verified after the refactor: a **33-check** live-MySQL browser run (word chips by click add/return, keyboard Enter, check disabled while incomplete, no solution in the HTML, `TRY AGAIN` with no culture note or XP, `CORRECT` + why-panel + culture note + `+10 XP`, backend-authoritative 1-of-4 / 25% item progress distinct from journey progress, rail marking the finished exercise done, dominant action moving to the next exercise, stepper still on Practice). The same `w-full … flex-1` root convention was applied to journeys, materials, quiz, mission, continue, review and my-learning, with single-focus screens centred; the empty dashboard gained a factual four-stage explainer (its own screenshot check at 1440px and 768px ID light plus 1440px EN dark, and the mission intro at 1440px EN). Dashboard keeps a small trailing gap on the full-progress variant rather than stretching cards.
- Browser scripts/artifacts are local verification tools under the approved OpenCode temporary directory; backend regression tests live in `backend/tests/Feature/`.

## Operational and content limitations

- Google OAuth end-to-end requires the authorized callback `http://localhost:3000/api/auth/google` and rotated valid Google Cloud credentials. Email/password authentication remains available. No credentials are written in these docs.
- Password reset is functional but this environment sets `MAIL_MAILER=log`, so the reset email is written to `backend/storage/logs/laravel.log` rather than delivered to an inbox. The recovery pages show a generic "if an account exists" message (without naming the mailer or guaranteeing delivery), so use the log to follow the link during local demos. Configure a real mail transport (and a queue worker if queued) before relying on recovery for real users.
- Cultural content is authored learning guidance, not a validated scientific dataset. Existing catalog copy still needs editorial/cultural-expert review before public release. Comparison content explicitly distinguishes a situational exercise from universal behavior.
- Knowledge Checks are optional material sections, not a separate quiz/history/XP system; existing materials gain checks only when an Admin authors/publishes them.
- Practice exercises are derived from the authored expression catalog (24 published exercises from 27 seeded rows across the four published journeys, with 3 unpublished rows retained rather than deleted), so their wording still needs language-editor review; journeys without authored exercises would keep the legacy "mark stage complete" action. All three types are authored (`translation` word builders, situation-response and formality choices); a mis-authored choice is excluded from the stage rather than silently graded. A dedicated Focus Mode was deliberately not added: journey routes render inside the shared `(public)` shell, so introducing a second chrome would risk regressing existing navigation; the existing distraction-reduced layout is unchanged.
- Mastery formulas and evidence semantics: [`mastery-method.md`](mastery-method.md). No AI engine or psychometric claim is made.
- Passport stamps are retained records; stamped countries cannot be hard-deleted (409); unpublish instead. Existing scenario transcripts still lack immutable content snapshots, as described above.
- Display preferences are browser-local; they are not silently represented as account-synced preferences. System reduced motion is always respected; audio is opt-in with readable text alternatives.
- The explorer map is optional and dependency-free: its land silhouette is an inlined public-domain Natural Earth 1:110m path (regenerate with `frontend/scripts/generate-world-land.mjs`, Douglas–Peucker 1.5°) and markers come only from coordinates an Admin entered, so a culture without coordinates still appears in the map's text list. Callout labels are hidden below 640px so close neighbours cannot overlap on a short map, and positions are documented as approximate centroids rather than claims about where a culture "is". Automated browser checks are not accessibility certification or cross-browser/load testing.
- No performance/load-capacity claims are made; the README's unverified 8-worker/5× Windows claims were removed. Production hosting/security/backups still need environment-specific validation.
- The content-generation source pipeline (`build_module.py`, `modulCultureBridge.docx`) and the local `verify-material-localization.cjs` script are not in the repository. Generated outputs remain in `backend/database/data/module_content.json` and `frontend/src/lib/content-module-id.ts`; coordinate text changes with the source owner before hand-editing generated catalogs.
- Cross-Cultural Challenge has backend CMS APIs and feature tests but no dedicated admin CMS page yet. The learner catalog and completion flow are present.
- Next.js `16.4.2` currently emits a security-upgrade nudge on the first compile/build (`SecurityFatalError`); a retry succeeds. Dependency upgrade work is pending confirmation.

Demo sequence: [`competition-demo.md`](competition-demo.md). Security audit and remediation record: [`security-audit.md`](security-audit.md).

No commit or push is performed by the agent.
