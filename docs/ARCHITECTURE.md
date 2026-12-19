# CultureBridge — Architecture & ERD

## High-Level Architecture

```
Browser
  ↓
Next.js 16.4.2 (Frontend)    ← presentation, interaction, BFF proxy
  ↓ REST (Authorization: Bearer)
Laravel 13 (Backend API)     ← auth, business rules, gamification
  ↓
MySQL 8
```

## Authentication Strategy

- Laravel Sanctum issues plain-text API tokens on login/register.
- Tokens are stored in an **httpOnly cookie** (`cb_auth_token`) via Next.js Route Handlers (BFF pattern) — never in localStorage.
- Frontend reads the token server-side and forwards `Authorization: Bearer <token>` to Laravel.
- Google OAuth uses an authorization-code flow. The Next.js BFF validates a short-lived `state` cookie, Laravel exchanges the code directly with Google, and only the resulting Sanctum token is stored in the browser's `httpOnly` cookie.
- A verified Google email creates a user or links the matching existing account without changing its role. New Google users continue through onboarding.
- Role authorization is enforced by Laravel policies + middleware (`role:admin`).

## User Roles

| Role | Access |
| ---- | ------ |
| Guest | Landing, Explore, country previews, one scenario demo |
| User | Dashboard, learning materials, Latihan, Culture Mission/Decision Map, quiz, review, mastery, comparison, passport, achievements, Culture Path, Cross-Cultural Challenge |
| Admin | Full CMS APIs + analytics; a dedicated cross-cultural CMS page is not yet present in the frontend |

## ERD (Conceptual)

### User & Profile

- `users` (id, name, email, google_id nullable, password, role, xp_total, level, timestamps)
- `user_profiles` (user_id 1:1, origin_country_id, active_country_id, display_name, avatar_url, learning_goal, preferred_theme, onboarding_completed)
- `user_culture_interests` (user_id, country_id) — M:N pivot

### Content (CMS-driven)

- `countries` (id, name, slug, flag_emoji, flag_image, introduction, key_topics, latitude, longitude, sort_order, is_published)
- `categories` (id, name, slug, description)
- `journeys` (id, country_id, category_id, title, slug, description, cover_image, difficulty, sort_order, is_required, is_published, xp_reward)
- `lessons` (id, journey_id, title, slug, topic, order, content nullable legacy column, summary, estimated_minutes, is_required, is_published)
- `lesson_sections` (id, lesson_id, type, title, content, metadata, sort_order) — structured reading sections, including optional knowledge checks
- `expressions` (id, lesson_id, original_text, transliteration, translation, audio_url, usage_explanation, formality, example_situation, sort_order, is_published)
- `culture_insights` (id, lesson_id, title, body, sort_order)
- `lesson_practices` (id, lesson_id, expression_id nullable, type, situation, prompt, source_text, expected_answer, tokens JSON, feedback_correct, feedback_retry, culture_note, sort_order, is_required, is_published)
- `lesson_practice_options` (id, lesson_practice_id, expression_id, is_correct, sort_order)

### Culture Mission / Scenarios (branching story)

- `scenarios` (id, journey_id, title, description, cover_image, estimated_duration_minutes, is_published)
- `scenario_situations` (id, scenario_id, order, story_text, character_name, character_avatar, illustration_url, is_entry)
- `scenario_choices` (id, situation_id, choice_text, feedback_title, feedback_body, feedback_category, communication_impact, respect_impact, adaptability_impact, cultural_knowledge_impact, next_situation_id nullable, related_lesson_id nullable)

`next_situation_id = NULL` marks the end of a scenario path. The Decision Map reads the saved attempt choices through the owner-only attempt endpoint.

### Quizzes

- `quizzes` (id, journey_id, title, description, xp_reward, pass_threshold, is_published)
- `quiz_questions` (id, quiz_id, question_text, type, audio_url, order)
- `quiz_options` (id, question_id, option_text, is_correct, explanation, sort_order)

### Culture Comparison

- `comparison_topics` (id, slug, title, title_id, sort_order, is_published)
- `comparison_entries` (id, topic_id, country_id, content, content_id, context_note, context_note_id, source_note, related_lesson_id, is_published)

### Cross-Cultural Challenge

- `cross_cultural_challenges` (id, slug, title, title_id, description, description_id, country_a_id, country_b_id, estimated_minutes, sort_order, is_published)
- `cross_cultural_situations` (id, challenge_id, order, title, title_id, situation, situation_id, learning_objective, related_topic, culture_a_context, culture_a_context_id, culture_b_context, culture_b_context_id, note, note_id)
- `cross_cultural_choices` (id, situation_id, sort_order, text, text_id, suitability, feedback, feedback_id, cultural_reason, cultural_reason_id)
- `cross_cultural_completions` (id, user_id, challenge_id, completed_at)

The catalog is locked until two Culture Paths are completed. Completion is recorded once per user/challenge and rewarded idempotently through the XP ledger.

### Progress & Gamification

