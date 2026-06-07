"""Unit tests that don't require a database or external services."""

from app import analytics, badges, gamification, llm
from app.main import app
from app.schemas import Evaluation


def test_app_has_core_routes():
    paths = {getattr(r, "path", "") for r in app.routes}
    assert "/health" in paths
    assert "/api/sessions/start" in paths
    assert "/api/gamification/check" in paths
    assert "/ws/sessions/{session_id}" in paths


def test_level_progression_is_monotonic():
    last = -1
    for xp in [0, 100, 500, 2000, 10000, 50000]:
        level = gamification.level_from_xp(xp)
        assert level >= last or xp == 0
        assert 1 <= level <= gamification.MAX_LEVEL
        last = level
    assert gamification.level_title(1) == "Novice"
    assert gamification.level_title(20) == "Oracle"


def test_streak_helpers():
    from datetime import date, timedelta

    today = date.today()
    consecutive = [today, today - timedelta(days=1), today - timedelta(days=2)]
    assert analytics.compute_streak(consecutive) == 3
    assert analytics.compute_longest_streak(consecutive) == 3
    assert analytics.compute_streak([]) == 0

    gapped = [today, today - timedelta(days=3), today - timedelta(days=4)]
    assert analytics.compute_longest_streak(gapped) == 2


def test_badge_evaluation():
    stats = {
        "total_sessions": 1,
        "total_questions": 4,
        "concepts_mastered": 0,
        "concepts_90": 0,
        "documents": 0,
        "distinct_docs_studied": 1,
        "max_bloom": 6,
        "longest_streak": 0,
        "has_perfect": False,
        "has_speed_90_under10": False,
        "has_night_owl": False,
        "has_early_bird": False,
    }
    unlocked = badges.evaluate(stats)
    assert "first_step" in unlocked
    assert "creator" in unlocked  # max_bloom >= 6
    assert "thirty_day_legend" not in unlocked


def test_evaluation_block_parsing():
    text = (
        "Nice reasoning! What happens if we change one variable?\n\n"
        '```json\n{"score": 80, "bloom_level": 4, "concepts_demonstrated": ["X"], '
        '"concepts_missed": [], "next_question_difficulty": "harder"}\n```'
    )
    assert "```json" not in llm.strip_evaluation(text)
    ev = llm.parse_evaluation(text)
    assert isinstance(ev, Evaluation)
    assert ev.score == 80 and ev.bloom_level == 4
