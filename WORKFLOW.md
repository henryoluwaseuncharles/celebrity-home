# WORKFLOW — Premium Celebrity Discovery, Intelligence & Comparison Platform

Companion to `PROMPT.md`. This file describes (1) how the app works end to end, and (2) the order in which to build it.

---

## 1. System at a glance

```mermaid
flowchart LR
  U[Visitor / User] --> FE[React + Vite + TS + Tailwind<br/>Vercel static hosting]
  FE -->|public reads| FS[(Cloud Firestore)]
  FE -->|auth| FA[Firebase Auth]
  FE -->|/api/*| API[Vercel Functions<br/>protected server API]
  API -->|Admin SDK| FS
  API -->|verify ID token| FA
  API --> AI[AI provider<br/>abstraction layer]
  API --> RS[Research / search provider]
  API --> RL[Rate limiter + cache]
  AC[Firebase App Check] -.protects.-> FS
  AC -.protects.-> API
```

**Rule of thumb:** the browser may read public data directly from Firestore (guarded by security rules). Anything involving secrets, AI, votes, admin writes, or rate limits goes through `/api/*`.

---

## 2. Roles

| Role | Can do |
|---|---|
| Guest | Browse profiles, search, compare, rankings, stories; temporary AI chat (not saved) |
| User | Everything a guest can + favourites, bookmarks, saved comparisons, saved conversations, votes, delete account |
| Admin | Everything above + admin dashboard (content, sources, stats, moderation, limits, audit log) |

Admin role is stored in a custom claim / server-checked `users/{uid}.role`, never trusted from the client.

---

## 3. User workflows

### 3.1 Discover and read a profile
1. Visitor lands on Home → hero search, trending, spotlights.
2. Searches a name (debounced) → suggestions dropdown → `/search?q=` full results, or jumps to `/celebrity/:slug`.
3. Or goes to `/discover` → filters (country, profession, industry, status) + sort + cursor pagination.
4. Profile page loads celebrity doc + its `celebrityStats` + linked `sources` + recent articles.
5. Missing fields are hidden or labelled "Information not available". Estimates show label, date, methodology, source.
6. Actions: Favourite (login prompt if guest), Compare, Ask AI, Report/Correction.

### 3.2 Compare two celebrities
```mermaid
flowchart TD
  A[Open /compare] --> B[Pick celebrity A and B via search]
  B --> C[URL updates: /compare/a-vs-b]
  C --> D[Load both profiles + stats]
  D --> E[Build metric table: net worth, country, profession,<br/>years active, awards, followers, milestones]
  E --> F{Value known for both?}
  F -- No --> G[Show 'Unavailable', no leader]
  F -- Yes --> H{Evidence supports a lead?}
  H -- Yes --> I[Mark leader + show data date]
  H -- No --> G
  E --> J[Data-quality notes + source reliability]
  E --> K[AI comparison summary with citations]
  E --> L[Community vote widget]
  C --> M[Share / save comparison]
```
- Swapping either celebrity keeps the page and rewrites the URL.
- No overall winner unless a transparent, configurable scoring model is shown with inputs, weights, limitations.

### 3.3 AI assistant conversation
```mermaid
sequenceDiagram
  participant U as User
  participant FE as Chat UI
  participant API as POST /api/ai/chat
  participant RL as Rate limit / quota
  participant FS as Firestore
  participant RS as Research provider
  participant AI as AI provider

  U->>FE: Ask question (optional celebrity context)
  FE->>API: message + conversationId + context + ID token (if logged in)
  API->>API: Validate body, size limits, verify token
  API->>RL: Check per-user / per-IP quota
  RL-->>API: ok or 429 with clear message
  API->>FS: Load profile context + recent history (token budget)
  API->>RS: Research if needed (only if configured)
  RS-->>API: Results with real URLs + dates
  API->>AI: Prompt = system rules + context + history + sources
  AI-->>API: Structured answer (stream)
  API-->>FE: Stream: answer, citations, uncertainties, follow-ups
  FE->>FS: Save messages (logged-in users only, via owner-only rules)
```
Rules enforced in the system prompt and post-processing:
- Only cite URLs that came from the research step. Never invent sources, numbers, awards, quotes.
- Label each claim: verified / reported / estimate / opinion / unknown.
- Say plainly when no live search was performed (demo mode or no research key).
- Handle stop, retry, loading, quota exhausted, provider down.
- Guests: conversation lives in memory/session only. Users: saved, reopenable, deletable.

### 3.4 Community vote
1. User opens a matchup (from comparison page or Rankings).
2. Clicks a side → `POST /api/votes` with matchupId + choice (never totals).
3. Server verifies token, checks matchup is open, rate limits, enforces one vote per user in a transaction (vote record + increment counter).
4. Client re-reads totals from Firestore. Results are labelled "community opinion", not fact.

### 3.5 Account lifecycle
Register / login / Google / reset → saved items → account settings → delete account (server function removes user data: favourites, saved comparisons, conversations, vote records tied to uid, then the auth user).

---

## 4. Admin workflow

```mermaid
flowchart TD
  L[Admin logs in] --> G{Server confirms admin role}
  G -- No --> X[403 / redirect]
  G -- Yes --> D[Dashboard]
  D --> C1[Celebrities: create / edit / feature]
  D --> C2[Stats: add net worth estimate + source + date + methodology]
  D --> C3[Sources: add / validate URL / reliability notes]
  D --> C4[Articles: draft → review → publish]
  D --> C5[Taxonomy: countries, categories, professions]
  D --> C6[Moderation: reports queue]
  D --> C7[AI limits + usage stats]
  D --> C8[Audit log]
  C1 & C2 & C3 & C4 & C5 --> AL[Write audit entry on every significant change]
```
Record status flow: `needs review → estimated | verified | disputed`. Only `verified/estimated + published` records are publicly readable.

