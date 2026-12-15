# PROJECT: PREMIUM CELEBRITY DISCOVERY, INTELLIGENCE & COMPARISON PLATFORM

## 1. Your role

Act as a senior full-stack developer, UI/UX designer, Firebase architect, AI engineer and SEO specialist.

Build a production-minded, responsive web application for discovering celebrities, learning about their backgrounds and success, comparing two celebrities, exploring entertainment information, and asking an AI assistant research questions with reliable sources.

Do not build merely a static landing page or a frontend mockup. Implement the actual working application, database integration, navigation, authentication, comparison engine, AI chat backend, and administrative tools.

If an external service requires credentials, implement the integration, create an example environment file, document the setup, and provide a useful demo or graceful fallback until credentials are configured. Never pretend an integration is working when it is not.

## 2. Product vision

Create a premium entertainment intelligence platform covering Nigerian and international celebrities.

The platform should help users answer questions such as:
- Who is this celebrity?
- Which country are they from?
- How did they become famous?
- What is their estimated net worth?
- How did they build their career?
- What businesses and income sources are publicly documented?
- What awards and achievements have they earned?
- How do two celebrities compare?
- What are the most important events in their careers?
- What reliable information is available about their recent activities?
- Can I ask follow-up questions and have a continuous AI conversation about these subjects?

The product must combine celebrity profiles, research-backed articles, side-by-side comparisons, community interaction, rankings and a conversational AI research assistant.

## 3. Design system and brand direction

Create a sophisticated, editorial, premium dark interface.

Visual direction:
- Main background: near-black, approximately #0B0B0D.
- Secondary surfaces: #151519.
- Cards: #1C1C21.
- Primary accent: elegant gold, approximately #D6AD55.
- Primary text: #F5F3EF.
- Secondary text: #AAA8A3.
- Borders: subtle dark grey.
- Success and error colours must remain accessible.

Use refined typography, cinematic celebrity imagery, spacious layouts, subtle transitions, elegant charts, clean icons and high-quality responsive cards.

Avoid excessive gold, glowing effects everywhere, oversized gradients, cluttered layouts and generic template aesthetics.

The finished site should feel like a combination of a premium entertainment publication, a celebrity research database and a modern interactive web application.

Use original branding. Do not copy the exact identity or layout of an existing entertainment brand.

## 4. Technology stack

Use:
- React.
- Vite.
- TypeScript.
- Tailwind CSS.
- React Router.
- Firebase Authentication.
- Cloud Firestore.
- Firebase App Check where appropriate.
- A protected server-side API for AI requests and external research.
- Recharts or another lightweight charting library when useful.
- Lucide icons.
- A suitable schema validation library such as Zod.

Deployment should support Vercel, with Firebase Hosting as an alternative.

Prefer inexpensive or free-tier services where available. Avoid unnecessary paid dependencies, complex microservices and heavy packages.

Do not use localStorage as the primary database. It may be used for non-sensitive preferences or temporary guest state.

## 5. Website pages

### A. Homepage

Build a premium homepage containing:

1. A responsive navigation bar with logo, search, Discover, Compare, Rankings, Stories and AI Assistant.
2. A striking hero section with the headline:
   "Discover the People Behind the Fame."
3. A prominent celebrity search field.
4. Trending celebrity profiles.
5. A celebrity-versus-celebrity comparison section.
6. Richest celebrities and notable wealth rankings.
7. Nigerian celebrity spotlight.
8. International celebrity spotlight.
9. Recent, sourced entertainment stories.
10. Career success stories and timelines.
11. Interesting facts and quizzes.
12. A prominent invitation to ask the AI assistant.
13. A footer containing About, Contact, Privacy, Terms and Corrections.

All sections must use actual database data where available. Use clearly identified sample records during development, not fabricated claims presented as real facts.

### B. Celebrity discovery

Create a searchable celebrity directory with:
- Search by name.
- Filter by country.
- Filter by profession.
- Filter by industry.
- Filter by achievements or career status where supported.
- Sort by name, recently updated, or documented popularity.
- Pagination or cursor-based loading.
- Responsive grid and list views.
- Empty states, loading skeletons and error handling.

