import { collection, deleteDoc, doc, getDocs, setDoc, type DocumentData } from "firebase/firestore";
import { db, firebaseConfigured } from "../lib/firebase";
import { articles as seedArticles, celebrities as seedCelebrities, celebrityStats as seedStats, matchups as seedMatchups, sources as seedSources } from "../data/seed";
import type { Article, Celebrity, CelebrityStat, Matchup, Source } from "../types";

export function getSources(): Source[] { return seedSources; }
export function getSourceById(id: string) { return seedSources.find((s) => s.id === id); }

export function getCelebrities(): Celebrity[] { return seedCelebrities.filter((c) => c.profileStatus === "published"); }
export function getCelebrityBySlug(slug: string) { return getCelebrities().find((c) => c.slug === slug); }
export function getCelebrityById(id: string) { return seedCelebrities.find((c) => c.id === id); }

export function getStatsForCelebrity(celebrityId: string): CelebrityStat[] {
  return seedStats.filter((s) => s.celebrityId === celebrityId);
}
export function getAllStats(): CelebrityStat[] { return seedStats; }

export function getArticles(): Article[] { return seedArticles.filter((a) => a.publicationStatus === "published"); }
export function getArticleBySlug(slug: string) { return getArticles().find((a) => a.slug === slug); }
export function getArticlesForCelebrity(id: string) { return getArticles().filter((a) => a.celebrityIds.includes(id)); }

export function getMatchups(): Matchup[] { return seedMatchups; }
export function getMatchupByPair(a: string, b: string) {
  return seedMatchups.find((m) => (m.celebrityAId === a && m.celebrityBId === b) || (m.celebrityAId === b && m.celebrityBId === a));
}

// Firestore-backed user data (falls back gracefully when not configured)
export async function getFavorites(uid: string): Promise<string[]> {
  if (!db) return [];
  const snap = await getDocs(collection(db, "users", uid, "favorites"));
  return snap.docs.map((d: { id: string }) => d.id);
}
export async function toggleFavorite(uid: string, celebrityId: string, isSaved: boolean): Promise<void> {
  if (!db) throw new Error("Firebase is not configured.");
  const ref = doc(db, "users", uid, "favorites", celebrityId);
  if (isSaved) await deleteDoc(ref);
  else await setDoc(ref, { celebrityId, createdAt: new Date().toISOString() });
}

export async function saveComparison(uid: string, a: string, b: string): Promise<void> {
  if (!db) throw new Error("Firebase is not configured.");
  const slug = `${a}-vs-${b}`;
  await setDoc(doc(db, "users", uid, "savedComparisons", slug), { celebrityAId: a, celebrityBId: b, slug, createdAt: new Date().toISOString() });
}
export async function getSavedComparisons(uid: string) {
  if (!db) return [] as { slug: string; celebrityAId: string; celebrityBId: string; createdAt: string }[];
  const snap = await getDocs(collection(db, "users", uid, "savedComparisons"));
  return snap.docs.map((d: { data: () => DocumentData }) => d.data() as any);
}

export async function saveConversationMeta(uid: string, conversationId: string, title: string, celebrityContext?: string) {
  if (!db) return;
  await setDoc(doc(db, "users", uid, "conversations", conversationId), { title, celebrityContext: celebrityContext || "", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, { merge: true });
}
export async function saveConversationMessage(uid: string, conversationId: string, message: { role: string; content: string; citations?: any[]; createdAt: string }) {
  if (!db) return;
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  await setDoc(doc(db, "users", uid, "conversations", conversationId, "messages", id), message);
}
export async function listConversations(uid: string) {
  if (!db) return [] as any[];
  const snap = await getDocs(collection(db, "users", uid, "conversations"));
  return snap.docs.map((d: { id: string; data: () => DocumentData }) => ({ id: d.id, ...(d.data() as any) })).sort((a: any, b: any) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
}
export async function getConversationMessages(uid: string, conversationId: string) {
  if (!db) return [] as any[];
  const snap = await getDocs(collection(db, "users", uid, "conversations", conversationId, "messages"));
  return snap.docs.map((d: { id: string; data: () => DocumentData }) => ({ id: d.id, ...(d.data() as any) })).sort((a: any, b: any) => (a.createdAt || "").localeCompare(b.createdAt || ""));
}
export async function deleteConversation(uid: string, conversationId: string) {
  if (!db) return;
  const msgs = await getDocs(collection(db, "users", uid, "conversations", conversationId, "messages"));
  await Promise.all(msgs.docs.map((m: { ref: any }) => deleteDoc(m.ref)));
  await deleteDoc(doc(db, "users", uid, "conversations", conversationId));
}

export async function loadPublishedCelebritiesFromFirestore(): Promise<Celebrity[] | null> {
  if (!firebaseConfigured || !db) return null;
  try {
    const results = await getDocs(collection(db, "celebrities"));
    const remote = results.docs.map((s: { data: () => DocumentData }) => s.data() as any).filter((r: any) => r.profileStatus === "published");
    if (!remote.length) return null;
    // Map to our shape defensively
    return remote.map((r: any) => ({
      id: String(r.id || r.slug || r.name),
      name: String(r.name || ""),
      slug: String(r.slug || ""),
      aliases: Array.isArray(r.aliases) ? r.aliases : [],
      profession: String(r.profession || "Public figure"),
      categories: Array.isArray(r.categories) ? r.categories : [],
      nationality: String(r.nationality || r.countryOfOrigin || ""),
      countryOfOrigin: String(r.countryOfOrigin || r.nationality || ""),
      biography: String(r.biography || ""),
      profileImage: String(r.profileImage || ""),
      imageAttribution: String(r.imageAttribution || ""),
      careerStartYear: typeof r.careerStartYear === "number" ? r.careerStartYear : undefined,
      careerTimeline: Array.isArray(r.careerTimeline) ? r.careerTimeline : [],
      majorWorks: Array.isArray(r.majorWorks) ? r.majorWorks : [],
      awards: Array.isArray(r.awards) ? r.awards : [],
      businesses: Array.isArray(r.businesses) ? r.businesses : [],
      socialLinks: Array.isArray(r.socialLinks) ? r.socialLinks : [],
      featured: Boolean(r.featured),
      profileStatus: "published",
      createdAt: String(r.createdAt || ""),
      updatedAt: String(r.updatedAt || ""),
      lastReviewedAt: String(r.lastReviewedAt || ""),
      sourceIds: Array.isArray(r.sourceIds) ? r.sourceIds : [],
    })) as Celebrity[];
  } catch (e) {
    console.error("Firestore load failed", e);
    return null;
  }
}

