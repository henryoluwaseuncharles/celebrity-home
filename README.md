# Celebrity Home

Celebrity Home is a premium, responsive celebrity discovery, intelligence, and comparison web app built with React, Vite, TypeScript, and Tailwind CSS. It includes celebrity profiles, side-by-side comparison, rankings, editorial stories, an AI assistant endpoint (demo-safe), Firebase-ready auth/data integration, and admin/dashboard scaffolding.

> **Status:** working MVP/demo with sample data. External services (Firebase, AI provider, research provider) are optional and require configuration. No secrets are included.

## What works now (no credentials required)

- **Homepage**: hero search, trending profiles, comparison promo, richest-estimates snapshot, Nigerian/international spotlights, stories, AI assistant CTA.
- **Discover**: search by name/alias, filter by country and category/profession, sort (featured/name/recent/career start), grid/list view, pagination ("Load more"), empty states.
- **Celebrity profiles** (`/celebrity/:slug`): biography, early life, career timeline, major works, awards/nominations, businesses/ventures, estimated net worth (labeled estimate + date + methodology), source links, last reviewed date, related profiles/stories, "Ask AI about this celebrity", correction link.
- **Comparison** (`/compare` and `/compare/:slug`): shareable URL, two-profile selector, metric table (country, profession, years active, awards count, net worth estimate, ventures), unknown values shown as unavailable (never zero), leader only when evidence supports it, no overall winner, evidence note, community vote widget (demo-local) and share link.
- **Rankings**: net worth (sample estimates), Nigeria/international/category views, most-compared matchups, and transparent empty state for "most followed" (insufficient sourced data).
- **Stories**: article list + article detail pages with author/date, body, tags, sources, related stories, correction link.
- **AI assistant**: chat UI, context from profile/compare, follow-up suggestions, conversation clear/new, loading/error/retry, demo mode when no AI key is configured. Responses are structured and never claim live search when none was performed.
- **Auth (Firebase-ready)**: email/password register/login/logout/reset, Google sign-in button (requires Firebase config + provider enabled). Guest browsing works without login.
- **Account**: saved favorites, saved comparisons, saved conversations list/delete (stored in Firestore when configured), account deletion (Firebase Auth account) with notes about full data cleanup.
- **Admin**: dashboard UI with demo-gated admin check, profile draft form (local demo state), source/review/config tabs. Real writes must be server-verified.
- **SEO/accessibility**: per-page titles/meta updates, semantic layout, keyboard-focus styles, responsive mobile/tablet/desktop, robots.txt, sitemap.xml, shareable URLs.
- **Backend API**: validated serverless endpoints with safe demo fallbacks.
- **Tests**: comparison logic unit tests (Vitest).

## Tech stack

- React 18 + Vite + TypeScript
- Tailwind CSS + custom CSS (premium dark editorial design)
- React Router
- Firebase Auth + Cloud Firestore (optional/configured)
- Vercel-style serverless API functions (`/api/*`)
- Zod validation (API)
- Vitest

## Run locally

1. Install **Node.js 20+**.
2. Install dependencies:
   ```bash
   npm install
   ```
3. (Optional) copy env file:
   ```bash
   copy .env.example .env.local
   ```
4. Start dev server:
   ```bash
   npm run dev
   ```
5. Run tests and production build:
   ```bash
   npm test
   npm run build
   ```

The app runs without Firebase/AI credentials using clearly labeled sample data.

## Firebase setup (optional)

1. Create a Firebase project.
2. Enable **Authentication** providers: Email/Password (and Google if desired).
3. Create **Cloud Firestore**.
4. Add a web app and copy config values into `.env.local` (`VITE_FIREBASE_*`).
5. Deploy Firestore rules from `firestore.rules`.
6. (Production) enable Firebase App Check where appropriate.

### Firestore collections (aligned to prompt)

