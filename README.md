# CultureBridge

> Explore Beyond Borders.

**Learn the language. Understand the culture. Connect with the world.**

CultureBridge is an interactive cross-cultural learning platform for students and young people. It combines language learning, cultural understanding, interactive scenarios, situation-based learning, learning journeys, quizzes, gamification, progress tracking, and cultural achievements.

## The Problem

Knowing a language does not automatically mean understanding how to communicate appropriately within another culture. Most language tools teach vocabulary and grammar but skip the cultural context that determines whether communication actually succeeds.

## The Solution

CultureBridge does not only teach users **what to say**, but also:

- what an expression means;
- how to pronounce it;
- when to use it;
- who it is appropriate to use it with;
- the cultural context surrounding it;
- how to apply that knowledge in realistic situations.

## Main Features

- **Culture Journeys** — situation-based learning paths combining language and culture
- **Language Lessons** — contextual expressions with audio, usage, and formality notes
- **Interactive Cultural Scenarios** — branching story simulator with cultural feedback
- **Final Challenges** — quizzes evaluating vocabulary, listening, and cultural context
- **Cultural Progress** — visual record of cultures explored, journeys completed, and milestones earned
- **Achievements & XP** — meaningful progression tied to real learning actions
- **Admin CMS** — manage all educational content without editing source code

## Tech Stack

| Part | Technology |
| ---- | ---------- |
| Frontend | Next.js 16 + TypeScript + Tailwind CSS v4 (App Router) |
| Backend | Laravel 13 (REST API) |
| Database | MySQL 8 |
| Auth | Laravel Sanctum + Google OAuth (httpOnly cookie via Next.js BFF) |

## Architecture

```
IDN/
├── frontend/   # Next.js (presentation & interaction)
├── backend/    # Laravel (auth, business rules, data, gamification)
├── docs/       # Documentation & screenshots
└── README.md
```

Frontend communicates with Laravel through a REST API. Business logic (XP, scores, achievements, completion) lives exclusively in the backend.

## Prerequisites

- [Node.js](https://nodejs.org/) v18+ and npm
- [PHP](https://www.php.net/) v8.3+
- [Composer](https://getcomposer.org/)
- [MySQL](https://www.mysql.com/) v8+
- [Git](https://git-scm.com/)

## Installation

### 1. Backend (Laravel)

```bash
cd backend
composer install
copy .env.example .env       # Windows: copy | macOS/Linux: cp
php artisan key:generate
# Configure DB_* in .env to match your MySQL instance
php artisan migrate
php artisan serve            # http://localhost:8000
```

### 2. Frontend (Next.js)

```bash
cd frontend
npm install
copy .env.example .env.local   # Windows
npm run dev                    # http://localhost:3000
```

### 3. Environment Variables

**Backend** (`backend/.env`):

```env
APP_NAME=CultureBridge
APP_URL=http://localhost:8000
FRONTEND_URL=http://localhost:3000
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=culturebridge
DB_USERNAME=root
DB_PASSWORD=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google
```

**Frontend** (`frontend/.env.local`):

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Google Login Setup

1. Open [Google Cloud Console](https://console.cloud.google.com/) and create or select a project.
2. Configure the OAuth consent screen.
3. Create an **OAuth 2.0 Client ID** with application type **Web application**.
4. Add this authorized redirect URI:

```text
http://localhost:3000/api/auth/google
```

5. Copy the Client ID and Client Secret into `backend/.env` as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
6. Run `php artisan config:clear`, then restart the Laravel server.

Google tokens and the Laravel Sanctum token never enter browser JavaScript. The Next.js BFF validates the OAuth state and stores the Sanctum token in an `httpOnly` cookie.

## Development Commands

| Action | Frontend | Backend |
| ------ | -------- | ------- |
| Dev server | `npm run dev` | `php artisan serve` |
| Build | `npm run build` | - |
| Lint | `npm run lint` | `php artisan lint` (Pint) |
| Migrate | - | `php artisan migrate` |
| Seed | - | `php artisan db:seed` |
| Tests | - | `php artisan test` |

## User Roles

| Role | Access |
| ---- | ------ |
| Guest | Landing, Explore, country previews, one scenario demo |
| User | Dashboard, journeys, lessons, scenarios, quizzes, cultural progress, achievements |
| Admin | Full CMS: countries, journeys, scenarios, quizzes, achievements, users, analytics |

Authorization is enforced by Laravel policies and middleware. The frontend never trusts client-side role checks.

## Accessibility

CultureBridge targets WCAG 2.2 AA where practical:

- Semantic HTML and correct heading hierarchy
- Keyboard navigation with visible focus indicators
- Sufficient color contrast (color is never the sole indicator)
- Form labels, accessible error messages, ARIA only when needed
- Skip-to-content link
- Keyboard-accessible alternatives to drag-and-drop (Word Builder)
- `prefers-reduced-motion` respected
- Light and dark mode with persisted preference

## Project Structure

See `docs/` for the full ERD, API reference, and architecture diagrams.

## License

MIT