Include categories such as:
- Musicians.
- Actors and actresses.
- Athletes.
- Entrepreneurs.
- Content creators.
- Television personalities.
- Comedians.
- Other public figures.

Country filters must include Nigeria and international countries.

### C. Individual celebrity profile

Each celebrity must have a dedicated, shareable, SEO-friendly route such as /celebrity/davido.

Include:
- Display name and verified alternative names.
- Profession and nationality or country of origin, with precise distinctions.
- Birth date or age when reliably documented.
- Career start and breakthrough.
- Biography and early life.
- Education where reliably documented and relevant.
- Career timeline.
- Major works.
- Awards and nominations.
- Publicly documented businesses and ventures.
- Estimated net worth and methodology.
- Known income sources, clearly distinguished from speculation.
- Social media links from verified or trusted sources.
- Recent sourced stories.
- Related celebrities.
- Suggested comparisons.
- "Ask AI about this celebrity" button.
- Source list, last-reviewed date and correction link.

Do not show empty fields as if information is known. Hide missing sections or label them "Information not available."

The AI button should open a chat with the selected celebrity already provided as context.

### D. Celebrity comparison engine

Create a dedicated route such as /compare.

Allow users to search for and select two celebrities, then generate a shareable comparison URL.

Compare available data across:
- Estimated net worth.
- Country of origin.
- Profession.
- Years active.
- Awards and nominations.
- Major career milestones.
- Businesses and documented ventures.
- Social media followers, where current data is available.
- Publicly documented achievements.
- Career reach and influence, only where measurable data exists.

Comparison requirements:
1. Display both celebrity portraits and names.
2. Use a responsive two-column layout on desktop and stacked cards on mobile.
3. Use clear metrics, tables and charts where meaningful.
4. Display the date of the underlying data.
5. Identify which celebrity leads each metric only when the evidence supports it.
6. Treat unknown values as unknown, not zero.
7. Do not present estimated wealth as verified financial information.
8. Explain differences in data quality and source reliability.
9. Provide an AI-generated comparison summary with citations.
10. Include a community vote that does not masquerade as an objective fact.
11. Allow users to share a comparison.
12. Support changing either celebrity without losing the comparison page.

Do not automatically declare an overall winner without a transparent, configurable scoring system. If a score is implemented, explain its inputs, weights and limitations.

### E. Rankings and leaderboards

Build rankings for:
- Richest celebrities by estimated net worth.
- Nigerian celebrity rankings.
- International celebrity rankings.
- Musicians.
- Actors.
- Athletes.
- Content creators.
- Most followed celebrities, when current figures are available.
- Most compared celebrities.
- Most popular community matchups.

Every ranking must display its ranking basis, last-updated date and relevant sources.

Do not fabricate ranking data. If there is insufficient evidence, show a transparent empty state.

### F. Celebrity stories and articles

Create an editorial content section with:
- Career breakdowns.
- Success stories.
- Celebrity business profiles.
- Biographical features.
- Comparison analyses.
- Publicly documented career milestones.
- Recent entertainment developments.

Every factual article must contain a title, author or editorial attribution, publication date, relevant images, source links and correction information.

Do not scrape and republish complete copyrighted articles. Use original writing, factual summaries and properly licensed media.

Implement categories, tags, related articles, search and social sharing.

### G. AI research assistant

Build an interactive AI assistant accessible from the navigation, homepage and individual celebrity pages.

The assistant must support continuous one-on-one conversation, contextual follow-up questions and source-backed answers.

Examples:
- "How did Davido become successful?"
- "Compare Wizkid and Burna Boy's career achievements."
- "What are the publicly reported estimates of Rihanna's net worth?"
- "Which businesses has this celebrity publicly announced?"
- "Explain the important events in this actor's career."
- "What changed in this celebrity's career during the last year?"
- "Which claims in this answer are verified and which are estimates?"

