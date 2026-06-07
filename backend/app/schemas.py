"""Pydantic request/response schemas.

The frontend speaks camelCase, so schemas use a camelCase alias generator
while still allowing population by the snake_case field names internally.
"""

from datetime import datetime
from enum import Enum

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel


class LearningStyle(str, Enum):
    quick_quizzes = "quick_quizzes"
    deep_dives = "deep_dives"
    step_by_step = "step_by_step"
    mixed = "mixed"


class CamelModel(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        from_attributes=True,
    )


class UserSetupRequest(CamelModel):
    learning_goal: str = Field(default="", max_length=2000)
    topics: list[str] = Field(default_factory=list, max_length=20)
    learning_style: LearningStyle
    daily_goal_minutes: int = Field(ge=5, le=240)


class UserProfileResponse(CamelModel):
    id: str
    clerk_user_id: str
    email: str | None = None
    learning_goal: str
    topics: list[str]
    learning_style: str | None = None
    daily_goal_minutes: int
    created_at: datetime


class DocumentResponse(CamelModel):
    id: str
    user_id: str
    title: str
    file_type: str
    source_url: str | None = None
    s3_url: str | None = None
    status: str
    step: str | None = None
    error: str | None = None
    page_count: int | None = None
    chunk_count: int
    created_at: datetime


class UrlUploadRequest(CamelModel):
    url: str = Field(min_length=1, max_length=2048)
    title: str | None = Field(default=None, max_length=512)


class DocumentStatusEvent(CamelModel):
    """Payload pushed over the status WebSocket."""

    document_id: str
    status: str
    step: str | None = None
    progress: int = 0
    chunk_count: int = 0
    error: str | None = None


# ---------------------------------------------------------------------------
# Sessions
# ---------------------------------------------------------------------------

BLOOM_LEVELS = {
    1: "Remember",
    2: "Understand",
    3: "Apply",
    4: "Analyze",
    5: "Evaluate",
    6: "Create",
}


class SessionStartRequest(CamelModel):
    document_id: str


class SessionStartResponse(CamelModel):
    session_id: str
    document_id: str
    first_question: str
    bloom_level: int
    concept_map: list[str]


class SessionMessageResponse(CamelModel):
    id: str
    role: str
    content: str
    evaluation: dict | None = None
    bloom_level: int | None = None
    timestamp: datetime


class SessionSummaryResponse(CamelModel):
    id: str
    document_id: str
    total_questions: int
    avg_score: float
    bloom_level_reached: int
    started_at: datetime
    ended_at: datetime | None = None


class Evaluation(BaseModel):
    """The private evaluation Claude returns after each answer."""

    score: int = 0
    bloom_level: int = 1
    concepts_demonstrated: list[str] = Field(default_factory=list)
    concepts_missed: list[str] = Field(default_factory=list)
    next_question_difficulty: str = "same"  # easier | same | harder


# ---------------------------------------------------------------------------
# Dashboard
# ---------------------------------------------------------------------------

class DashboardStats(CamelModel):
    total_sessions: int
    concepts_mastered: int
    current_streak: int
    average_score: float


class GraphNode(CamelModel):
    id: str
    label: str
    score: float
    bloom_level: int


class GraphEdge(CamelModel):
    source: str
    target: str
    weight: int


class KnowledgeGraph(CamelModel):
    nodes: list[GraphNode]
    edges: list[GraphEdge]


class WeakConcept(CamelModel):
    concept: str
    score: float
    document_id: str | None = None
    document_title: str | None = None


class SessionListItem(CamelModel):
    id: str
    document_id: str
    document_title: str
    avg_score: float
    bloom_level_reached: int
    total_questions: int
    concepts: list[str] = Field(default_factory=list)
    started_at: datetime
    ended_at: datetime | None = None


# ---------------------------------------------------------------------------
# Progress & Reports
# ---------------------------------------------------------------------------

class ScorePoint(CamelModel):
    label: str
    date: str
    score: float


class BloomRadarPoint(CamelModel):
    level: str
    value: int


class DocumentProgress(CamelModel):
    document_title: str
    sessions: int
    avg_score: float


class HeatmapDay(CamelModel):
    date: str
    minutes: int
    sessions: int


class StreakInfo(CamelModel):
    current_streak: int
    longest_streak: int


class ReportCreateRequest(CamelModel):
    display_name: str | None = None


class ReportPayload(CamelModel):
    display_name: str
    top_concept: str | None = None
    top_concept_score: float = 0.0
    current_streak: int = 0
    avg_score: float = 0.0
    concepts_mastered: int = 0
    total_sessions: int = 0
    date_range: str = ""


class ReportResponse(CamelModel):
    token: str
    payload: ReportPayload
    created_at: datetime
    expires_at: datetime | None = None
    expired: bool = False


# ---------------------------------------------------------------------------
# Gamification
# ---------------------------------------------------------------------------

class BadgeInfo(CamelModel):
    id: str
    name: str
    description: str
    icon: str
    hidden: bool
    unlocked: bool = False
    unlocked_at: datetime | None = None


class GamificationProfile(CamelModel):
    xp: int
    level: int
    level_title: str
    xp_into_level: int
    xp_for_next_level: int
    current_streak: int
    longest_streak: int
    badges: list[BadgeInfo]
    active_dates: list[str]


class GamificationCheckResult(CamelModel):
    xp_gained: int
    total_xp: int
    level: int
    level_title: str
    leveled_up: bool
    current_streak: int
    longest_streak: int
    new_badges: list[BadgeInfo]
