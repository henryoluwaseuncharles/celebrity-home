import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, Navigate, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeftRight, ArrowRight, Bookmark, ChevronDown, CircleHelp,
  Compass, ExternalLink, Filter, LogOut, Menu, MessageCircle, Moon, Search, Send, Sparkles, Sun,
  Trash2, X,
} from "lucide-react";
import {
  createUserWithEmailAndPassword, deleteUser, GoogleAuthProvider, onAuthStateChanged,
  sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, signOut, updateProfile, type User as FbUser,
} from "firebase/auth";
import { auth, firebaseConfigured } from "./lib/firebase";
import { celebrities as seedCelebrities, celebrityStats as seedStats, articles as seedArticles, matchups as seedMatchups, sources as seedSources } from "./data/seed";
import { getComparisonMetrics, formatObserved } from "./lib/compare";
import type { Celebrity, CelebrityStat, ChatCitation, Source } from "./types";
import {
  deleteConversation, getFavorites, getSavedComparisons, listConversations,
  saveComparison, saveConversationMessage, saveConversationMeta, toggleFavorite,
} from "./services/store";

/* -------------------- SEO -------------------- */
function useSeo(title: string, description?: string) {
  useEffect(() => {
    document.title = title ? `${title} | Cele` : "Cele â€” Celebrity, in context.";
    const meta = document.querySelector('meta[name="description"]');
    if (meta && description) meta.setAttribute("content", description);
    const ogt = document.querySelector('meta[property="og:title"]');
    if (ogt) ogt.setAttribute("content", title ? `${title} | Cele` : "Cele â€” Celebrity, in context.");
    const ogd = document.querySelector('meta[property="og:description"]');
    if (ogd && description) ogd.setAttribute("content", description);
  }, [title, description]);
}

/* -------------------- helpers -------------------- */
const fmtDate = (iso?: string) => {
  if (!iso) return "Unknown date";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
};
const initials = (name: string) => name.split(/\s+/).map((p) => p[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
const palette = ["plum", "umber", "olive", "blue", "rose", "golden"];
const colorFor = (id: string) => palette[Math.abs([...id].reduce((a, c) => a + c.charCodeAt(0), 0)) % palette.length];
const sourceById = (id: string) => seedSources.find((s) => s.id === id);
const celebrityById = (id: string) => seedCelebrities.find((c) => c.id === id);

function ProfileMark({ person, className = "" }: { person: Celebrity; className?: string }) {
  return (
    <div className={`profile-mark ${colorFor(person.id)} ${className}`} aria-label={`${person.name} profile art`}>
      <span>{initials(person.name)}</span>
      <i aria-hidden="true" />
    </div>
  );
}

/* -------------------- layout -------------------- */
function Header({ user, theme, onToggleTheme }: { user: FbUser | null; theme: "light" | "dark"; onToggleTheme: () => void }) {
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => setMenuOpen(false), [location.pathname, location.search]);
  function search(e: FormEvent) {
    e.preventDefault();
    navigate(`/discover${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ""}`);
  }
  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Link to="/" className="wordmark" aria-label="Celebrity Home"><span className="wordmark-icon">C</span>elebrity Home</Link>
        <nav className={`main-nav ${menuOpen ? "is-open" : ""}`} aria-label="Main navigation">
          <Link to="/discover">Discover</Link>
          <Link to="/compare">Compare</Link>
          <Link to="/rankings">Rankings</Link>
          <Link to="/stories">Stories</Link>
          <Link className="nav-ai" to="/assistant"><Sparkles size={14} /> Assistant</Link>
        </nav>
        <div className="nav-actions">
          <form className="nav-search" role="search" onSubmit={search}>
            <Search size={15} aria-hidden="true" />
            <input aria-label="Search celebrities" placeholder="Find someone..." value={query} onChange={(e) => setQuery(e.target.value)} />
            <button type="submit" className="sr-only">Search</button>
          </form>
          <button className="theme-toggle" type="button" aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} aria-pressed={theme === "light"} onClick={onToggleTheme} title={theme === "dark" ? "Light mode" : "Dark mode"}>
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <Link className="sign-in-link" to={user ? "/account" : "/login"}>{user ? (user.displayName || "Account") : "Sign in"}</Link>
          <button className="mobile-menu icon-button" type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div>
          <Link to="/" className="wordmark"><span className="wordmark-icon">C</span>elebrity Home</Link>
          <p>Culture, with context.<br />A premium celebrity discovery and research platform.</p>
        </div>
        <div className="footer-links">
          <div><b>Explore</b><Link to="/discover">Discover</Link><Link to="/compare">Compare</Link><Link to="/rankings">Rankings</Link></div>
          <div><b>About</b><Link to="/stories">Stories</Link><Link to="/assistant">AI assistant</Link><Link to="/about">About Celebrity Home</Link></div>
          <div><b>Information</b><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><a href="mailto:corrections@cele.example">Corrections</a></div>
        </div>
      </div>
      <div className="footer-bottom"><span>Â© {new Date().getFullYear()} Celebrity Home. Independent and in progress.</span><span>Sample data is clearly identified. Estimates are not audited financial facts.</span></div>
    </footer>
  );
}