AI behaviour:
1. Answer naturally and clearly.
2. Research using configured, permitted search or retrieval sources when required.
3. Provide numbered inline citations or source links for factual claims.
4. Use the existing celebrity profile as context when appropriate.
5. Maintain the current conversation context.
6. Allow follow-up questions without requiring users to repeat information.
7. Distinguish verified facts, reported information, estimates, opinions and unknowns.
8. Never invent citations, URLs, awards, net worth values or quotations.
9. If evidence is weak or conflicting, explain that limitation.
10. Treat rumours and allegations carefully and do not present unverified claims as facts.
11. Avoid giving out private personal information.
12. Allow the user to clear a conversation and start a new one.
13. Provide retry, stop-generation, loading and error states.
14. Display usage limits or temporary unavailability clearly.
15. Do not claim to have performed a live search when no search was performed.

Each AI answer should use a structured response format where practical:
- Direct answer.
- Relevant explanation.
- Evidence and citations.
- Uncertainties or limitations.
- Suggested follow-up questions.

AI conversation storage:
- Guests can use temporary conversations.
- Authenticated users can save and reopen their conversations.
- Store conversation ownership securely.
- Provide conversation deletion controls.
- Never expose one user's conversation to another user.

Implement a provider abstraction so the AI model can be changed without rewriting the entire application.

Use a configurable AI API provider and a separate research/search provider. Do not assume that a free model automatically includes web research.

All AI provider requests must go through a protected server-side endpoint. Never expose a secret API key in client-side React code.

### H. Search experience

Implement global search across:
- Celebrity profiles.
- Articles.
- Comparisons.
- Categories.

Use a debounced search input, keyboard accessibility, clear results, useful suggestions and mobile-friendly behaviour.

Show a dedicated results page for full searches.

### I. Accounts and saved items

Implement Firebase Authentication with:
- Email and password registration.
- Login.
- Logout.
- Password reset.
- Google sign-in if configured.

Users should be able to:
- Save favourite celebrities.
- Bookmark articles.
- Save comparisons.
- View their saved AI conversations.
- Manage their account.
- Delete their account and associated personal data.

Do not force account creation just to browse public celebrity profiles.

### J. Community interaction

Allow users to vote in celebrity comparisons and participate in simple, moderated polls.

Requirements:
- One vote per eligible user per poll or matchup, enforced by backend logic.
- Rate limiting and abuse prevention.
- Server-side validation.
- Clear voting totals.
- Accessible vote results.
- Reporting and moderation controls.

Do not implement public comments until basic moderation and abuse controls exist.

### K. Admin dashboard

Create a protected administrative dashboard.

Administrators must be able to:
- Create and edit celebrity profiles.
- Manage countries, categories and professions.
- Add and update career milestones.
- Add net worth estimates with sources and dates.
- Manage article content.
- Add and review source records.
- Mark records as verified, estimated, disputed or needing review.
- Manage AI usage limits.
- Review reported content.
- Manage featured celebrities and homepage sections.
- Review basic usage statistics.
- View an audit trail of significant content changes.

Administrative permissions must be enforced on the server and through appropriate Firebase security rules, not merely by hiding the dashboard in the interface.

### L. SEO and sharing

Implement:
- Unique page titles and meta descriptions.
- Canonical URLs.
- Open Graph metadata.
- Social sharing previews.
- Structured data appropriate to each page type.
- XML sitemap generation.
- robots.txt.
- Semantic headings.
- Descriptive image alternative text.
- Internal links between profiles, comparisons and articles.
- Fast-loading, responsive pages.

Do not add unsupported structured-data ratings or invented facts. Use appropriate structured data for articles and people only when the underlying information supports it.

## 6. Firebase database design

Use Cloud Firestore with clear document schemas.

Suggested collections:

### celebrities/{celebrityId}
Fields:
- name
- slug
- aliases
- profession
- categories
- nationality
- countryOfOrigin
- birthDate
- biography
- profileImage
- imageAttribution
- careerStartYear
- careerTimeline
- awards
- businesses
- socialLinks
- featured
- profileStatus
- createdAt
- updatedAt
- lastReviewedAt

### celebrityStats/{statId}
Fields:
- celebrityId
- statType
- numericValue
- currency
- displayValue
- isEstimate
- methodology
- sourceIds
- observedAt
- reviewedAt

Store changing metrics separately from stable biography information. Each metric must be independently dated and sourced.

### sources/{sourceId}
Fields:
- title
- publisher
- url
- publishedAt
- accessedAt
- sourceType
- reliabilityNotes
- relevantClaims
- contentHash where useful

