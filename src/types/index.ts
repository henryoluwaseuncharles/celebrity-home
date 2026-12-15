export type ProfileStatus = "published" | "draft" | "needs_review";
export type ReviewStatus = "verified" | "estimated" | "disputed" | "needs_review";

export interface Source {
  id: string;
  title: string;
  publisher: string;
  url: string;
  publishedAt?: string;
  accessedAt?: string;
  sourceType: "official" | "media" | "reference" | "social" | "award" | "other";
  reliabilityNotes?: string;
  relevantClaims?: string[];
}

export interface CareerMilestone {
  year: string;
  title: string;
  detail: string;
}

export interface Award {
  name: string;
  year?: number;
  work?: string;
  result?: "won" | "nominated";
  sourceId?: string;
}

export interface Business {
  name: string;
  category: string;
  description: string;
  sourceId?: string;
}

export interface SocialLink {
  platform: "instagram" | "x" | "youtube" | "tiktok" | "facebook" | "website";
  label: string;
  url: string;
}

export interface Celebrity {
  id: string;
  name: string;
  slug: string;
  aliases: string[];
  profession: string;
  categories: string[];
  nationality: string;
  countryOfOrigin: string;
  birthDate?: string;
  ageNote?: string;
  biography: string;
  earlyLife?: string;
  education?: string;
  profileImage: string;
  imageAttribution: string;
  careerStartYear?: number;
  careerTimeline: CareerMilestone[];
  majorWorks: string[];
  awards: Award[];
  businesses: Business[];
  socialLinks: SocialLink[];
  featured: boolean;
  profileStatus: ProfileStatus;
  createdAt: string;
  updatedAt: string;
  lastReviewedAt: string;
  sourceIds: string[];
}

export interface CelebrityStat {
  id: string;
  celebrityId: string;
  statType: "net_worth" | "followers_instagram" | "followers_x" | "followers_youtube" | "monthly_listeners";
  numericValue: number | null;
  currency?: string;
  displayValue: string;
  isEstimate: boolean;
  methodology: string;
  sourceIds: string[];
  observedAt: string;
  reviewedAt: string;
  reviewStatus: ReviewStatus;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  body: string[];
  category: string;
  tags: string[];
  celebrityIds: string[];
  coverImage: string;
  imageAttribution: string;
  author: string;
  publicationStatus: "published" | "draft";
  publishedAt: string;
  updatedAt: string;
  sourceIds: string[];
  seoTitle: string;
  seoDescription: string;
}

export interface ComparisonRecord {
  id: string;
  celebrityAId: string;
  celebrityBId: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
  visibility: "public";
}

export interface Matchup {
  id: string;
  celebrityAId: string;
  celebrityBId: string;
  voteCounts: { a: number; b: number };
  status: "open" | "closed";
  createdAt: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  role: "user" | "admin";
  createdAt: string;
}

export interface Favorite {
  celebrityId: string;
  createdAt: string;
}

export interface SavedComparison {
  celebrityAId: string;
  celebrityBId: string;
  slug: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  title: string;
  celebrityContext?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChatCitation {
  label: string;
  url?: string;
  publisher?: string;
  note?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: ChatCitation[];
  createdAt: string;
  status: "done" | "error" | "streaming";
  demo?: boolean;
}

export interface AiChatRequest {
  message: string;
  history: { role: "user" | "assistant"; content: string }[];
  context?: string;
  conversationId?: string;
}

export interface AiChatResponse {
  answer: string;
  citations: ChatCitation[];
  uncertainties: string[];
  followUps: string[];
  demo: boolean;
  searched: boolean;
}

export interface VoteRequest {
  matchupId: string;
  choice: "a" | "b";
}