function SectionHeading({ eyebrow, heading, link, to = "/discover" }: { eyebrow?: string; heading: string; link?: string; to?: string }) {
  return (
    <div className="section-heading">
      <div>{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h2>{heading}</h2></div>
      {link && <Link className="text-link" to={to}>{link}<ArrowRight size={15} /></Link>}
    </div>
  );
}

function PersonCard({ person }: { person: Celebrity }) {
  return (
    <Link to={`/celebrity/${person.slug}`} className="person-card">
      <ProfileMark person={person} className="person-card-art" />
      <div className="person-card-details">
        <span className="person-country">{person.countryOfOrigin}</span>
        <h3>{person.name}</h3>
        <p>{person.profession}</p>
      </div>
      <span className="card-arrow"><ArrowRight size={17} /></span>
    </Link>
  );
}

function SourceList({ ids }: { ids: string[] }) {
  const items = ids.map(sourceById).filter(Boolean) as Source[];
  if (!items.length) return <p className="provenance-copy">No sources attached to this record yet.</p>;
  return (
    <ol className="source-list">
      {items.map((s, i) => (
        <li key={s.id}><span className="source-number">0{i + 1}</span><a href={s.url} target="_blank" rel="noreferrer">{s.title} <span className="source-pub">({s.publisher})</span><ExternalLink size={13} /></a></li>
      ))}
    </ol>
  );
}

function DataNote({ children }: { children: React.ReactNode }) {
  return <div className="data-note"><span className="sample-pill">SAMPLE DATA</span><span>{children}</span></div>;
}

function HeroSearch() {
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  return (
    <form className="hero-search" onSubmit={(e) => { e.preventDefault(); navigate(`/discover${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`); }}>
      <Search size={18} />
      <input aria-label="Search celebrities" placeholder="Search a celebrity, e.g. Davido, Tems, Ronaldo..." value={q} onChange={(e) => setQ(e.target.value)} />
      <button type="submit" className="hero-search-btn">Search</button>
    </form>
  );
}
/* -------------------- HOME -------------------- */
function HomePage() {
  useSeo("Discover the people behind the fame", "Explore sourced celebrity profiles, comparisons, rankings, and an AI research assistant.");
  const trending = seedCelebrities.filter((c) => c.featured).slice(0, 4);
  const nigerian = seedCelebrities.filter((c) => c.countryOfOrigin === "Nigeria").slice(0, 4);
  const international = seedCelebrities.filter((c) => c.countryOfOrigin !== "Nigeria").slice(0, 4);
  const topNet = [...seedStats]
    .filter((s) => s.statType === "net_worth" && typeof s.numericValue === "number")
    .sort((a, b) => (b.numericValue || 0) - (a.numericValue || 0))
    .slice(0, 5);
  return (
    <>
      <main>
        <section className="hero">
          <div className="hero-image" aria-hidden="true" />
          <div className="hero-content">
            <span className="eyebrow"><span className="eyebrow-line" /> THE PEOPLE BEHIND THE CULTURE</span>
            <h1>Discover the<br /><em>people</em> behind<br />the fame.</h1>
            <p className="hero-copy">Thoughtful profiles, sourced stories, side-by-side comparisons, and an AI assistant that shows its limits.</p>
            <HeroSearch />
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Link to="/discover" className="button button-gold">Explore the directory <ArrowRight size={16} /></Link>
              <Link to="/compare" className="button button-outline">Compare celebrities <ArrowLeftRight size={16} /></Link>
            </div>
            <div className="hero-note"><span className="live-dot" /> A growing guide to global culture <span>Â·</span> Independent by design</div>
          </div>
          <div className="hero-index"><span>01</span><i /> DISCOVER / 2026</div>
        </section>

        <section className="content-section trending-section">
          <SectionHeading eyebrow="THE DIRECTORY" heading="Trending profiles" link="Explore all profiles" to="/discover" />
          <div className="person-grid">{trending.map((p) => <PersonCard key={p.id} person={p} />)}</div>
          <DataNote>Profiles are editorial sample records. Follow source links to verify details.</DataNote>
        </section>

        <section className="split-feature content-section">
          <div className="split-copy">
            <span className="eyebrow">TWO STORIES. ONE VIEW.</span>
            <h2>Comparison,<br /><em>without the hype.</em></h2>
            <p>Put two careers side by side. See what the evidence supports â€” and where the numbers simply aren't there.</p>
            <Link to="/compare/wizkid-vs-davido" className="button button-outline">Try Wizkid vs Davido <ArrowRight size={16} /></Link>
          </div>
          <div className="compare-art" aria-label="Comparison illustration">
            <div className="compare-art-person"><span>W</span><small>WIZKID</small></div>
            <div className="compare-mid"><ArrowLeftRight size={20} /><span>VS</span></div>
            <div className="compare-art-person other"><span>D</span><small>DAVIDO</small></div>
            <div className="compare-footnote">CAREER SNAPSHOT <span>Â·</span> SOURCES INCLUDED</div>
          </div>
        </section>

        <section className="content-section trending-section" style={{ paddingTop: 70, paddingBottom: 50 }}>
          <SectionHeading eyebrow="WEALTH SNAPSHOT" heading="Richest (sample estimates)" link="See rankings" to="/rankings" />
          <div className="rich-list">
            {topNet.map((s, i) => {
              const p = celebrityById(s.celebrityId);
              if (!p) return null;
              return (
                <Link key={s.id} to={`/celebrity/${p.slug}`} className="rich-row">
                  <span className="rich-rank">0{i + 1}</span>
                  <ProfileMark person={p} className="rich-avatar" />
                  <span className="rich-name"><b>{p.name}</b><small>{p.countryOfOrigin}</small></span>
                  <span className="rich-value">{s.displayValue}</span>
                  <span className="rich-note">Est. {formatObserved(s.observedAt)}</span>
                </Link>
              );
            })}
          </div>
          <DataNote>Net worth figures are sample estimates with dates/methods. They are not audited financial facts.</DataNote>
        </section>

        <section className="content-section spotlight-section" style={{ paddingTop: 40 }}>
          <SectionHeading eyebrow="NIGERIAN SPOTLIGHT" heading="Nigeria's culture makers" link="Browse Nigerian profiles" to="/discover?country=Nigeria" />
          <div className="person-grid">{nigerian.map((p) => <PersonCard key={p.id} person={p} />)}</div>
        </section>

        <section className="content-section spotlight-section" style={{ paddingTop: 10 }}>
          <SectionHeading eyebrow="GLOBAL SPOTLIGHT" heading="International figures" link="Browse all" to="/discover" />
          <div className="person-grid">{international.map((p) => <PersonCard key={p.id} person={p} />)}</div>
        </section>

        <section className="content-section spotlight-section">
          <SectionHeading eyebrow="THE JOURNAL" heading="Stories and career context" link="Read all stories" to="/stories" />
          <div className="story-grid">
            {seedArticles.slice(0, 3).map((article, index) => (
              <Link to={`/stories/${article.slug}`} className={`story-card story-${index + 1}`} key={article.id}>
                <div className="story-image" style={{ backgroundImage: `url("${article.coverImage}")` }} />
                <div className="story-info"><span className="eyebrow">{article.category.toUpperCase()}</span><h3>{article.title}</h3><p>{article.excerpt}</p><span className="story-date">{fmtDate(article.publishedAt)}</span></div>
              </Link>
            ))}
          </div>
          <DataNote>Editorial sample content. Published stories in production must include full source attribution and correction path.</DataNote>
        </section>

        <section className="assistant-banner">
          <div className="assistant-orbit"><Sparkles size={27} /></div>
          <div><span className="eyebrow">CURIOUS ABOUT SOMETHING?</span><h2>Ask a better question.</h2><p>Explore a career, a comparison, or the context behind a headline â€” with clear limits and citations when available.</p></div>
          <Link className="button button-light" to="/assistant">Meet the assistant <ArrowRight size={16} /></Link>
        </section>

        <section className="content-section homepage-note">
          <div><span className="eyebrow">THE CELEBRITY HOME STANDARD</span><h2>Not louder.<br /><em>More thoughtful.</em></h2></div>
          <p>Public figures deserve accurate context, not another unsourced ranking. We keep sources close, label estimates, and say when we don't know.</p>
          <Link to="/about" className="text-link">Our approach <ArrowRight size={15} /></Link>
        </section>
      </main>
      <Footer />
    </>
  );
}


/* -------------------- DISCOVER -------------------- */
function DiscoverPage({ items }: { items: Celebrity[] }) {
  useSeo("Discover celebrities", "Search and filter celebrity profiles by name, country, and profession.");
  const navigate = useNavigate();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const [query, setQuery] = useState(params.get("q") || "");
  const [country, setCountry] = useState(params.get("country") || "");
  const [profession, setProfession] = useState(params.get("profession") || "");
  const [sort, setSort] = useState(params.get("sort") || "featured");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [count, setCount] = useState(8);

  useEffect(() => {
    const p = new URLSearchParams(location.search);
    setQuery(p.get("q") || "");
    setCountry(p.get("country") || "");
    setProfession(p.get("profession") || "");
    setSort(p.get("sort") || "featured");
    setCount(8);
  }, [location.search]);

  const countries = useMemo(() => [...new Set(items.map((p) => p.countryOfOrigin))].sort(), [items]);
  const professions = useMemo(() => [...new Set(items.flatMap((p) => p.categories.length ? p.categories : [p.profession.split(",")[0].trim()]))].sort(), [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = items.filter((p) => {
      const hay = `${p.name} ${p.aliases.join(" ")} ${p.profession} ${p.countryOfOrigin} ${p.categories.join(" ")}`.toLowerCase();
      return (!q || hay.includes(q)) && (!country || p.countryOfOrigin === country) && (!profession || p.categories.includes(profession) || p.profession.toLowerCase().includes(profession.toLowerCase()));
    });
    if (sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    else if (sort === "recent") list = [...list].sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
    else if (sort === "career") list = [...list].sort((a, b) => (b.careerStartYear || 0) - (a.careerStartYear || 0));
    else list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name));
    return list;
  }, [items, query, country, profession, sort]);

  function apply(next: { q?: string; country?: string; profession?: string; sort?: string }) {
    const p = new URLSearchParams();
    const nq = next.q ?? query;
    const nc = next.country ?? country;
    const np = next.profession ?? profession;
    const ns = next.sort ?? sort;
    if (nq.trim()) p.set("q", nq.trim());
    if (nc) p.set("country", nc);
    if (np) p.set("profession", np);
    if (ns && ns !== "featured") p.set("sort", ns);
    navigate(`/discover${p.toString() ? `?${p}` : ""}`);
  }

  function submitSearch(e: FormEvent) { e.preventDefault(); apply({ q: query }); }

  return (
    <main className="page-shell">
      <div className="page-intro"><span className="eyebrow">THE DIRECTORY / 001</span><h1>Meet the <em>makers.</em></h1><p>A growing guide to the people shaping music, film, sport, and culture.</p></div>
      <div className="directory-toolbar">
        <form className="directory-search" role="search" onSubmit={submitSearch}><Search size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search a name, country or craft" aria-label="Search profiles" /><button type="submit" className="search-submit">Search</button></form>
        <div className="filter-row">
          <label><Filter size={15} /><span className="sr-only">Country filter</span><select value={country} onChange={(e) => { setCountry(e.target.value); apply({ country: e.target.value }); }}><option value="">All countries</option>{countries.map((c) => <option key={c} value={c}>{c}</option>)}</select><ChevronDown size={14} /></label>
          <label><span className="sr-only">Profession filter</span><select value={profession} onChange={(e) => { setProfession(e.target.value); apply({ profession: e.target.value }); }}><option value="">All categories</option>{professions.map((p) => <option key={p} value={p}>{p}</option>)}</select><ChevronDown size={14} /></label>
          <label><span className="sr-only">Sort profiles</span><select value={sort} onChange={(e) => { setSort(e.target.value); apply({ sort: e.target.value }); }}><option value="featured">Featured</option><option value="name">Name Aâ€“Z</option><option value="recent">Recently updated</option><option value="career">Career start</option></select><ChevronDown size={14} /></label>
          <div className="view-switch" aria-label="Profile layout">
            <button type="button" className={view === "grid" ? "selected" : ""} onClick={() => setView("grid")} aria-label="Grid view"><span className="grid-symbol">â–¦</span></button>
            <button type="button" className={view === "list" ? "selected" : ""} onClick={() => setView("list")} aria-label="List view"><span className="list-symbol">â‰¡</span></button>
          </div>
        </div>
      </div>
      <div className="results-bar"><span>{filtered.length} {filtered.length === 1 ? "profile" : "profiles"}</span><span>AN EDITORIAL PREVIEW <span className="small-dot" /></span></div>
      {filtered.length ? <div className={`person-grid ${view === "list" ? "list-view" : ""}`}>{filtered.slice(0, count).map((person) => <PersonCard key={person.id} person={person} />)}</div> : <div className="empty-state"><Search size={23} /><h2>No profiles found</h2><p>Try a different name or clear the filters.</p><button className="button button-outline" onClick={() => navigate("/discover")}>Clear filters</button></div>}
      {filtered.length > count && <button className="button button-outline load-more" onClick={() => setCount((v) => v + 8)}>Load more profiles <ArrowRight size={15} /></button>}
      <DataNote>This directory uses a sample dataset. Records may be incomplete.</DataNote>
      <Footer />
    </main>
  );
}