Validate URLs and preserve provenance. Do not treat a source's mere existence as proof that every claim is true.

### articles/{articleId}
Fields:
- title
- slug
- excerpt
- body
- category
- tags
- celebrityIds
- coverImage
- imageAttribution
- authorId
- publicationStatus
- publishedAt
- updatedAt
- sourceIds
- seoTitle
- seoDescription

### comparisons/{comparisonId}
Fields:
- celebrityAId
- celebrityBId
- slug
- metricSnapshot
- createdAt
- updatedAt
- visibility

Public comparisons should be readable without login. Save private user-specific comparisons separately when needed.

### users/{userId}
Fields:
- displayName
- email
- createdAt
- preferences
- role

Do not store private authentication credentials in Firestore.

### users/{userId}/favorites/{favoriteId}
Fields:
- celebrityId
- createdAt

### users/{userId}/savedComparisons/{comparisonId}
Fields:
- celebrityAId
- celebrityBId
- createdAt

### users/{userId}/conversations/{conversationId}
Fields:
- title
- celebrityContext
- createdAt
- updatedAt

### users/{userId}/conversations/{conversationId}/messages/{messageId}
Fields:
- role
- content
- citations
- createdAt
- status

Restrict access to conversation owners and authorised administrators. Avoid storing unnecessary sensitive information.

### matchups/{matchupId}
Fields:
- celebrityAId
- celebrityBId
- voteCounts
- status
- createdAt
- endsAt

Use backend-validated voting records or another transaction-safe design. Never trust client-submitted vote totals.

Create the necessary Firestore indexes and document them.

## 7. Research, citations and data quality

Build a consistent data-provenance system.

Every important factual metric should retain:
- Its value.
- Its unit or currency.
- The date it describes.
- The source or sources.
- Its methodology.
- Whether it is an estimate.
- Its confidence or review status.

For estimated net worth:
- Label values as estimates.
- Record the original source and date.
- Explain that net worth estimates can be inaccurate.
- Do not treat social media posts or unsupported celebrity blogs as definitive financial evidence.
- Do not present earnings, revenue, assets and net worth as interchangeable.

For recent developments, use a configured research provider and verify dates before generating an answer.

When multiple sources disagree, show the disagreement instead of silently selecting the most dramatic number.

## 8. Backend API architecture

Create protected backend endpoints, using Vercel Functions or another suitable server-side runtime.

Suggested endpoints:
- POST /api/ai/chat
- POST /api/ai/research
- POST /api/ai/compare
- GET /api/celebrity/search
- GET /api/celebrity/:slug
- GET /api/compare/:slug
- POST /api/votes
- POST /api/admin/refresh-stats

The endpoints may be adjusted to suit the chosen framework.

Requirements:
- Validate request bodies.
- Validate user permissions.
- Limit input sizes.
- Apply per-user and per-IP rate limits where appropriate.
- Use request timeouts.
- Return structured errors.
- Avoid leaking secrets or internal stack traces.
- Limit conversation history to a configurable token budget.
- Cache appropriate public results.
- Do not expose internal administrative endpoints to unauthorised users.

If using a Vite frontend with Vercel Functions, configure routing and rewrites correctly so API calls do not return the frontend HTML page or a 404.

## 9. Security requirements

- Use strict Firebase Authentication and Firestore security rules.
- Public users may read published celebrity profiles, published articles and public comparisons.
- Only authorised administrators may write editorial content.
- Users may read and change only their own private account data.
- Conversation messages must be restricted to their owners.
- Voting totals must not be directly editable by clients.
- Keep AI provider keys and server credentials in server-side environment variables.
- Never commit secrets to GitHub.
- Add rate limits and reasonable request quotas.
- Validate all user-generated content.
- Apply Firebase App Check where appropriate.
- Provide a privacy policy and account deletion workflow.
- Avoid open Firestore rules and public write access.
- Test security rules before production deployment.

## 10. Performance and affordability

Build for an initially small team and a limited budget.

