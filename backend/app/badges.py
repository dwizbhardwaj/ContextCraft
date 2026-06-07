"""Achievement badge definitions and unlock conditions.

A `Stats` dict is computed per user from their activity, and each badge's
`condition` is evaluated against it.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Callable


@dataclass(frozen=True)
class Badge:
    id: str
    name: str
    description: str
    icon: str  # lucide-react icon name (frontend)
    hidden: bool
    condition: Callable[[dict], bool]


# Aggregated stats keys (see gamification.compute_stats):
#   total_sessions, total_questions, concepts_mastered, concepts_90,
#   longest_streak, documents, distinct_docs_studied, max_bloom,
#   has_speed_90_under10, has_perfect, has_night_owl, has_early_bird

BADGES: list[Badge] = [
    # ---- Visible (10) ----
    Badge("first_step", "First Step", "Complete your first session.", "Footprints", False,
          lambda s: s["total_sessions"] >= 1),
    Badge("deep_diver", "Deep Diver", "Reach Bloom Level 5 (Evaluate).", "Waves", False,
          lambda s: s["max_bloom"] >= 5),
    Badge("creator", "Creator", "Reach Bloom Level 6 (Create).", "Lightbulb", False,
          lambda s: s["max_bloom"] >= 6),
    Badge("seven_day_warrior", "7-Day Warrior", "Maintain a 7-day streak.", "Swords", False,
          lambda s: s["longest_streak"] >= 7),
    Badge("thirty_day_legend", "30-Day Legend", "Maintain a 30-day streak.", "Crown", False,
          lambda s: s["longest_streak"] >= 30),
    Badge("document_hoarder", "Document Hoarder", "Upload 10 documents.", "Library", False,
          lambda s: s["documents"] >= 10),
    Badge("speed_learner", "Speed Learner", "Score 90+ in under 10 minutes.", "Zap", False,
          lambda s: s["has_speed_90_under10"]),
    Badge("perfectionist", "Perfectionist", "Score 100 on a session.", "Star", False,
          lambda s: s["has_perfect"]),
    Badge("concept_master", "Concept Master", "Reach 90+ on 10 different concepts.", "Brain", False,
          lambda s: s["concepts_90"] >= 10),
    Badge("night_owl", "Night Owl", "Complete a session after midnight.", "Moon", False,
          lambda s: s["has_night_owl"]),
    # ---- Hidden (5) ----
    Badge("early_bird", "Early Bird", "Complete a session before 7am.", "Sunrise", True,
          lambda s: s["has_early_bird"]),
    Badge("polymath", "Polymath", "Study across 5 different documents.", "Shapes", True,
          lambda s: s["distinct_docs_studied"] >= 5),
    Badge("marathon_mind", "Marathon Mind", "Answer 100 questions in total.", "Infinity", True,
          lambda s: s["total_questions"] >= 100),
    Badge("centurion", "Centurion", "Complete 50 sessions.", "Medal", True,
          lambda s: s["total_sessions"] >= 50),
    Badge("unstoppable", "Unstoppable", "Reach a 100-day streak.", "Flame", True,
          lambda s: s["longest_streak"] >= 100),
]

BADGES_BY_ID = {b.id: b for b in BADGES}


def evaluate(stats: dict) -> set[str]:
    """Return the set of badge ids whose conditions are currently satisfied."""
    return {b.id for b in BADGES if b.condition(stats)}