/* -------------------- PROFILE -------------------- */
function ProfilePage({ items, user }: { items: Celebrity[]; user: FbUser | null }) {
  const { slug = "" } = useParams();
  const person = items.find((i) => i.slug === slug);
  const [saved, setSaved] = useState(false);
  const [notice, setNotice] = useState("");
  useSeo(person?.name || "Profile not found", person?.biography.slice(0, 155));

  useEffect(() => {
    let active = true;
    async function check() {
      if (!user || !person) { setSaved(false); return; }
      try { const favs = await getFavorites(user.uid); if (active) setSaved(favs.includes(person.id)); } catch { /* ignore */ }
    }
    void check();
    return () => { active = false; };
  }, [user, person]);

  if (!person) return <NotFound />;

  const stats = seedStats.filter((s) => s.celebrityId === person.id);
  const netWorth = stats.find((s) => s.statType === "net_worth");
  const related = items.filter((p) => p.id !== person.id && (p.countryOfOrigin === person.countryOfOrigin || p.categories.some((c) => person.categories.includes(c)))).slice(0, 3);
  const personArticles = seedArticles.filter((a) => a.celebrityIds.includes(person.id) && a.publicationStatus === "published");

  async function toggleSaved() {
    if (!user) { setNotice("Sign in to save this profile."); return; }
    if (!firebaseConfigured) { setNotice("Firebase is not configured, so profiles cannot be saved yet. See README setup."); return; }
    try {
      await toggleFavorite(user.uid, person!.id, saved);
      setSaved(!saved);
      setNotice(saved ? "Removed from saved profiles." : "Saved to your profiles.");
    } catch { setNotice("Could not update saved profiles. Check your connection and permissions."); }
  }
  function copyLink() { void navigator.clipboard.writeText(window.location.href).then(() => setNotice("Link copied.")).catch(() => setNotice("Copy failed. Copy the URL from your browser.")); }

  return (
    <>
      <main className="profile-page page-shell">
        <Link to="/discover" className="back-link">â† Back to directory</Link>
        <section className="profile-hero">
          <ProfileMark person={person} className="profile-portrait" />
          <div className="profile-title">
            <span className="eyebrow">PROFILE / {person.profileStatus.toUpperCase()}</span>
            <h1>{person.name}<span className="profile-star">âœ¦</span></h1>
            <p>{person.profession} <span>Â·</span> {person.countryOfOrigin}{person.nationality && person.nationality !== person.countryOfOrigin ? ` (${person.nationality})` : ""}</p>
            <div className="profile-actions">
              <button className={`button ${saved ? "button-gold" : "button-outline"}`} onClick={() => void toggleSaved()}><Bookmark size={15} />{saved ? "Saved" : "Save profile"}</button>
              <Link to={`/assistant?about=${encodeURIComponent(person.name)}`} className="button button-outline"><Sparkles size={15} />Ask the assistant</Link>
              <button className="icon-button share-profile" aria-label="Copy profile link" onClick={copyLink}><ExternalLink size={16} /></button>
            </div>
            {notice && <p className="inline-notice" role="status">{notice}</p>}
          </div>
        </section>

        <div className="profile-layout">
          <div className="profile-main">
            <section className="profile-panel">
              <span className="eyebrow">IN BRIEF</span><h2>A career in context.</h2>
              <p className="profile-bio">{person.biography}</p>
              {person.earlyLife && <p className="profile-bio" style={{ marginTop: 12 }}><strong style={{ color: "#F5F3EF" }}>Early life: </strong>{person.earlyLife}</p>}
              <p className="provenance-copy">This is a sample profile. Details should be verified against the linked sources. Last reviewed: {fmtDate(person.lastReviewedAt)}.</p>
            </section>

            <section className="profile-panel">
              <div className="panel-title-row"><div><span className="eyebrow">CAREER SNAPSHOT</span><h2>Selected details</h2></div><span className="sample-pill">SAMPLE</span></div>
              <div className="fact-list">
                <div><span>Profession</span><b>{person.profession}</b></div>
                <div><span>Country of origin</span><b>{person.countryOfOrigin}</b></div>
                <div><span>Nationality</span><b>{person.nationality || "Information not available"}</b></div>
                <div><span>Birth date</span><b>{person.birthDate ? fmtDate(person.birthDate) : "Information not available"}</b></div>
                <div><span>Career start</span><b>{person.careerStartYear ? `Around ${person.careerStartYear}` : "Information not available"}</b></div>
                <div><span>Estimated net worth</span><b className={netWorth?.numericValue != null ? "" : "unavailable"}>{netWorth?.numericValue != null ? netWorth.displayValue : "Not available â€” no sourced estimate"}</b></div>
              </div>
              {netWorth?.numericValue != null && <p className="provenance-copy">Net worth is an estimate ({formatObserved(netWorth.observedAt)}). Method: {netWorth.methodology} Sources: {netWorth.sourceIds.map((id) => sourceById(id)?.publisher).filter(Boolean).join(", ") || "sample"}.</p>}
            </section>

            {person.careerTimeline.length > 0 && (
              <section className="profile-panel">
                <span className="eyebrow">CAREER TIMELINE</span><h2>Milestones</h2>
                <div className="timeline">
                  {person.careerTimeline.map((m, i) => (
                    <div className="timeline-item" key={i}><span className="timeline-year">{m.year}</span><div><b>{m.title}</b><p>{m.detail}</p></div></div>
                  ))}
                </div>
              </section>
            )}

            {person.awards.length > 0 && (
              <section className="profile-panel">
                <span className="eyebrow">RECOGNITION</span><h2>Awards & nominations</h2>
                <div className="award-list">
                  {person.awards.map((a, i) => (
                    <div className="award-item" key={i}>
                      <span className={`award-badge ${a.result === "won" ? "won" : "nom"}`}>{a.result === "won" ? "WON" : "NOMINATED"}</span>
                      <span className="award-name">{a.name}{a.year ? ` (${a.year})` : ""}</span>
                      {a.sourceId && sourceById(a.sourceId) && <a className="award-src" href={sourceById(a.sourceId)!.url} target="_blank" rel="noreferrer">Source <ExternalLink size={11} /></a>}
                    </div>
                  ))}
                </div>
                <p className="provenance-copy">Selected highlights only â€” not a complete awards inventory.</p>
              </section>
            )}

            {person.businesses.length > 0 && (
              <section className="profile-panel">
                <span className="eyebrow">VENTURES</span><h2>Publicly documented businesses</h2>
                <div className="venture-list">
                  {person.businesses.map((b, i) => (
                    <div className="venture-item" key={i}><b>{b.name}</b><span className="venture-cat">{b.category}</span><p>{b.description}</p></div>
                  ))}
                </div>
              </section>
            )}

            {person.majorWorks.length > 0 && (
              <section className="profile-panel">
                <span className="eyebrow">MAJOR WORKS</span><h2>Selected works</h2>
                <div className="tag-row">{person.majorWorks.map((w) => <span className="fact-tag" key={w}>{w}</span>)}</div>
              </section>
            )}

            {personArticles.length > 0 && (
              <section className="profile-panel">
                <span className="eyebrow">STORIES</span><h2>Related stories</h2>
                <div className="related-stories">
                  {personArticles.map((a) => <Link key={a.id} to={`/stories/${a.slug}`} className="related-story"><b>{a.title}</b><span>{fmtDate(a.publishedAt)}</span></Link>)}
                </div>
              </section>
            )}
          </div>

          <aside className="profile-sidebar">
            <div className="source-panel">
              <span className="eyebrow">FOLLOW THE SOURCES</span><h2>Read further.</h2>
              <p>References attached to this sample profile.</p>
              <SourceList ids={person.sourceIds} />
              <div className="review-date">LAST REVIEWED: {person.lastReviewedAt.toUpperCase()}</div>
            </div>

            {person.socialLinks.length > 0 && (
              <div className="source-panel">
                <span className="eyebrow">OFFICIAL LINKS</span><h2>Find them online.</h2>
                <ul className="social-list">
                  {person.socialLinks.map((l) => <li key={l.url}><a href={l.url} target="_blank" rel="noreferrer">{l.label} <ExternalLink size={12} /></a></li>)}
                </ul>
              </div>
            )}

            <div className="compare-cta"><span className="eyebrow">PUT IT IN CONTEXT</span><h3>Compare {person.name} with another profile.</h3><Link to={`/compare?left=${person.slug}`} className="text-link">Start a comparison <ArrowRight size={15} /></Link></div>

            {related.length > 0 && (
              <div className="source-panel">
                <span className="eyebrow">RELATED PROFILES</span><h2>Similar figures.</h2>
                <div className="related-list">
                  {related.map((r) => <Link key={r.id} to={`/celebrity/${r.slug}`} className="related-item"><span>{r.name}</span><small>{r.profession}</small></Link>)}
                </div>
              </div>
            )}

            <div className="source-panel">
              <span className="eyebrow">CORRECTIONS</span>
              <p style={{ marginTop: 8 }}>See something wrong or missing? <a className="inline-gold" href={`mailto:corrections@cele.example?subject=Correction: ${encodeURIComponent(person.name)}`}>Request a correction</a>.</p>
            </div>
          </aside>
        </div>
        <DataNote>Factual details should be independently checked against linked sources. Estimates are not financial advice.</DataNote>
      </main>
      <Footer />
    </>
  );
}