- `user_journey_progress` (user_id, journey_id, status, language_score, culture_score, communication_score, practice_completed_at, started_at, completed_at)
- `user_lesson_progress` (user_id, lesson_id, started_at, completed_at)
- `user_practice_progress` (user_id, lesson_practice_id, completed_at, attempts)
- `user_scenario_attempts` (id, user_id, scenario_id, started_at, completed_at, communication_score, respect_score, adaptability_score, cultural_knowledge_score, is_completed)
- `user_scenario_choices` (id, attempt_id, situation_id, choice_id, selected_at, request_key)
- `quiz_attempts` (id, user_id, quiz_id, started_at, completed_at, score, total, is_passed)
- `quiz_answers` (id, attempt_id, question_id, option_id, is_correct)
- `achievements` (id, slug, name, description, icon, xp_reward, requirement_type, requirement_value)
- `user_achievements` (user_id, achievement_id, unlocked_at)
- `xp_transactions` (id, user_id, amount, reason, source_type, source_id, created_at) — audit trail
- `passport_stamps` (id, user_id, country_id, earned_at)

## Runtime Flow Summary

- **Four-stage gating:** `ProgressionService` and the progression controllers enforce Bahan Belajar → Latihan → Culture Mission → Final Challenge. Materials count only required published lessons; optional context materials do not block Latihan.
- **Latihan (Word Builder):** the server returns only public options/tokens; grading and completion happen server-side, with item XP and stage XP recorded idempotently. Wrong answers never expose the correct order; the solution is revealed only after two wrong attempts.
- **Culture Mission:** scenarios persist ordered choices, validate the terminal decision before completion, and expose the Decision Map only to the attempt owner.
- **Derived learning support:** Review Center, Mastery, and recommendations are computed from stored evidence. No AI service or psychometric claim is involved.
- **Culture Path and Passport:** one active culture at a time; stamps are earned only after the required stages are completed. Passport stamps are retained records.
- **Cross-Cultural Challenge:** unlocking, completion, XP, and Passport/achievement integration are backend-authoritative via `CrossCulturalChallengeService`.
- **Content loading:** `DatabaseSeeder` runs the base seeders, content-enrichment seeders, `PracticeSeeder`, `ModuleContentSeeder` (from `database/data/module_content.json`), and `CrossCulturalContentSeeder`, in that order.
- **Admin CMS:** `/api/admin/*` routes require `auth:sanctum` plus the `admin` middleware. Most resources have frontend CMS pages; Cross-Cultural management currently exists as backend API and tests only.

## API Surface

Dokumentasi endpoint lengkap ada di `README.md` bagian 8; sumber otoritatif route adalah `backend/routes/api.php`.

- **Auth & recovery:** register, login, forgot/reset password, Google authorization URL/callback, logout, current user.
- **Public catalog:** countries, journeys, lessons, scenario, and quiz metadata.
- **Authenticated learning:** materials, knowledge checks, practice attempts, scenario attempts/choices/completion, quiz attempts/submission, progress, Culture Path, profile/onboarding, passport, activity, review, mastery, recommendations, achievements, culture comparison, and cross-cultural challenges.
- **BFF proxy:** browser mutations go through Next.js Route Handlers under `frontend/app/api/` (`/api/auth`, `/api/progress/[...action]`, `/api/onboarding`, and `/api/admin/[...action]`).
- **Admin:** analytics, XP rules, achievements read, countries, categories, journeys, lessons (sections/expressions/insights/practices), scenarios (situations/choices), quizzes (questions), comparison topics/entries, cross-cultural challenges (situations/choices), and user management.

## Implemented Modules

| Module | Primary area |
| ------ | ------------ |
| Auth, onboarding, two-language UI, preferences/accessibility | Users + BFF |
| Learning materials, topics, optional context materials, Knowledge Checks | Lessons + sections |
| Latihan / Practice (authored choice and Word Builder exercises) | `lesson_practices`, `user_practice_progress` |
| Culture Mission, Decision Map, Smart Review | Scenarios + attempts |
| Final Challenge / Quiz with threshold | Quizzes + attempts |
| Culture Path, Passport, achievements, XP ledger | Progress + gamification |
| Personalized recommendations, Learning Mastery | Derived backend read models |
| Culture Comparison | Comparison topics/entries |
| Cross-Cultural Challenge | Cross-cultural tables + learner UI |
| Admin CMS and analytics | `/api/admin/*` |

## Current Documentation & Operational Notes

- The content pipeline source (`build_module.py`, `modulCultureBridge.docx`) and the local `verify-material-localization.cjs` script are not present in the repository; generated files remain in `backend/database/data/module_content.json` and `frontend/src/lib/content-module-id.ts`.
- Google OAuth and real password-reset delivery require external credentials/SMTP configuration.
- Next.js `16.4.2` emits a security-upgrade nudge on the first compile/build; the retry succeeds, but the dependency upgrade is still pending.
- Residual security/deployment risks are tracked in [`security-audit.md`](security-audit.md).