---

## 5. Data flow and provenance

- **Stable data** → `celebrities` (bio, timeline, awards, links).
- **Changing metrics** → `celebrityStats` (each with value, currency, date, methodology, `isEstimate`, `sourceIds`, review status).
- **Evidence** → `sources` (publisher, URL, dates, reliability notes).
- **Derived** → `comparisons.metricSnapshot` (snapshot with data dates so shared links stay honest).
- When sources conflict, UI shows the range/disagreement, not the biggest number.
- Earnings, revenue, assets and net worth are separate `statType`s, never merged.

---

## 6. Build workflow (what to do, in order)

### Phase 0 — Setup (day 1)
- [ ] Scaffold Vite + React + TS + Tailwind; add React Router, Zod, Recharts, Lucide.
- [ ] Folder structure: `src/{components,pages,hooks,services,types,config,lib}` and `api/`.
- [ ] Firebase project, Firestore, Auth enabled; `.env.example` with placeholders only.
- [ ] Design tokens in Tailwind config (#0B0B0D, #151519, #1C1C21, #D6AD55, #F5F3EF, #AAA8A3).
- [ ] `vercel.json` rewrites so `/api/*` hits functions and everything else serves the SPA.
- [ ] Seed script with clearly labelled **SAMPLE DATA**.

### Phase 1 — Core MVP
1. Layout, navbar, footer, theme, skeleton/empty/error components.
2. Firestore data-access layer + Zod schemas + shared types.
3. Home page wired to data.
4. Discover directory: search, filters, sort, cursor pagination, grid/list.
5. Profile page with provenance labels and sources.
6. Compare engine + shareable URL + unknown-not-zero logic.
7. Minimal admin: celebrity + stat + source CRUD (server-enforced).
8. Basic SEO: titles, meta, canonical, OG, sitemap, robots.txt.
9. Firestore rules v1 + rules tests.

**Exit check:** acceptance items 1–7, 14, 17–18.

### Phase 2 — AI
1. `AIProvider` interface + one adapter + demo-mode mock adapter.
2. `ResearchProvider` interface + one adapter (or "none" fallback).
3. `/api/ai/chat` with validation, token budget, timeouts, structured errors.
4. Rate limiting + quota messages.
5. Chat UI: streaming, stop, retry, clear, citations, follow-up chips, context from profile.
6. `/api/ai/compare` for comparison summary.

**Exit check:** items 8–11.

### Phase 3 — Accounts and engagement
1. Auth screens + protected routes.
2. Favourites, bookmarks, saved comparisons.
3. Saved conversations (owner-only rules) + delete.
4. `/api/votes` transactional voting + matchup UI.
5. Rankings pages with basis, date, sources, empty states.
6. Account deletion workflow.
7. Reporting queue.

**Exit check:** items 12, 13, 15.

### Phase 4 — Editorial and growth
1. Articles (CMS in admin, categories, tags, related, share).
2. Career timelines and success stories.
3. Quizzes and facts.
4. Usage analytics, audit trail view, content refresh workflow.
5. More countries and categories.

### Phase 5 — Hardening and launch
- [ ] Unit tests (utils, compare logic, citation handling), integration tests (critical flows), rules tests (emulator).
- [ ] Accessibility pass: keyboard, focus, contrast, reduced motion, labels.
- [ ] Performance: lazy loading, image sizing, caching of public data.
- [ ] Production build passes; env vars set in Vercel; App Check enabled.
- [ ] README, credentials list, cost notes, implemented / partial / awaiting-credentials list.

**Exit check:** all 20 acceptance scenarios.

---

## 7. API reference (planned)

| Endpoint | Method | Auth | Purpose |
|---|---|---|---|
| `/api/ai/chat` | POST | optional | Conversational answer with citations |
| `/api/ai/research` | POST | optional | Research step only |
| `/api/ai/compare` | POST | optional | Comparison summary |
| `/api/celebrity/search` | GET | none | Search + filters |
| `/api/celebrity/:slug` | GET | none | Cached profile |
| `/api/compare/:slug` | GET | none | Cached comparison |
| `/api/votes` | POST | required | One vote per user per matchup |
| `/api/admin/refresh-stats` | POST | admin | Refresh metrics |

All: validate body, limit size, timeout, structured error `{ error: { code, message } }`, no stack traces.

---

## 8. Security checklist

- [ ] Firestore rules: public read only for published celebrities/articles/public comparisons.
- [ ] Admin writes require server-verified admin role.
- [ ] `users/{uid}/**` readable/writable only by that uid.
- [ ] `matchups.voteCounts` not client-writable.
- [ ] AI and research keys only in server env vars.
- [ ] Per-user and per-IP rate limits on AI and votes.
- [ ] Zod validation on every endpoint and on user content.
- [ ] No secrets committed; `.env` in `.gitignore`.
- [ ] Rules tested in the emulator before deploy.

---

## 9. Cost awareness

| Service | Cost note |
|---|---|
| Firebase Auth / Firestore | Free tier then usage-based reads/writes |
| Vercel | Free hobby tier has limits; function time and bandwidth |
| AI provider | Per-token pricing; free tiers have quotas |
| Research/search API | Per-query pricing or small free quota |

Safeguards: cache public reads and research results, cap tokens per answer, daily per-user quotas, no auto-refresh AI loops, demo mode with no live keys.

---

## 10. Definition of done

The project is done only when the app builds, tests pass, all 20 acceptance scenarios in `PROMPT.md` §12 are verified, no fake success messages or dead buttons remain, and the README honestly lists what is implemented, partial, or awaiting credentials.