/* -------------------- COMPARE -------------------- */
function ComparePage({ items, user }: { items: Celebrity[]; user: FbUser | null }) {
  useSeo("Compare celebrities", "Compare two celebrities side by side with sourced metrics and transparent estimates.");
  const { pair = "" } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const parts = pair.split("-vs-");
  const query = new URLSearchParams(location.search);
  const fallbackLeft = query.get("left");
  const [leftId, setLeftId] = useState(parts[0] || fallbackLeft || items[0]?.slug || "");
  const [rightId, setRightId] = useState(parts[1] || items[1]?.slug || "");
  const [message, setMessage] = useState("");
  const [voteMsg, setVoteMsg] = useState("");

  useEffect(() => {
    if (parts[0] && parts[1]) { setLeftId(parts[0]); setRightId(parts[1]); }
    else if (fallbackLeft && items.some((i) => i.slug === fallbackLeft)) { setLeftId(fallbackLeft); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pair, location.search]);

  const left = items.find((p) => p.slug === leftId) || items[0];
  const right = items.find((p) => p.slug === rightId) || items[1];
  const metrics = left && right ? getComparisonMetrics(left, right, seedStats) : [];
  const matchup = left && right ? seedMatchups.find((m) => (m.celebrityAId === left.id && m.celebrityBId === right.id) || (m.celebrityAId === right.id && m.celebrityBId === left.id)) : null;
  const [votes, setVotes] = useState<{ a: number; b: number } | null>(matchup ? { ...matchup.voteCounts } : null);
  useEffect(() => { setVotes(matchup ? { ...matchup.voteCounts } : null); setVoteMsg(""); }, [matchup?.id]);

  function updateUrl(nextLeft: string, nextRight: string) {
    if (nextLeft === nextRight) { setMessage("Choose two different profiles to compare."); return; }
    setLeftId(nextLeft); setRightId(nextRight); setMessage("");
    navigate(`/compare/${nextLeft}-vs-${nextRight}`);
  }
  function copyLink() { void navigator.clipboard.writeText(window.location.href).then(() => setMessage("Link copied.")).catch(() => setMessage("Copy failed. Copy the URL from your browser.")); }
  async function vote(side: "a" | "b") {
    if (!left || !right) return;
    // Demo/local vote: real deployment uses POST /api/votes with server validation.
    setVotes((v) => {
      const base = v || { a: 0, b: 0 };
      return { ...base, [side]: base[side] + 1 };
    });
    setVoteMsg("Vote recorded locally for this demo. In production, votes are validated server-side (one per user, rate-limited) via /api/votes.");
  }

  if (!left || !right) return <NotFound />;
  const totalVotes = (votes?.a || 0) + (votes?.b || 0);
  const aIsLeft = matchup ? matchup.celebrityAId === left.id : true;
  const leftVotes = votes ? (aIsLeft ? votes.a : votes.b) : 0;
  const rightVotes = votes ? (aIsLeft ? votes.b : votes.a) : 0;

  return (
    <>
      <main className="page-shell compare-page">
        <div className="page-intro"><span className="eyebrow">SIDE BY SIDE / NO OVERALL WINNER</span><h1>Two careers.<br /><em>More context.</em></h1><p>Compare what we can document, and be honest about what's missing.</p></div>
        <div className="compare-selectors">
          <label><span>PROFILE ONE</span><select value={left.slug} onChange={(e) => updateUrl(e.target.value, right.slug)}>{items.map((i) => <option key={i.slug} value={i.slug}>{i.name}</option>)}</select><ChevronDown size={15} /></label>
          <div className="versus-mark">VS</div>
          <label><span>PROFILE TWO</span><select value={right.slug} onChange={(e) => updateUrl(left.slug, e.target.value)}>{items.map((i) => <option key={i.slug} value={i.slug}>{i.name}</option>)}</select><ChevronDown size={15} /></label>
        </div>
        {message && <p role="status" className="inline-notice">{message}</p>}
        <div className="compare-profile-row">
          {[left, right].map((person) => <Link to={`/celebrity/${person.slug}`} className="compare-profile" key={person.slug}><ProfileMark person={person} /><span><b>{person.name}</b><small>{person.profession}</small></span><ArrowRight size={17} /></Link>)}
        </div>
        <section className="metric-table">
          <div className="metric-table-heading"><div><span className="eyebrow">AVAILABLE INFORMATION</span><h2>The details</h2></div><span className="sample-pill">SAMPLE RECORDS</span></div>
          {metrics.map((m) => (
            <div className="metric-row" key={m.label}>
              <span className="metric-name">{m.label}{m.leader === "left" ? <span className="lead-pill">Leads</span> : m.leader === "tie" ? <span className="tie-pill">Tie</span> : null}</span>
              <span className={m.left ? (m.leader === "left" ? "metric-win" : "") : "unavailable"}>{m.left || "Unavailable"}</span>
              <span className={m.right ? (m.leader === "right" ? "metric-win" : "") : "unavailable"}>{m.right || "Unavailable"}{m.leader === "right" ? "" : ""}</span>
              {m.note && <small className="metric-note">{m.note}</small>}
            </div>
          ))}
          <div className="metric-data-note">No overall winner is declared. Known values have different scopes and are not directly scored. "Leads" indicates the higher documented value for that metric only, when both values are known.</div>
        </section>

        <section className="comparison-summary">
          <div><span className="eyebrow">A NOTE ON EVIDENCE</span><h2>What this comparison can â€” and can't â€” say.</h2></div>
          <p>Both profiles have source links, but this sample dataset is incomplete. Net worth figures are estimates (where shown) and vary by source and date. Follower counts and a full awards history may be unavailable. A missing number is not zero. For a live deployment, connect a research provider and keep metrics dated and sourced.</p>
        </section>

        <section className="profile-panel" style={{ marginTop: 10 }}>
          <span className="eyebrow">COMMUNITY OPINION</span><h2>Who do you follow more?</h2>
          <p className="provenance-copy">This is a community poll, not a measure of achievement or fact. {matchup ? "Demo matchup totals shown." : "No matchup record for this pair yet (demo)."}</p>
          <div className="vote-row">
            <button className="button button-outline" onClick={() => void vote("a")}>Vote {left.name}</button>
            <button className="button button-outline" onClick={() => void vote("b")}>Vote {right.name}</button>
          </div>
          {votes && (
            <div className="vote-bars">
              <div className="vote-bar"><span style={{ width: totalVotes ? `${(leftVotes / totalVotes) * 100}%` : "50%" }} /><b>{left.name}: {leftVotes}</b></div>
              <div className="vote-bar alt"><span style={{ width: totalVotes ? `${(rightVotes / totalVotes) * 100}%` : "50%" }} /><b>{right.name}: {rightVotes}</b></div>
              <p className="provenance-copy">Total: {totalVotes} votes. Demo only â€” production uses server-validated one-vote-per-user.</p>
            </div>
          )}
          {voteMsg && <p className="inline-notice" role="status">{voteMsg}</p>}
        </section>

        <div className="compare-controls">
          <button className="button button-outline" onClick={copyLink}><ExternalLink size={15} />Copy share link</button>
          <Link to={`/assistant?about=${encodeURIComponent(`${left.name} and ${right.name}`)}`} className="button button-gold"><Sparkles size={15} />Ask for context</Link>
          <button className="button button-outline" onClick={async () => { if (!user) { setMessage("Sign in to save this comparison."); return; } if (!firebaseConfigured) { setMessage("Firebase is not configured, so comparisons cannot be saved yet."); return; } try { await saveComparison(user.uid, left.slug, right.slug); setMessage("Comparison saved to your account."); } catch { setMessage("Could not save comparison. Check Firebase config/rules."); } }}><Bookmark size={15} />Save comparison</button>
        </div>
        <DataNote>Community voting is demo-only in this build. Secure server-side vote handling (POST /api/votes) is included; enable Firebase Auth + Firestore rules before production.</DataNote>
      </main>
      <Footer />
    </>
  );
}

/* -------------------- RANKINGS -------------------- */
function RankingsPage({ items }: { items: Celebrity[] }) {
  useSeo("Rankings", "Transparent celebrity rankings based on documented, dated metrics.");
  const [tab, setTab] = useState("networth");
  const netWorth = [...seedStats]
    .filter((s) => s.statType === "net_worth" && typeof s.numericValue === "number" && s.reviewStatus !== "needs_review")
    .sort((a, b) => (b.numericValue || 0) - (a.numericValue || 0));
  const nigerian = netWorth.filter((s) => celebrityById(s.celebrityId)?.countryOfOrigin === "Nigeria");
  const international = netWorth.filter((s) => celebrityById(s.celebrityId)?.countryOfOrigin !== "Nigeria");
  const musicians = netWorth.filter((s) => celebrityById(s.celebrityId)?.categories.includes("Musicians"));
  const actors = netWorth.filter((s) => celebrityById(s.celebrityId)?.categories.includes("Actors and actresses"));
  const athletes = netWorth.filter((s) => celebrityById(s.celebrityId)?.categories.includes("Athletes"));
  const creators = netWorth.filter((s) => celebrityById(s.celebrityId)?.categories.includes("Content creators"));
  const mostCompared = seedMatchups.slice().sort((a, b) => (b.voteCounts.a + b.voteCounts.b) - (a.voteCounts.a + a.voteCounts.b));

  const tabs: { id: string; label: string }[] = [
    { id: "networth", label: "Net worth (est.)" },
    { id: "nigeria", label: "Nigeria" },
    { id: "international", label: "International" },
    { id: "musicians", label: "Musicians" },
    { id: "actors", label: "Actors" },
    { id: "athletes", label: "Athletes" },
    { id: "creators", label: "Creators" },
    { id: "followed", label: "Most followed" },
    { id: "matchups", label: "Popular matchups" },
  ];

  function renderNetWorth(list: CelebrityStat[], basis: string) {
    if (!list.length) return <EmptyRank basis={basis} />;
    return (
      <div className="rank-list">
        <div className="rank-meta"><span>Basis: {basis}</span><span>Last reviewed: 2026-05-15</span></div>
        {list.map((s, i) => {
          const p = celebrityById(s.celebrityId);
          if (!p) return null;
          return (
            <Link to={`/celebrity/${p.slug}`} key={s.id} className="rank-row">
              <span className="rank-num">{i + 1}</span>
              <ProfileMark person={p} className="rank-avatar" />
              <span className="rank-name"><b>{p.name}</b><small>{p.profession} Â· {p.countryOfOrigin}</small></span>
              <span className="rank-value"><b>{s.displayValue}</b><small>{formatObserved(s.observedAt)} Â· {s.isEstimate ? "Estimate" : "Reported"}</small></span>
            </Link>
          );
        })}
        <p className="provenance-copy">Net worth values are sample estimates for demonstration. Real rankings must use dated, sourced estimates and show methodology.</p>
      </div>
    );
  }

  function renderMatchups() {
    return (
      <div className="rank-list">
        <div className="rank-meta"><span>Basis: community comparison votes (demo)</span><span>Not a measure of fame or achievement</span></div>
        {mostCompared.map((m, i) => {
          const a = celebrityById(m.celebrityAId); const b = celebrityById(m.celebrityBId);
          if (!a || !b) return null;
          return (
            <Link to={`/compare/${a.slug}-vs-${b.slug}`} key={m.id} className="rank-row">
              <span className="rank-num">{i + 1}</span>
              <span className="rank-name"><b>{a.name} vs {b.name}</b><small>Community matchup</small></span>
              <span className="rank-value"><b>{m.voteCounts.a + m.voteCounts.b} votes</b><small>Demo totals</small></span>
            </Link>
          );
        })}
      </div>
    );
  }

  return (
    <>
      <main className="page-shell">
        <div className="page-intro"><span className="eyebrow">THE LISTS / BUILT ON EVIDENCE</span><h1>Rankings, with<br /><em>receipts.</em></h1><p>Every list needs a clear basis, a date, and sources worth following.</p></div>
        <div className="ranking-filter-bar">
          <span>EXPLORE BY</span>
          {tabs.map((t) => <button key={t.id} type="button" className={tab === t.id ? "rank-tab active" : "rank-tab"} onClick={() => setTab(t.id)}>{t.label}</button>)}
        </div>
        <div style={{ marginTop: 18 }}>
          {tab === "networth" && renderNetWorth(netWorth, "Estimated net worth (sample, dated estimates)")}
          {tab === "nigeria" && renderNetWorth(nigerian, "Estimated net worth â€” Nigerian profiles (sample)")}
          {tab === "international" && renderNetWorth(international, "Estimated net worth â€” international profiles (sample)")}
          {tab === "musicians" && renderNetWorth(musicians, "Estimated net worth â€” musicians (sample)")}
          {tab === "actors" && (actors.length ? renderNetWorth(actors, "Estimated net worth â€” actors/actresses (sample)") : <EmptyRank basis="Actors/actresses net worth ranking" />)}
          {tab === "athletes" && renderNetWorth(athletes, "Estimated net worth â€” athletes (sample)")}
          {tab === "creators" && renderNetWorth(creators, "Estimated net worth â€” content creators (sample)")}
          {tab === "followed" && <EmptyRank basis="Most followed celebrities (requires current, dated follower data from official APIs/sources)" />}
          {tab === "matchups" && renderMatchups()}
        </div>
        <section className="ranking-proof" style={{ marginTop: 30 }}>
          <div><b>{items.length.toString().padStart(2, "0")}</b><span>sample profiles</span></div>
          <div><b>{netWorth.length}</b><span>net-worth estimates shown</span></div>
          <div><b>0</b><span>unsupported winner claims</span></div>
        </section>
      </main>
      <Footer />
    </>
  );
}

function EmptyRank({ basis }: { basis: string }) {
  return (
    <section className="ranking-empty">
      <span className="eyebrow">RANKING / INSUFFICIENT DATA</span>
      <div className="empty-compass"><Compass size={28} /></div>
      <h2>We won't rank a guess.</h2>
      <p>There isn't enough dated, comparable information in this dataset to responsibly publish this leaderboard. Basis: {basis}.</p>
      <Link to="/discover" className="button button-outline">Explore profile records <ArrowRight size={15} /></Link>
    </section>
  );
}


/* -------------------- STORIES -------------------- */
function StoriesPage() {
  useSeo("Stories", "Career breakdowns, success stories, and sourced entertainment context.");
  const [cat, setCat] = useState("");
  const [q, setQ] = useState("");
  const cats = [...new Set(seedArticles.map((a) => a.category))];
  const list = seedArticles.filter((a) => {
    if (a.publicationStatus !== "published") return false;
    if (cat && a.category !== cat) return false;
    if (!q.trim()) return true;
    const hay = `${a.title} ${a.excerpt} ${a.category} ${a.tags.join(" ")} ${a.body.join(" ")}`.toLowerCase();
    return hay.includes(q.trim().toLowerCase());
  });
  return (
    <>
      <main className="page-shell stories-page">
        <div className="page-intro"><span className="eyebrow">THE JOURNAL / EDITORIAL</span><h1>Culture has<br /><em>a backstory.</em></h1><p>Career breakdowns, success stories, and sourced context. Read, search, and explore.</p></div>
        <div className="directory-toolbar" style={{ marginBottom: 18 }}>
          <div className="directory-search" role="search"><Search size={18} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search stories, people, or topics" aria-label="Search stories" /></div>
        </div>
        <div className="ranking-filter-bar" style={{ marginBottom: 24 }}>
          <span>CATEGORY</span>
          <button className={!cat ? "rank-tab active" : "rank-tab"} onClick={() => setCat("")}>All</button>
          {cats.map((c) => <button key={c} className={cat === c ? "rank-tab active" : "rank-tab"} onClick={() => setCat(c)}>{c}</button>)}
        </div>
        {list.length ? <div className="story-grid story-grid-page">
          {list.map((article, index) => (
            <Link to={`/stories/${article.slug}`} className={`story-card story-${(index % 3) + 1}`} key={article.id}>
              <div className="story-image" style={{ backgroundImage: `url("${article.coverImage}")` }} />
              <div className="story-info"><span className="eyebrow">{article.category.toUpperCase()}</span><h3>{article.title}</h3><p>{article.excerpt}</p><span className="story-date">{fmtDate(article.publishedAt)} · {article.author}</span></div>
            </Link>
          ))}
        </div> : <div className="empty-state"><Search size={23} /><h2>No stories found</h2><p>Try a different search or clear the category filter.</p><button className="button button-outline" onClick={() => { setQ(""); setCat(""); }}>Clear filters</button></div>}
        <div className="editorial-note"><span className="eyebrow">EDITORIAL PROMISE</span><h2>Facts first. Context always.</h2><p>Published stories include editorial attribution, publication dates, linked sources, and a correction path. This demo includes sample articles with source references â€” not live news scraping.</p></div>
      </main>
      <Footer />
    </>
  );
}

function ArticlePage() {
  const { slug = "" } = useParams();
  const article = seedArticles.find((a) => a.slug === slug);
  useSeo(article?.title || "Story not found", article?.seoDescription);
  if (!article) return <NotFound />;
  const related = seedArticles.filter((a) => a.id !== article.id && (a.category === article.category || a.tags.some((t) => article.tags.includes(t)))).slice(0, 2);
  const mentioned = article.celebrityIds.map(celebrityById).filter(Boolean) as Celebrity[];
  return (
    <>
      <main className="page-shell article-page">
        <Link to="/stories" className="back-link">â† Back to stories</Link>
        <article className="article-layout">
          <span className="eyebrow">{article.category.toUpperCase()}</span>
          <h1 className="article-title">{article.title}</h1>
          <p className="article-meta">{article.author} Â· Published {fmtDate(article.publishedAt)} Â· Updated {fmtDate(article.updatedAt)}</p>
          <div className="article-cover" style={{ backgroundImage: `url("${article.coverImage}")` }} role="img" aria-label={article.title} />
          <p className="article-attr">{article.imageAttribution}</p>
          <div className="article-body">
            {article.body.map((para, i) => <p key={i}>{para}</p>)}
          </div>
          <div className="article-tags">{article.tags.map((t) => <span key={t} className="fact-tag">{t}</span>)}</div>
          <div className="profile-panel" style={{ marginTop: 24 }}>
            <span className="eyebrow">SOURCES</span>
            <h2>References</h2>
            <SourceList ids={article.sourceIds} />
            <p className="provenance-copy">Correction request: <a className="inline-gold" href={`mailto:corrections@cele.example?subject=${encodeURIComponent("Correction: " + article.title)}`}>corrections@cele.example</a></p>
          </div>
          {mentioned.length > 0 && (
            <div className="profile-panel" style={{ marginTop: 16 }}>
              <span className="eyebrow">MENTIONED PROFILES</span>
              <div className="related-list" style={{ marginTop: 10 }}>{mentioned.map((p) => <Link key={p.id} to={`/celebrity/${p.slug}`} className="related-item"><span>{p.name}</span><small>{p.profession}</small></Link>)}</div>
            </div>
          )}
          {related.length > 0 && (
            <div style={{ marginTop: 28 }}>
              <span className="eyebrow">RELATED STORIES</span>
              <div className="story-grid" style={{ marginTop: 14 }}>
                {related.map((a, i) => (
                  <Link to={`/stories/${a.slug}`} className={`story-card story-${i + 1}`} key={a.id}>
                    <div className="story-image" style={{ backgroundImage: `url("${a.coverImage}")` }} />
                    <div className="story-info"><span className="eyebrow">{a.category.toUpperCase()}</span><h3>{a.title}</h3><p>{a.excerpt}</p></div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </article>
      </main>
      <Footer />
    </>
  );
}

/* -------------------- ASSISTANT -------------------- */
type LocalMsg = { id: string; role: "user" | "assistant"; content: string; citations?: ChatCitation[]; demo?: boolean; createdAt: string; followUps?: string[]; uncertainties?: string[] };
function AssistantPage({ user }: { user: FbUser | null }) {
  useSeo("AI Assistant", "Ask sourced questions about celebrities, careers, and comparisons.");
  const location = useLocation();
  const context = new URLSearchParams(location.search).get("about") || "";
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<LocalMsg[]>([]);
  const [error, setError] = useState("");
  const [conversationId, setConversationId] = useState(() => `conv_${Date.now()}`);
  const [savedNotice, setSavedNotice] = useState("");

  useEffect(() => { if (context) setInput(`Tell me what is documented about ${context}.`); }, [context]);

  async function persist(msgs: LocalMsg[], title?: string) {
    if (!user || !firebaseConfigured) return;
    try {
      await saveConversationMeta(user.uid, conversationId, title || (context ? `About ${context}` : msgs[0]?.content.slice(0, 60) || "Conversation"), context || undefined);
      const last = msgs[msgs.length - 1];
      if (last) await saveConversationMessage(user.uid, conversationId, { role: last.role, content: last.content, citations: last.citations, createdAt: last.createdAt });
    } catch { /* non-blocking */ }
  }

  async function send(event?: FormEvent, prompt?: string) {
    event?.preventDefault();
    const text = (prompt || input).trim();
    if (!text || busy) return;
    const userMsg: LocalMsg = { id: `u_${Date.now()}`, role: "user", content: text, createdAt: new Date().toISOString() };
    const history = [...messages, userMsg];
    setMessages(history);
    setInput("");
    setError("");
    setBusy(true);
    setSavedNotice("");
    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history: messages.slice(-8).map((m) => ({ role: m.role, content: m.content })), context }),
      });
      const result = await response.json() as { answer?: string; demo?: boolean; citations?: ChatCitation[]; followUps?: string[]; uncertainties?: string[]; error?: { message?: string } };
      if (!response.ok) throw new Error(result.error?.message || "The assistant is temporarily unavailable.");
      const assistantMsg: LocalMsg = { id: `a_${Date.now()}`, role: "assistant", content: result.answer || "No answer was returned.", citations: result.citations || [], demo: result.demo, createdAt: new Date().toISOString(), followUps: result.followUps || [], uncertainties: result.uncertainties || [] };
      const next = [...history, assistantMsg];
      setMessages(next);
      await persist([userMsg], undefined);
      await persist([assistantMsg], undefined);
      if (user && firebaseConfigured) setSavedNotice("Conversation saved to your account.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The assistant could not complete this request.");
    } finally {
      setBusy(false);
    }
  }

  function clearConversation() {
    setMessages([]); setError(""); setSavedNotice("");
    setConversationId(`conv_${Date.now()}`);
    setInput(context ? `Tell me what is documented about ${context}.` : "");
  }

  const starters = ["How did Davido become successful?", "Compare Wizkid and Burna Boy's career achievements.", "What should I know about net worth estimates?"];
  return (
    <>
      <main className="assistant-page page-shell">
        <div className="assistant-heading">
          <div><span className="eyebrow"><Sparkles size={13} /> THE RESEARCH ASSISTANT</span><h1>Let's get<br /><em>curious.</em></h1><p>Ask about careers, context, or a comparison. The assistant will be clear about what it can verify.</p></div>
          <div className="assistant-status"><span className="status-dot" /> {firebaseConfigured ? "AI ENDPOINT READY" : "DEMO MODE"} <small>{firebaseConfigured ? "Server endpoint configured; AI key required for live answers" : "No live research configured"}</small></div>
        </div>
        {context && <div className="context-pill">Context: <b>{context}</b> <Link to="/assistant" className="inline-gold">Clear context</Link></div>}
        <div className="chat-panel">
          <div className="chat-top">
            <div><span className="chat-avatar"><Sparkles size={15} /></span><span><b>Cele assistant</b><small>Research-aware Â· labels uncertainty</small></span></div>
            <button className="clear-chat" onClick={clearConversation}><X size={14} /> New conversation</button>
          </div>
          <div className="chat-body" aria-live="polite">
            {!messages.length ? (
              <div className="chat-welcome">
                <div className="chat-welcome-icon"><MessageCircle size={23} /></div>
                <h2>Good questions start here.</h2>
                <p>Try a prompt below, or ask your own. Without a configured AI/research provider, replies will be honest demo responses (no fabricated citations).</p>
                <div className="prompt-chips">{starters.map((item) => <button key={item} onClick={() => void send(undefined, item)}>{item}<ArrowRight size={13} /></button>)}</div>
              </div>
            ) : messages.map((m) => (
              <div className={`chat-message ${m.role}`} key={m.id}>
                <span className="message-author">{m.role === "user" ? "YOU" : "CELEBRITY HOME ASSISTANT"}</span>
                <p style={{ whiteSpace: "pre-wrap" }}>{m.content}</p>
                {m.citations && m.citations.length > 0 && (
                  <div className="chat-citations"><b>Sources</b>{m.citations.map((c, i) => <span key={i}>{c.url ? <a href={c.url} target="_blank" rel="noreferrer">{c.label}</a> : c.label}{c.publisher ? ` â€” ${c.publisher}` : ""}</span>)}</div>
                )}
                {m.uncertainties && m.uncertainties.length > 0 && <div className="chat-uncertainty"><b>Limitations:</b> {m.uncertainties.join(" ")}</div>}
                {m.followUps && m.followUps.length > 0 && <div className="chat-followups">{m.followUps.map((f) => <button key={f} onClick={() => void send(undefined, f)}>{f}</button>)}</div>}
                {m.demo && <span className="demo-response-label">DEMO RESPONSE Â· NO LIVE SEARCH PERFORMED</span>}
              </div>
            ))}
            {busy && <div className="chat-message assistant"><span className="message-author">CELE ASSISTANT</span><p className="typing"><i /><i /><i /> Preparing responseâ€¦</p></div>}
            {error && <div className="chat-error" role="alert"><span>{error}</span><button onClick={() => { const last = [...messages].reverse().find((m) => m.role === "user"); if (last) void send(undefined, last.content); }}>Retry</button></div>}
          </div>
          <form className="chat-compose" onSubmit={(e) => void send(e)}>
            <label className="sr-only" htmlFor="chat-input">Your question</label>
            <textarea id="chat-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask a question..." rows={2} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(); } }} />
            <button type="submit" aria-label="Send question" disabled={!input.trim() || busy}><Send size={17} /></button>
            <small>Enter to send Â· Shift + Enter for a new line</small>
          </form>
        </div>
        {savedNotice && <p className="inline-notice" role="status" style={{ marginTop: 10 }}>{savedNotice}</p>}
        <p className="assistant-disclaimer"><CircleHelp size={14} /> {user ? "Signed-in conversations can be saved to your account when Firebase is configured." : "Guest conversations are temporary and not saved. Sign in to save conversations."} The assistant never invents citations or presents estimates as audited facts.</p>
      </main>
      <Footer />
    </>
  );
}


