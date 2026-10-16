# CultureBridge — Architecture & ERD

## High-Level Architecture

```
Browser
  ↓
Next.js 16 (Frontend)        ← presentation, interaction, BFF proxy
  ↓ REST (Authorization: Bearer)
Laravel 13 (Backend API)     ← auth, business rules, gamification
  ↓
MySQL 8
```

## Authentication Strategy

- Laravel Sanctum issues plain-text API tokens on login/register.
- Tokens are stored in an **httpOnly cookie** via Next.js Route Handlers (BFF pattern) — never in localStorage.
- Frontend reads token server-side and forwards `Authorization: Bearer <token>` to Laravel.
- Google OAuth uses an authorization-code flow. The Next.js BFF validates a short-lived `state` cookie, Laravel exchanges the code directly with Google, and only the resulting Sanctum token is stored in the browser's `httpOnly` cookie.
- A verified Google email creates a user or links the matching existing account without changing its role. New Google users continue through onboarding.
- Role authorization enforced by Laravel policies + middleware (`role:admin`).

## User Roles

| Role | Access |
| ---- | ------ |
| Guest | Landing, Explore, country previews, one scenario demo |
| User | Dashboard, journeys, lessons, scenarios, quizzes, cultural progress, achievements |
| Admin | Full CMS + analytics |

## ERD (Conceptual)

### User & Profile

- `users` (id, name, email, google_id nullable unique, password, role, xp_total, level, timestamps)
- `user_profiles` (user_id 1:1, origin_country_id, learning_goal, display_name, avatar, preferred_theme, onboarding_completed)
- `user_culture_interests` (user_id, country_id) — M:N pivot

### Content (CMS-driven)

- `countries` (id, name, slug, flag_emoji, flag_image, introduction, sort_order, is_published)
- `categories` (id, name, slug, description)
- `journeys` (id, country_id, category_id, title, slug, description, cover_image, difficulty, sort_order, is_published, xp_reward)
- `lessons` (id, journey_id, title, order, content)
- `expressions` (id, lesson_id, original_text, transliteration, translation, audio_url, usage_explanation, formality, example_situation, sort_order)
- `culture_insights` (id, lesson_id, title, body, sort_order)

### Scenarios (branching story)

- `scenarios` (id, journey_id, title, description, cover_image, is_published)
- `scenario_situations` (id, scenario_id, order, story_text, character_name, character_avatar, illustration_url, is_entry)
- `scenario_choices` (id, situation_id, choice_text, feedback_title, feedback_body, feedback_category, communication_impact, respect_impact, adaptability_impact, cultural_knowledge_impact, next_situation_id nullable)

`next_situation_id = NULL` → end of scenario. Validate no cycles/orphans on save.

### Quizzes

- `quizzes` (id, journey_id, title, is_published)
- `quiz_questions` (id, quiz_id, question_text, type, audio_url, order)
- `quiz_options` (id, question_id, option_text, is_correct, explanation)

### Progress & Gamification

- `user_journey_progress` (user_id, journey_id UNIQUE, status, language_score, culture_score, communication_score, started_at, completed_at)
- `user_lesson_progress` (user_id, lesson_id, completed_at)
- `user_scenario_attempts` (id, user_id, scenario_id, started_at, completed_at, communication_score, respect_score, adaptability_score, cultural_knowledge_score, is_completed)
- `user_scenario_choices` (attempt_id, situation_id, choice_id, selected_at) — decision log
- `quiz_attempts` (id, user_id, quiz_id, started_at, completed_at, score, total, is_passed)
- `quiz_answers` (attempt_id, question_id, option_id)
- `achievements` (id, slug, name, description, icon, xp_reward, requirement_type, requirement_value)
- `user_achievements` (user_id, achievement_id, unlocked_at) UNIQUE
- `xp_transactions` (id, user_id, amount, reason, source_type, source_id, created_at) — audit trail
- `passport_stamps` (id, user_id, country_id, stamp_type, stamp_name, unlocked_at) UNIQUE(user_id, country_id, stamp_type)

## API Endpoints (Conceptual)

```
POST   /api/auth/{register,login,logout,forgot-password,reset-password}
GET    /api/auth/google/authorization-url
POST   /api/auth/google/callback
GET    /api/auth/me

GET    /api/countries
GET    /api/countries/{country}

GET    /api/journeys
GET    /api/journeys/{journey}
GET    /api/journeys/{journey}/lessons
GET    /api/journeys/{journey}/lessons/{lesson}

GET    /api/scenarios/{scenario}
POST   /api/scenarios/{scenario}/attempts
POST   /api/scenarios/attempts/{attempt}/choices
POST   /api/scenarios/attempts/{attempt}/complete

GET    /api/quizzes/{quiz}
POST   /api/quizzes/{quiz}/attempts
POST   /api/quizzes/attempts/{attempt}/submit

GET    /api/me/progress
GET    /api/me/passport
GET    /api/me/achievements
POST   /api/me/onboarding
PATCH  /api/me/profile

/api/admin/*  (role:admin middleware)
```

## Development Phases

| Phase | Focus |
| ----- | ----- |
| 0 | Setup, design system, UI primitives, layout shell ✅ |
| 1 | Auth, onboarding, landing, explore, country, journey list |
| 2 | Lesson player, expressions, culture insight, scenario simulator, word builder |
| 3 | Quiz, XP backend, level, progress tracking |
| 4 | Culture passport, achievements |
| 5 | Admin CMS + analytics |
| 6 | Seed data, testing, SEO, polish |