- Avoid unnecessary paid services.
- Do not make a paid API request every time someone loads a profile.
- Cache public celebrity data and research results when appropriate.
- Use pagination instead of loading entire collections.
- Use compressed, appropriately sized images.
- Lazy-load below-the-fold content.
- Keep AI responses within configurable limits.
- Avoid automatic AI refresh loops.
- Add usage monitoring and cost safeguards.
- Allow public browsing without authentication.
- Gracefully handle exhausted API quotas.
- Make the AI provider replaceable.
- Include a demo mode that does not require live AI credentials.

Clearly document which Firebase and AI services may incur costs. Never promise unlimited free AI or unlimited hosting.

## 11. Accessibility and mobile experience

Support:
- Mobile, tablet and desktop layouts.
- Keyboard navigation.
- Screen readers.
- Visible focus indicators.
- Sufficient colour contrast.
- Accessible form labels.
- Reduced-motion preferences.
- Helpful error messages.
- Touch-friendly buttons.
- Responsive comparison tables.
- Responsive chat and navigation.

## 12. Testing and acceptance criteria

Do not declare the project complete until these scenarios have been tested:

1. A visitor can browse celebrity profiles without logging in.
2. Search can find a celebrity by name.
3. Country and profession filters work.
4. A celebrity profile displays its source information.
5. Two celebrities can be compared.
6. Missing metrics display as unavailable rather than zero.
7. A comparison has a shareable URL.
8. AI questions can be sent through the backend.
9. AI answers include real source links when research is available.
10. Follow-up questions retain the correct conversation context.
11. AI errors and rate limits are handled gracefully.
12. A user can save and reopen a conversation.
13. A user cannot read another user's private conversations.
14. An unauthorised user cannot edit celebrity records.
15. Voting totals cannot be manipulated by changing a client request.
16. The website works on mobile and desktop.
17. SEO metadata and sitemap are generated correctly.
18. The application builds successfully.
19. Environment variables and setup steps are documented.
20. No fake success messages, dead buttons or unimplemented features are presented as complete.

Write unit tests for key utilities, integration tests for critical flows, and security-rule tests for access control.

## 13. Required project structure

Organise the project into reusable components, pages, hooks, services, types and configuration modules.

Separate:
- Frontend presentation.
- Firebase initialization.
- Data access.
- AI provider integration.
- Research and citation handling.
- Authentication and authorisation.
- Admin functions.
- Shared validation and types.

Use TypeScript types consistently. Keep components maintainable and avoid a single enormous file.

## 14. Development sequence

Build in phases.

Phase 1 — Core MVP:
- Branding and responsive layout.
- Homepage.
- Search and celebrity directory.
- Celebrity profiles.
- Firestore integration.
- Admin-managed celebrity data.
- Celebrity comparison engine.
- Source and estimate labels.
- Basic SEO.

Phase 2 — AI:
- Secure backend endpoint.
- AI provider configuration.
- Research provider integration.
- Citation rendering.
- Ongoing chat context.
- Rate limiting and error handling.

Phase 3 — Accounts and engagement:
- Authentication.
- Favourites.
- Saved comparisons.
- Conversation history.
- Community votes.
- Rankings and leaderboards.

Phase 4 — Editorial and growth:
- Articles and career timelines.
- Quizzes.
- Improved analytics.
- Content refresh workflows.
- Additional countries and celebrity categories.

Prioritise a fully working Phase 1 before implementing every advanced feature.

## 15. Final deliverables

Produce:
1. The complete application source code.
2. A polished responsive interface.
3. Firebase configuration instructions.
4. Firestore collection schemas and indexes.
5. Secure Firestore rules.
6. A sample environment file containing placeholders only.
7. Backend AI and research integrations.
8. Example seed data clearly labelled as sample data.
9. Automated tests for important flows.
10. A README with installation and deployment steps.
11. A list of required external credentials and where to configure them.
12. A list of features that are implemented, partially implemented or still awaiting credentials.

Start by inspecting the existing project and its files. If no project exists, scaffold it. Preserve existing working code where possible.

Do not stop after generating a plan or a homepage mockup. Implement the highest-priority working features, run the available tests and production build, fix errors, and then report the actual state of the project.

When an external service requires configuration, clearly state the remaining setup steps rather than fabricating credentials or results.