/* -------------------- AUTH -------------------- */
function LoginPage({ user }: { user: FbUser | null }) {
  useSeo("Sign in", "Sign in to save favorites, comparisons, and conversations.");
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/account" replace />;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!auth) { setNotice("Authentication is unavailable because Firebase is not configured. Add Firebase web app values from .env.example."); return; }
    setBusy(true); setNotice("");
    try {
      if (mode === "register") {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        if (name.trim()) await updateProfile(cred.user, { displayName: name.trim() });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      navigate("/account");
    } catch (err) { setNotice(err instanceof Error ? err.message : "Sign-in failed. Please try again."); }
    finally { setBusy(false); }
  }
  async function resetPassword() {
    if (!auth) { setNotice("Password reset requires Firebase configuration."); return; }
    if (!email.trim()) { setNotice("Enter your email address first."); return; }
    try { await sendPasswordResetEmail(auth, email); setNotice("If an account exists for that address, a reset email has been sent."); }
    catch (err) { setNotice(err instanceof Error ? err.message : "Could not request a password reset."); }
  }
  async function google() {
    if (!auth) { setNotice("Google sign-in requires Firebase configuration."); return; }
    const provider = new GoogleAuthProvider();
    try { await signInWithPopup(auth, provider); navigate("/account"); }
    catch (err) { setNotice(err instanceof Error ? err.message : "Google sign-in failed."); }
  }

  return (
    <>
      <main className="auth-page page-shell">
        <div className="auth-card">
          <span className="eyebrow">YOUR CELEBRITY HOME ACCOUNT</span>
          <h1>{mode === "login" ? "Welcome back." : "Make yourself at home."}</h1>
          <p>Save profiles, comparisons, and conversations.</p>
          <form onSubmit={(e) => void submit(e)}>
            {mode === "register" && <label>Display name<input type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" /></label>}
            <label>Email address<input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
            <label>Password<input type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
            <button type="submit" className="button button-gold auth-submit" disabled={busy}>{busy ? "One moment..." : mode === "login" ? "Sign in" : "Create account"}<ArrowRight size={15} /></button>
          </form>
          <button className="button button-outline auth-submit" style={{ marginTop: 10 }} onClick={() => void google()} type="button">Continue with Google</button>
          <button className="text-button" onClick={() => void resetPassword()}>Forgot your password?</button>
          <div className="auth-switch">{mode === "login" ? "New here?" : "Already have an account?"} <button onClick={() => { setMode(mode === "login" ? "register" : "login"); setNotice(""); }}>{mode === "login" ? "Create an account" : "Sign in"}</button></div>
          {notice && <p className="inline-notice" role="status">{notice}</p>}
          <p className="auth-footnote">Firebase Authentication is optional and inactive until configured. Google sign-in requires enabling the Google provider in Firebase Console.</p>
        </div>
      </main>
      <Footer />
    </>
  );
}

/* -------------------- ACCOUNT -------------------- */
function AccountPage({ user }: { user: FbUser | null }) {
  useSeo("Account", "Manage your saved profiles, comparisons, and conversations.");
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState<string[]>([]);
  const [comparisons, setComparisons] = useState<any[]>([]);
  const [conversations, setConversations] = useState<any[]>([]);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!user) return;
      setLoading(true);
      try {
        const [f, c, conv] = await Promise.all([getFavorites(user.uid), getSavedComparisons(user.uid), listConversations(user.uid)]);
        if (active) { setFavorites(f); setComparisons(c); setConversations(conv); }
      } catch { if (active) setNotice("Could not load some account data. Check Firebase configuration/rules."); }
      finally { if (active) setLoading(false); }
    }
    void load();
    return () => { active = false; };
  }, [user]);

  if (!user) return <Navigate to="/login" replace />;

  async function logout() { if (auth) await signOut(auth); navigate("/"); }
  async function removeConversation(id: string) {
    try { await deleteConversation(user!.uid, id); setConversations((c) => c.filter((x) => x.id !== id)); }
    catch { setNotice("Could not delete conversation."); }
  }
  async function handleDeleteAccount() {
    if (!auth || !auth.currentUser) return;
    const ok = window.confirm("Delete your account and local account data request? This will delete your Firebase Auth account. Firestore personal data deletion requires the configured backend/admin workflow for full cleanup.");
    if (!ok) return;
    try {
      await deleteUser(auth.currentUser);
      navigate("/");
    } catch (err) {
      setNotice(err instanceof Error ? `Account deletion failed: ${err.message}. You may need to sign in again before deleting.` : "Account deletion failed.");
    }
  }

  const favPeople = favorites.map((id) => seedCelebrities.find((c) => c.id === id)).filter(Boolean) as Celebrity[];

  return (
    <>
      <main className="page-shell account-page">
        <span className="eyebrow">YOUR ACCOUNT</span>
        <h1>Good to see you.</h1>
        <p>Signed in as <b>{user.email}</b>{user.displayName ? ` (${user.displayName})` : ""}</p>
        {notice && <p className="inline-notice" role="status">{notice}</p>}

        <section className="account-saved">
          <Bookmark size={20} />
          <h2>Saved profiles</h2>
          {loading ? <p>Loading...</p> : favPeople.length ? (
            <div className="related-list" style={{ marginTop: 12 }}>{favPeople.map((p) => <Link key={p.id} to={`/celebrity/${p.slug}`} className="related-item"><span>{p.name}</span><small>{p.profession}</small></Link>)}</div>
          ) : <p>No saved profiles yet. Browse the directory and save a profile.</p>}
          <Link className="text-link" to="/discover" style={{ marginTop: 12, display: "inline-flex" }}>Browse the directory <ArrowRight size={15} /></Link>
        </section>

        <section className="account-saved">
          <ArrowLeftRight size={20} />
          <h2>Saved comparisons</h2>
          {loading ? <p>Loading...</p> : comparisons.length ? (
            <div className="related-list" style={{ marginTop: 12 }}>{comparisons.map((c) => <Link key={c.slug} to={`/compare/${c.slug}`} className="related-item"><span>{c.slug.replace("-vs-", " vs ")}</span><small>Saved comparison</small></Link>)}</div>
          ) : <p>No saved comparisons yet. Open a comparison and use â€œCopy share linkâ€ or save from your workflow.</p>}
        </section>

        <section className="account-saved">
          <MessageCircle size={20} />
          <h2>Saved conversations</h2>
          {loading ? <p>Loading...</p> : conversations.length ? (
            <div className="related-list" style={{ marginTop: 12 }}>
              {conversations.map((c) => (
                <div key={c.id} className="related-item" style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
                  <span><span style={{ display: "block" }}>{c.title || "Conversation"}</span><small>{c.celebrityContext ? `Context: ${c.celebrityContext}` : "General"}</small></span>
                  <button className="icon-button" aria-label="Delete conversation" onClick={() => void removeConversation(c.id)}><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
          ) : <p>No saved conversations yet. {firebaseConfigured ? "Use the assistant while signed in to save conversations." : "Firebase must be configured to save conversations."}</p>}
          <Link className="text-link" to="/assistant" style={{ marginTop: 12, display: "inline-flex" }}>Open assistant <ArrowRight size={15} /></Link>
        </section>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 10 }}>
          <button className="button button-outline" onClick={() => void logout()}><LogOut size={14} /> Sign out</button>
          <button className="button button-danger" onClick={() => void handleDeleteAccount()}><Trash2 size={14} /> Delete account</button>
        </div>
        <p className="provenance-copy" style={{ marginTop: 14 }}>Account deletion removes your Firebase Auth account. For full personal-data removal (saved items/conversations) in production, connect the server-side deletion workflow described in the README.</p>
      </main>
      <Footer />
    </>
  );
}

