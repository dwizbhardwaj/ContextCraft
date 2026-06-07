/**
 * Thin client for the ContextCraft FastAPI backend. Every call attaches the
 * caller's Clerk JWT as a Bearer token so the backend can authorize it.
 */

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export interface UserProfilePayload {
  learningGoal: string;
  topics: string[];
  learningStyle: "quick_quizzes" | "deep_dives" | "step_by_step" | "mixed";
  dailyGoalMinutes: number;
}

export interface UserProfile extends UserProfilePayload {
  id: string;
  clerkUserId: string;
  createdAt: string;
}

async function request<T>(
  path: string,
  token: string | null,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });

  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      detail = body.detail ?? detail;
    } catch {
      // non-JSON error body; keep statusText
    }
    throw new ApiError(res.status, detail);
  }

  return res.json() as Promise<T>;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** POST /api/users/setup — create the user record with onboarding prefs. */
export function setupUser(payload: UserProfilePayload, token: string | null) {
  return request<UserProfile>("/api/users/setup", token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/** GET /api/users/me — fetch the current user's profile. */
export function getCurrentUser(token: string | null) {
  return request<UserProfile>("/api/users/me", token, { method: "GET" });
}


// ---------------------------------------------------------------------------
// Documents
// ---------------------------------------------------------------------------

export type DocumentStatus = "processing" | "ready" | "failed";
export type DocumentStep =
  | "uploading"
  | "extracting"
  | "chunking"
  | "embedding"
  | "ready"
  | "failed";

export interface DocumentDTO {
  id: string;
  userId: string;
  title: string;
  fileType: "pdf" | "txt" | "md" | "url";
  sourceUrl: string | null;
  s3Url: string | null;
  status: DocumentStatus;
  step: DocumentStep | null;
  error: string | null;
  pageCount: number | null;
  chunkCount: number;
  createdAt: string;
}

export interface DocumentStatusEvent {
  documentId: string;
  status: DocumentStatus;
  step: DocumentStep | null;
  progress: number;
  chunkCount: number;
  error: string | null;
}

/** GET /api/documents — list the current user's documents. */
export function listDocuments(token: string | null) {
  return request<DocumentDTO[]>("/api/documents", token, { method: "GET" });
}

/** POST /api/documents/upload — multipart file upload. */
export async function uploadDocument(
  file: File,
  token: string | null,
  title?: string,
): Promise<DocumentDTO> {
  const form = new FormData();
  form.append("file", file);
  if (title) form.append("title", title);

  const res = await fetch(`${API_BASE}/api/documents/upload`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: form,
  });
  if (!res.ok) {
    let detail = res.statusText;
    try {
      detail = (await res.json()).detail ?? detail;
    } catch {
      /* keep statusText */
    }
    throw new ApiError(res.status, detail);
  }
  return res.json();
}

/** POST /api/documents/upload-url — ingest a URL. */
export function uploadUrl(
  url: string,
  token: string | null,
  title?: string,
) {
  return request<DocumentDTO>("/api/documents/upload-url", token, {
    method: "POST",
    body: JSON.stringify({ url, title }),
  });
}

/** DELETE /api/documents/{id} */
export async function deleteDocument(id: string, token: string | null) {
  const res = await fetch(`${API_BASE}/api/documents/${id}`, {
    method: "DELETE",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  if (!res.ok && res.status !== 204) {
    throw new ApiError(res.status, "Failed to delete document");
  }
}

/** WebSocket URL for live ingestion status of a document. */
export function documentStatusWsUrl(documentId: string): string {
  const wsBase = API_BASE.replace(/^http/, "ws");
  return `${wsBase}/ws/documents/${documentId}/status`;
}


// ---------------------------------------------------------------------------
// Sessions
// ---------------------------------------------------------------------------

export interface SessionStartResponse {
  sessionId: string;
  documentId: string;
  firstQuestion: string;
  bloomLevel: number;
  conceptMap: string[];
}

/** Evaluation block keys are snake_case (backend plain model). */
export interface EvaluationData {
  score: number;
  bloom_level: number;
  concepts_demonstrated: string[];
  concepts_missed: string[];
  next_question_difficulty: "easier" | "same" | "harder";
}

export interface SessionMessageDTO {
  id: string;
  role: "user" | "assistant";
  content: string;
  evaluation: EvaluationData | null;
  bloomLevel: number | null;
  timestamp: string;
}

export interface SessionSummary {
  id: string;
  documentId: string;
  totalQuestions: number;
  avgScore: number;
  bloomLevelReached: number;
  startedAt: string;
  endedAt: string | null;
}

export function startSession(documentId: string, token: string | null) {
  return request<SessionStartResponse>("/api/sessions/start", token, {
    method: "POST",
    body: JSON.stringify({ documentId }),
  });
}

export function getSessionMessages(sessionId: string, token: string | null) {
  return request<SessionMessageDTO[]>(
    `/api/sessions/${sessionId}/messages`,
    token,
    { method: "GET" },
  );
}

export function endSession(sessionId: string, token: string | null) {
  return request<SessionSummary>(`/api/sessions/${sessionId}/end`, token, {
    method: "POST",
  });
}

/** WebSocket URL for a session, with the Clerk token as a query param. */
export function sessionWsUrl(sessionId: string, token: string | null): string {
  const wsBase = API_BASE.replace(/^http/, "ws");
  const q = token ? `?token=${encodeURIComponent(token)}` : "";
  return `${wsBase}/ws/sessions/${sessionId}${q}`;
}


// ---------------------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------------------

export interface DashboardStats {
  totalSessions: number;
  conceptsMastered: number;
  currentStreak: number;
  averageScore: number;
}

export interface GraphNode {
  id: string;
  label: string;
  score: number;
  bloomLevel: number;
}

export interface GraphEdge {
  source: string;
  target: string;
  weight: number;
}

export interface KnowledgeGraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface WeakConcept {
  concept: string;
  score: number;
  documentId: string | null;
  documentTitle: string | null;
}

export interface SessionListItem {
  id: string;
  documentId: string;
  documentTitle: string;
  avgScore: number;
  bloomLevelReached: number;
  totalQuestions: number;
  concepts: string[];
  startedAt: string;
  endedAt: string | null;
}

export function getDashboardStats(token: string | null) {
  return request<DashboardStats>("/api/dashboard/stats", token, { method: "GET" });
}

export function getKnowledgeGraph(token: string | null) {
  return request<KnowledgeGraphData>("/api/dashboard/knowledge-graph", token, {
    method: "GET",
  });
}

export function getWeakConcepts(token: string | null) {
  return request<WeakConcept[]>("/api/dashboard/weak-concepts", token, {
    method: "GET",
  });
}

export function listSessions(token: string | null, limit = 5) {
  return request<SessionListItem[]>(`/api/sessions?limit=${limit}`, token, {
    method: "GET",
  });
}


// ---------------------------------------------------------------------------
// Progress & Reports
// ---------------------------------------------------------------------------

export type ScoreRange = "7d" | "30d" | "all";

export interface ScorePoint {
  label: string;
  date: string;
  score: number;
}

export interface BloomRadarPoint {
  level: string;
  value: number;
}

export interface DocumentProgress {
  documentTitle: string;
  sessions: number;
  avgScore: number;
}

export interface HeatmapDay {
  date: string;
  minutes: number;
  sessions: number;
}

export interface StreakInfo {
  currentStreak: number;
  longestStreak: number;
}

export interface ReportPayload {
  displayName: string;
  topConcept: string | null;
  topConceptScore: number;
  currentStreak: number;
  avgScore: number;
  conceptsMastered: number;
  totalSessions: number;
  dateRange: string;
}

export interface ReportResponse {
  token: string;
  payload: ReportPayload;
  createdAt: string;
  expiresAt: string | null;
  expired: boolean;
}

export function getScoreOverTime(token: string | null, range: ScoreRange) {
  return request<ScorePoint[]>(
    `/api/progress/score-over-time?range=${range}`,
    token,
    { method: "GET" },
  );
}

export function getBloomRadar(token: string | null) {
  return request<BloomRadarPoint[]>("/api/progress/bloom-radar", token, {
    method: "GET",
  });
}

export function getProgressByDocument(token: string | null) {
  return request<DocumentProgress[]>("/api/progress/by-document", token, {
    method: "GET",
  });
}

export function getHeatmap(token: string | null, weeks = 12) {
  return request<HeatmapDay[]>(`/api/progress/heatmap?weeks=${weeks}`, token, {
    method: "GET",
  });
}

export function getStreakInfo(token: string | null) {
  return request<StreakInfo>("/api/progress/streak", token, { method: "GET" });
}

export function createReport(token: string | null, displayName?: string) {
  return request<ReportResponse>("/api/reports", token, {
    method: "POST",
    body: JSON.stringify({ displayName }),
  });
}

/** Public, unauthenticated report fetch. */
export function getReport(reportToken: string) {
  return request<ReportResponse>(`/api/reports/${reportToken}`, null, {
    method: "GET",
  });
}


// ---------------------------------------------------------------------------
// Gamification
// ---------------------------------------------------------------------------

export interface BadgeInfo {
  id: string;
  name: string;
  description: string;
  icon: string;
  hidden: boolean;
  unlocked: boolean;
  unlockedAt: string | null;
}

export interface GamificationProfile {
  xp: number;
  level: number;
  levelTitle: string;
  xpIntoLevel: number;
  xpForNextLevel: number;
  currentStreak: number;
  longestStreak: number;
  badges: BadgeInfo[];
  activeDates: string[];
}

export interface GamificationCheckResult {
  xpGained: number;
  totalXp: number;
  level: number;
  levelTitle: string;
  leveledUp: boolean;
  currentStreak: number;
  longestStreak: number;
  newBadges: BadgeInfo[];
}

export function getGamificationProfile(token: string | null) {
  return request<GamificationProfile>("/api/gamification/profile", token, {
    method: "GET",
  });
}

export function checkGamification(token: string | null) {
  return request<GamificationCheckResult>("/api/gamification/check", token, {
    method: "POST",
  });
}