- `celebrities/{celebrityId}` — profile fields (name, slug, aliases, profession, categories, nationality, countryOfOrigin, birthDate, biography, profileImage, imageAttribution, careerStartYear, careerTimeline, awards, businesses, socialLinks, featured, profileStatus, createdAt, updatedAt, lastReviewedAt, sourceIds).
- `celebrityStats/{statId}` — changing metrics (celebrityId, statType, numericValue, currency, displayValue, isEstimate, methodology, sourceIds, observedAt, reviewedAt, reviewStatus).
- `sources/{sourceId}` — provenance (title, publisher, url, publishedAt, accessedAt, sourceType, reliabilityNotes, relevantClaims).
- `articles/{articleId}` — editorial content (title, slug, excerpt, body, category, tags, celebrityIds, coverImage, imageAttribution, authorId, publicationStatus, publishedAt, updatedAt, sourceIds, seoTitle, seoDescription).
- `comparisons/{comparisonId}` — public comparison snapshots.
- `users/{uid}` — user profile (no secrets). Subcollections: `favorites`, `savedComparisons`, `conversations/{id}/messages`.
- `matchups/{matchupId}` — vote counts/status (server-managed).

### Security rules

See `firestore.rules`. Rules enforce:
- public read only for published/public records;
- owner-only access to `users/{uid}/**`;
- no client writes to editorial records, matchups, or vote totals;
- no role escalation by client.

## AI / research setup (optional)

Set server-side env vars (Vercel Project Settings or local server env):

- `AI_API_KEY` — required for live AI text generation.
- `AI_API_URL` — optional (defaults to OpenAI-compatible chat completions endpoint).
- `AI_MODEL` — optional (default `gpt-4o-mini`).
- `SEARCH_API_KEY` / `SEARCH_API_URL` — optional placeholders for a research/search provider.

**Important:** without `AI_API_KEY`, `/api/ai/chat` returns an honest demo response (no web search, no fabricated citations). With an AI key but no research provider, the endpoint can generate text but does **not** perform live web research and should not be treated as verified citation search.

## API endpoints

- `POST /api/ai/chat` — AI chat (validated, rate-limited, demo fallback, structured response).
- `POST /api/ai/compare` — AI comparison summary (scaffold/demo fallback).
- `POST /api/ai/research` — research provider scaffold (honest not-configured response).
- `POST /api/votes` — vote endpoint (validated; requires Firebase Admin/service account for secure server-side transaction enforcement).

## Data & trust notes

- Sample records are included in `src/data/seed.ts` and clearly labeled in UI.
- Net worth values are **estimates** (sample/demo) with dates/methodology notes; not audited financial facts.
- Missing values are shown as unavailable (not zero).
- No fake "live search" claims. No invented citations.

## Implemented

- Full responsive UI (home, discover, profile, compare, rankings, stories, article detail, assistant, auth, account, admin, info pages).
- Search/filter/sort/pagination, shareable compare URLs, metric comparison with unknown handling.
- Seed data model for celebrities/stats/sources/articles/matchups.
- Firebase Auth integration (email/password/reset/Google provider call) and Firestore-ready user data services.
- AI chat endpoint with validation, rate limit, timeout, structured errors, demo fallback.
- Firestore security rules, env template, robots/sitemap, tests, production build.

## Partially implemented / needs credentials

- Firebase-backed persistence (works when env + Firebase project configured).
- AI live responses (needs `AI_API_KEY`; no live web research/citations yet).
- Google sign-in (needs Firebase provider enabled).
- Saved conversation persistence to Firestore (wired; requires Firebase config/auth).
- Server-verified admin role/claims (demo gate only; production needs custom claims + admin API).
- Secure vote transactions (endpoint scaffolded; needs Firebase Admin service account).

## Not implemented yet (production hardening)

- Firestore Admin SDK-backed CRUD endpoints for admin/editorial workflows.
- Real research provider integration + citation retrieval/verification pipeline.
- Distributed rate limiting (current limiter is in-memory per function instance).
- Full account data deletion backend (Auth deletion is client-triggered; Firestore personal-data cleanup should be server-side).
- Firestore emulator rules tests and end-to-end tests.
- Dynamic sitemap generation per deployed domain and dynamic OG image generation.
- Moderation workflows, abuse reporting backend, and production observability.

## Deployment

Deploy to **Vercel** (recommended). `vercel.json` rewrites `/api/*` to serverless functions and SPA routes to `index.html`.

Set env vars in Vercel project settings (server-only vars must NOT use `VITE_` prefix). After deploy, update `sitemap.xml`/canonical URLs to your real domain.