/* -------------------- ADMIN -------------------- */
type DraftCelebrity = { name: string; slug: string; profession: string; countryOfOrigin: string; biography: string; careerStartYear: string; categories: string; imageUrl: string };
const emptyDraft: DraftCelebrity = { name: "", slug: "", profession: "", countryOfOrigin: "Nigeria", biography: "", careerStartYear: "", categories: "Musicians", imageUrl: "" };

function AdminPage({ user }: { user: FbUser | null }) {
  useSeo("Admin", "Editorial admin dashboard.");
  const [items, setItems] = useState<Celebrity[]>(() => seedCelebrities);
  const [draft, setDraft] = useState<DraftCelebrity>(emptyDraft);
  const [notice, setNotice] = useState("");
  const [tab, setTab] = useState<"content" | "sources" | "review" | "settings">("content");
  const isAdmin = Boolean(user && (user.email?.endsWith("@cele.example") || (user as any).admin === true));

  // Demo admin gate: real deployment uses server-verified custom claims + Firestore rules.
  if (!user) return <><main className="page-shell unavailable-page"><span className="eyebrow">ADMIN</span><h1>Sign in required.</h1><p>Admin tools require authentication and a server-verified admin role.</p><Link to="/login" className="button button-outline">Sign in</Link></main><Footer /></>;

  function addProfile(e: FormEvent) {
    e.preventDefault();
    if (!isAdmin) { setNotice("Write blocked: your account is not an authorized admin. In production, admin role is verified server-side (custom claims) and enforced by Firestore rules."); return; }
    if (!draft.name.trim() || !draft.slug.trim()) { setNotice("Name and slug are required."); return; }
    const record: Celebrity = {
      id: draft.slug.trim(), name: draft.name.trim(), slug: draft.slug.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      aliases: [], profession: draft.profession.trim() || "Public figure", categories: draft.categories.split(",").map((s) => s.trim()).filter(Boolean),
      nationality: draft.countryOfOrigin.trim(), countryOfOrigin: draft.countryOfOrigin.trim(), biography: draft.biography.trim() || "Biography not yet available.",
      profileImage: draft.imageUrl.trim(), imageAttribution: "Admin-provided image (verify rights before publishing)",
      careerStartYear: draft.careerStartYear ? Number(draft.careerStartYear) : undefined, careerTimeline: [], majorWorks: [], awards: [], businesses: [], socialLinks: [],
      featured: false, profileStatus: "published", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), lastReviewedAt: new Date().toISOString().slice(0, 10), sourceIds: [],
    };
    setItems((prev) => [record, ...prev.filter((p) => p.id !== record.id)]);
    setDraft(emptyDraft);
    setNotice("Profile added to local demo state. Production writes must go through a server endpoint that verifies admin claims and writes to Firestore.");
  }

  return (
    <>
      <main className="page-shell admin-page">
        <div className="page-intro"><span className="eyebrow">EDITORIAL WORKSPACE</span><h1>Admin<br /><em>dashboard.</em></h1><p>Manage sample content. Real writes require server-verified admin claims and Firestore security rules.</p></div>
        {!isAdmin && <div className="notice-box">You are signed in but not recognized as an admin in this demo. Demo admin access is limited to accounts ending with <code>@cele.example</code>. Production must use Firebase custom claims checked on the server.</div>}
        <div className="ranking-filter-bar" style={{ marginBottom: 18 }}>
          <span>ADMIN</span>
          {(["content", "sources", "review", "settings"] as const).map((t) => <button key={t} className={tab === t ? "rank-tab active" : "rank-tab"} onClick={() => setTab(t)}>{t}</button>)}
        </div>
        {notice && <p className="inline-notice" role="status" style={{ marginBottom: 14 }}>{notice}</p>}

        {tab === "content" && (
          <div className="admin-grid">
            <section className="profile-panel">
              <span className="eyebrow">ADD / UPDATE PROFILE (DEMO)</span>
              <h2>Celebrity record</h2>
              <form className="admin-form" onSubmit={addProfile}>
                <label>Name<input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value, slug: e.target.value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-") })} required /></label>
                <label>Slug<input value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: e.target.value })} required /></label>
                <label>Profession<input value={draft.profession} onChange={(e) => setDraft({ ...draft, profession: e.target.value })} /></label>
                <label>Country<input value={draft.countryOfOrigin} onChange={(e) => setDraft({ ...draft, countryOfOrigin: e.target.value })} /></label>
                <label>Categories (comma-separated)<input value={draft.categories} onChange={(e) => setDraft({ ...draft, categories: e.target.value })} /></label>
                <label>Career start year<input value={draft.careerStartYear} onChange={(e) => setDraft({ ...draft, careerStartYear: e.target.value })} /></label>
                <label>Biography<textarea value={draft.biography} onChange={(e) => setDraft({ ...draft, biography: e.target.value })} rows={4} /></label>
                <button className="button button-gold" type="submit">Save to demo state</button>
              </form>
            </section>
            <section className="profile-panel">
              <span className="eyebrow">CURRENT RECORDS</span>
              <h2>Profiles ({items.length})</h2>
              <div className="admin-list">
                {items.map((p) => (
                  <div key={p.id} className="admin-list-item">
                    <span><b>{p.name}</b><small>{p.countryOfOrigin} Â· {p.profileStatus} Â· reviewed {p.lastReviewedAt}</small></span>
                    <span className="sample-pill">SAMPLE</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {tab === "sources" && (
          <section className="profile-panel">
            <span className="eyebrow">SOURCES</span><h2>Source records ({seedSources.length})</h2>
            <div className="admin-list">{seedSources.map((s) => <div key={s.id} className="admin-list-item"><span><b>{s.title}</b><small>{s.publisher} Â· {s.sourceType} Â· {s.url}</small></span><span className="sample-pill">SOURCE</span></div>)}</div>
            <p className="provenance-copy" style={{ marginTop: 12 }}>In production, sources are managed via server-validated admin endpoints with URL validation and provenance fields.</p>
          </section>
        )}

        {tab === "review" && (
          <section className="profile-panel">
            <span className="eyebrow">REVIEW QUEUE</span><h2>Records needing attention</h2>
            <div className="admin-list">
              {seedStats.filter((s) => s.reviewStatus === "needs_review").map((s) => {
                const p = celebrityById(s.celebrityId);
                return <div key={s.id} className="admin-list-item"><span><b>{p?.name || s.celebrityId} â€” {s.statType}</b><small>Status: {s.reviewStatus}. {s.methodology}</small></span><span className="sample-pill">REVIEW</span></div>;
              })}
              {seedStats.filter((s) => s.reviewStatus === "needs_review").length === 0 && <p className="provenance-copy">No records flagged for review in the sample dataset.</p>}
            </div>
          </section>
        )}

        {tab === "settings" && (
          <section className="profile-panel">
            <span className="eyebrow">SETUP & LIMITS</span><h2>Configuration status</h2>
            <div className="fact-list">
              <div><span>Firebase configured</span><b>{firebaseConfigured ? "Yes (env provided)" : "No â€” using sample data"}</b></div>
              <div><span>AI provider key (server)</span><b>Configured in server env only (never VITE_). Demo fallback active when missing.</b></div>
              <div><span>Research provider</span><b>Not configured. Add SEARCH_API_KEY / provider adapter.</b></div>
              <div><span>Admin writes</span><b>Disabled in demo UI without admin claim; Firestore rules deny client writes.</b></div>
              <div><span>Vote API</span><b>/api/votes requires Firebase Admin credentials on server.</b></div>
            </div>
            <p className="provenance-copy" style={{ marginTop: 12 }}>See README.md for required environment variables and deployment steps.</p>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}

/* -------------------- INFO / 404 -------------------- */
function InfoPage({ page }: { page: "about" | "privacy" | "terms" }) {
  const content = {
    about: { title: "About", heading: "Culture, with context.", body: "Celebrity Home is a premium celebrity discovery, intelligence, and comparison platform. We combine profiles, sourced editorial context, side-by-side comparisons, and a cautious AI assistant. We label estimates, show sources, and say when information is unavailable. This build includes sample data for demonstration." },
    privacy: { title: "Privacy", heading: "Privacy matters.", body: "This demo does not run analytics trackers. If Firebase is configured, account data (email, favorites, saved comparisons, saved conversations) is stored in your Firebase project and protected by Firestore security rules. Guest AI conversations are not saved. A production launch should include a reviewed privacy policy, data retention policy, and a full account-data deletion workflow. Contact: privacy@cele.example." },
    terms: { title: "Terms", heading: "Use responsibly.", body: "Cele provides editorial/sample information for demonstration. Profile details, net worth figures, and rankings may be incomplete or estimated and must not be treated as audited financial, legal, or professional advice. Users must not submit unlawful or abusive content. A production launch requires finalized terms reviewed for your jurisdiction." },
  }[page];
  useSeo(content.title, content.body.slice(0, 155));
  return (
    <main className="page-shell">
      <section className="info-page">
        <span className="eyebrow">CELE</span>
        <h1>{content.heading}</h1>
        <p className="info-body">{content.body}</p>
        {page === "privacy" && (
          <div className="profile-panel" style={{ marginTop: 24 }}>
            <span className="eyebrow">DATA HANDLING (SUMMARY)</span>
            <div className="fact-list">
              <div><span>Public browsing</span><b>No account required</b></div>
              <div><span>Guest AI chat</span><b>Temporary, not saved</b></div>
              <div><span>Account data</span><b>Stored in Firebase (when configured), owner-only access</b></div>
              <div><span>Deletion</span><b>Account deletion available; full data wipe requires configured backend workflow</b></div>
            </div>
          </div>
        )}
        <p style={{ marginTop: 24 }}><Link className="text-link" to="/">Back home <ArrowRight size={15} /></Link></p>
      </section>
      <Footer />
    </main>
  );
}

function NotFound() {
  useSeo("Page not found");
  return (
    <main className="page-shell">
      <section className="not-found">
        <span className="eyebrow">404</span>
        <h1>This page doesn't <em>exist.</em></h1>
        <p>The link may be broken, or the page may have been moved.</p>
        <Link to="/" className="button button-gold" style={{ marginTop: 18 }}>Go home <ArrowRight size={15} /></Link>
      </section>
      <Footer />
    </main>
  );
}

/* -------------------- APP ROOT -------------------- */
export default function App() {
  const [user, setUser] = useState<FbUser | null>(null);
  useEffect(() => { if (!auth) return; return onAuthStateChanged(auth, setUser); }, []);
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const current = document.documentElement.dataset.theme;
    return current === "light" ? "light" : "dark";
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("cele-theme", theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "light" ? "#f7f5f1" : "#0b0b0d");
  }, [theme]);
  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));
  const items = seedCelebrities.filter((c) => c.profileStatus === "published");

  return (
    <div className="app">
      <a className="skip-link" href="#main">Skip to content</a>
      <Header user={user} theme={theme} onToggleTheme={toggleTheme} />
      <div id="main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/discover" element={<DiscoverPage items={items} />} />
          <Route path="/celebrity/:slug" element={<ProfilePage items={items} user={user} />} />
          <Route path="/compare" element={<ComparePage items={items} user={user} />} />
          <Route path="/compare/:pair" element={<ComparePage items={items} user={user} />} />
          <Route path="/rankings" element={<RankingsPage items={items} />} />
          <Route path="/stories" element={<StoriesPage />} />
          <Route path="/stories/:slug" element={<ArticlePage />} />
          <Route path="/assistant" element={<AssistantPage user={user} />} />
          <Route path="/login" element={<LoginPage user={user} />} />
          <Route path="/account" element={<AccountPage user={user} />} />
          <Route path="/admin" element={<AdminPage user={user} />} />
          <Route path="/about" element={<InfoPage page="about" />} />
          <Route path="/privacy" element={<InfoPage page="privacy" />} />
          <Route path="/terms" element={<InfoPage page="terms" />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </div>
  );
}










