// LinkedIn AI Studio – Constants & Type definitions
// Shared enums, labels, and types used across the frontend

// ─── Post Status ───
export const POST_STATUS = {
  DRAFT: "DRAFT",
  SCHEDULED: "SCHEDULED",
  PUBLISHING: "PUBLISHING",
  PUBLISHED: "PUBLISHED",
  FAILED: "FAILED",
  ARCHIVED: "ARCHIVED",
} as const;

export type PostStatus = (typeof POST_STATUS)[keyof typeof POST_STATUS];

export const STATUS_CONFIG: Record<
  PostStatus,
  { label: string; color: string; dotColor: string }
> = {
  DRAFT: { label: "Draft", color: "text-amber bg-amber/15", dotColor: "bg-amber" },
  SCHEDULED: { label: "Scheduled", color: "text-indigo bg-indigo/15", dotColor: "bg-indigo" },
  PUBLISHING: { label: "Publishing", color: "text-teal bg-teal/15", dotColor: "bg-teal" },
  PUBLISHED: { label: "Published", color: "text-emerald bg-emerald/15", dotColor: "bg-emerald" },
  FAILED: { label: "Failed", color: "text-rose bg-rose/15", dotColor: "bg-rose" },
  ARCHIVED: { label: "Archived", color: "text-muted-foreground bg-muted", dotColor: "bg-muted-foreground" },
};

// Per-status class applied to FullCalendar events (see `.fc-ev-*` in globals.css).
export const STATUS_EVENT_CLASS: Record<PostStatus, string> = {
  DRAFT: "fc-ev-amber",
  SCHEDULED: "fc-ev-indigo",
  PUBLISHING: "fc-ev-teal",
  PUBLISHED: "fc-ev-emerald",
  FAILED: "fc-ev-rose",
  ARCHIVED: "fc-ev-muted",
};

// Order + labels of the status groups shown in the Posts hub rail.
export const POST_STATUS_GROUPS: { key: PostStatus | "ALL"; label: string }[] = [
  { key: "ALL", label: "All" },
  { key: "DRAFT", label: "Drafts" },
  { key: "SCHEDULED", label: "Scheduled" },
  { key: "PUBLISHED", label: "Published" },
  { key: "FAILED", label: "Failed" },
  { key: "ARCHIVED", label: "Archived" },
];

// ─── Post Format ───
export const POST_FORMAT = {
  THOUGHT_LEADERSHIP: "THOUGHT_LEADERSHIP",
  STORYTELLING: "STORYTELLING",
  EDUCATIONAL: "EDUCATIONAL",
  HIRING: "HIRING",
  ANNOUNCEMENT: "ANNOUNCEMENT",
  ENGAGEMENT: "ENGAGEMENT",
} as const;

export type PostFormat = (typeof POST_FORMAT)[keyof typeof POST_FORMAT];

export const FORMAT_LABELS: Record<PostFormat, string> = {
  THOUGHT_LEADERSHIP: "Thought Leadership",
  STORYTELLING: "Storytelling",
  EDUCATIONAL: "Educational",
  HIRING: "Hiring",
  ANNOUNCEMENT: "Announcement",
  ENGAGEMENT: "Engagement",
};

// ─── Tone ───
export const TONE = {
  PROFESSIONAL: "PROFESSIONAL",
  CASUAL: "CASUAL",
  FOUNDER: "FOUNDER",
  CORPORATE: "CORPORATE",
  EDUCATIONAL: "EDUCATIONAL",
  MOTIVATIONAL: "MOTIVATIONAL",
} as const;

export type Tone = (typeof TONE)[keyof typeof TONE];

export const TONE_LABELS: Record<Tone, string> = {
  PROFESSIONAL: "Professional",
  CASUAL: "Casual",
  FOUNDER: "Founder",
  CORPORATE: "Corporate",
  EDUCATIONAL: "Educational",
  MOTIVATIONAL: "Motivational",
};

// ─── Knowledge Source Types ───
export const KNOWLEDGE_SOURCE_TYPE = {
  RESUME: "RESUME",
  PORTFOLIO: "PORTFOLIO",
  BLOG: "BLOG",
  COMPANY_INFO: "COMPANY_INFO",
  NOTES: "NOTES",
  ARTICLE: "ARTICLE",
  DOCUMENT: "DOCUMENT",
} as const;

export type KnowledgeSourceType =
  (typeof KNOWLEDGE_SOURCE_TYPE)[keyof typeof KNOWLEDGE_SOURCE_TYPE];

export const SOURCE_TYPE_LABELS: Record<KnowledgeSourceType, string> = {
  RESUME: "Resume",
  PORTFOLIO: "Portfolio",
  BLOG: "Blog",
  COMPANY_INFO: "Company Info",
  NOTES: "Notes",
  ARTICLE: "Article",
  DOCUMENT: "Document",
};

// ─── AI Actions ───
export const AI_ACTIONS = [
  { value: "REWRITE", label: "Rewrite" },
  { value: "SHORTEN", label: "Shorten" },
  { value: "EXPAND", label: "Expand" },
  { value: "IMPROVE", label: "Improve" },
  { value: "REPHRASE", label: "Rephrase" },
  { value: "CHANGE_TONE", label: "Change Tone" },
] as const;

// ─── Shared Interfaces ───
export interface Post {
  id: string;
  userId: string;
  title: string | null;
  format: PostFormat;
  tone: Tone;
  status: PostStatus;
  content: string;
  scheduledFor: string | null;
  publishedAt: string | null;
  linkedinPostUrn: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PostVariation {
  id: string;
  postId: string;
  label: string | null;
  content: string;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface KnowledgeSource {
  id: string;
  userId: string;
  type: KnowledgeSourceType;
  title: string;
  originalUrl: string | null;
  fileUrl: string | null;
  rawText: string | null;
  summary: string | null;
  status: "PENDING" | "PROCESSING" | "READY" | "FAILED";
  createdAt: string;
  updatedAt: string;
}

export interface BrandProfile {
  id: string;
  userId: string;
  headline: string | null;
  bio: string | null;
  audience: string | null;
  contentPillars: string[];
  voiceRules: string | null;
  avoidRules: string | null;
  brandColors: string[];
  logoUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface GeneratePostRequest {
  input: string;
  format: PostFormat;
  tone: Tone;
  variationCount: number;
  useKnowledgeBase: boolean;
}

export interface GeneratePostResponse {
  variations: PostVariation[];
  usage: {
    provider: string;
    model: string;
    inputTokens: number;
    outputTokens: number;
    estimatedCostUsd: number;
  };
}

export interface ManualMetric {
  id: string;
  postId: string;
  impressions: number | null;
  likes: number | null;
  comments: number | null;
  reposts: number | null;
  notes: string | null;
  capturedAt: string;
}

// ─── Navigation ───
export interface NavItem {
  title: string;
  href: string;
  icon: string;
  badge?: string;
}

export const NAV_ITEMS: NavItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: "LayoutDashboard" },
  { title: "Posts", href: "/posts", icon: "LayoutList" },
  { title: "Editor", href: "/editor", icon: "PenLine" },
  { title: "Calendar", href: "/calendar", icon: "CalendarDays" },
  { title: "Knowledge Base", href: "/knowledge-base", icon: "BookOpen" },
  { title: "Visual Studio", href: "/visual-studio", icon: "Palette" },
  { title: "Analytics", href: "/analytics", icon: "BarChart3" },
  { title: "Settings", href: "/settings", icon: "Settings" },
];
