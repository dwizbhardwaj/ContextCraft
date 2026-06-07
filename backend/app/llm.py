"""Claude (Anthropic) Socratic tutor engine.

The anthropic SDK is imported lazily. When no API key is configured, a
deterministic offline fallback keeps the session flow working in local dev.
"""

from __future__ import annotations

import json
import re
from collections.abc import Awaitable, Callable

from app.config import get_settings
from app.schemas import BLOOM_LEVELS, Evaluation

TokenSink = Callable[[str], Awaitable[None]]

_JSON_MARKER = "```json"
_EVAL_RE = re.compile(r"```json\s*(\{.*?\})\s*```", re.DOTALL)

SYSTEM_PROMPT = """You are a warm, encouraging Socratic tutor for ContextCraft.

Core rules:
- NEVER give the answer directly. Guide the learner to discover it through questions.
- Ask ONE focused question at a time, grounded in the provided DOCUMENT CONTEXT.
- Move through Bloom's Taxonomy as understanding grows:
  Remember -> Understand -> Apply -> Analyze -> Evaluate -> Create.
- When the learner demonstrates solid understanding at the current level, raise the
  difficulty. When they struggle, ask a simpler, scaffolding question.
- Acknowledge correct understanding warmly and specifically before moving on.
- Keep responses concise (2-4 sentences) and end with your next question.

After your visible Socratic reply, append a PRIVATE evaluation of the learner's most
recent answer as a fenced JSON block, exactly in this form:

```json
{"score": 0-100, "bloom_level": 1-6, "concepts_demonstrated": [], "concepts_missed": [], "next_question_difficulty": "easier|same|harder"}
```

The JSON block is for the system only; never reference it in your visible reply."""


def build_system(context: str, knowledge_summary: str, bloom_level: int) -> str:
    level_name = BLOOM_LEVELS.get(bloom_level, "Remember")
    return (
        f"{SYSTEM_PROMPT}\n\n"
        f"CURRENT TARGET LEVEL: {bloom_level} ({level_name}).\n\n"
        f"DOCUMENT CONTEXT:\n{context or '(no context retrieved)'}\n\n"
        f"LEARNER KNOWLEDGE MODEL:\n{knowledge_summary or '(new learner)'}"
    )


def parse_evaluation(text: str) -> Evaluation:
    match = _EVAL_RE.search(text)
    if not match:
        return Evaluation()
    try:
        data = json.loads(match.group(1))
        return Evaluation(**data)
    except Exception:  # noqa: BLE001
        return Evaluation()


def strip_evaluation(text: str) -> str:
    idx = text.find(_JSON_MARKER)
    return (text[:idx] if idx != -1 else text).strip()


async def stream_socratic_turn(
    *,
    history: list[dict],
    context: str,
    knowledge_summary: str,
    bloom_level: int,
    on_token: TokenSink,
) -> tuple[str, Evaluation]:
    """Stream a Socratic reply, forwarding only the visible portion via on_token.

    Returns (visible_text, evaluation).
    """
    settings = get_settings()
    system = build_system(context, knowledge_summary, bloom_level)

    if not settings.anthropic_api_key:
        return await _fallback_turn(history, bloom_level, on_token)

    from anthropic import AsyncAnthropic  # lazy

    client = AsyncAnthropic(api_key=settings.anthropic_api_key)

    full = ""
    sent = 0
    holdback = len(_JSON_MARKER) - 1

    async with client.messages.stream(
        model=settings.claude_model,
        max_tokens=1024,
        system=system,
        messages=history,
    ) as stream:
        async for delta in stream.text_stream:
            full += delta
            idx = full.find(_JSON_MARKER)
            if idx == -1:
                safe = max(0, len(full) - holdback)
                if safe > sent:
                    await on_token(full[sent:safe])
                    sent = safe
            elif idx > sent:
                await on_token(full[sent:idx])
                sent = idx

    # Flush any trailing visible text if no evaluation block appeared.
    if _JSON_MARKER not in full and sent < len(full):
        await on_token(full[sent:])

    return strip_evaluation(full), parse_evaluation(full)


async def generate_first_question(
    *, context: str, bloom_level: int, knowledge_summary: str = ""
) -> str:
    """Produce the opening question for a session (non-streamed)."""
    settings = get_settings()
    if not settings.anthropic_api_key:
        level = BLOOM_LEVELS.get(bloom_level, "Remember")
        return (
            f"Welcome! Let's explore this material together. To start at the "
            f"'{level}' level: in your own words, what is the central idea of "
            f"what you've uploaded, and why does it matter?"
        )

    from anthropic import AsyncAnthropic  # lazy

    client = AsyncAnthropic(api_key=settings.anthropic_api_key)
    system = build_system(context, knowledge_summary, bloom_level)
    msg = await client.messages.create(
        model=settings.claude_model,
        max_tokens=400,
        system=system,
        messages=[
            {
                "role": "user",
                "content": (
                    "Begin the session. Greet the learner briefly and ask your "
                    "first question at the target level. Do not include the JSON "
                    "evaluation block for this opening message."
                ),
            }
        ],
    )
    return "".join(
        block.text for block in msg.content if getattr(block, "type", "") == "text"
    ).strip()


async def generate_concept_map(context: str) -> list[str]:
    """Extract a list of key concepts from the document context."""
    settings = get_settings()
    if not settings.anthropic_api_key:
        return _fallback_concepts(context)

    from anthropic import AsyncAnthropic  # lazy

    client = AsyncAnthropic(api_key=settings.anthropic_api_key)
    msg = await client.messages.create(
        model=settings.claude_model,
        max_tokens=400,
        system=(
            "Extract the 5-10 most important concepts from the provided text. "
            'Respond ONLY with a JSON array of short concept strings, e.g. ["X","Y"].'
        ),
        messages=[{"role": "user", "content": context[:6000]}],
    )
    raw = "".join(
        block.text for block in msg.content if getattr(block, "type", "") == "text"
    )
    try:
        arr = json.loads(re.search(r"\[.*\]", raw, re.DOTALL).group(0))
        return [str(c) for c in arr][:10]
    except Exception:  # noqa: BLE001
        return _fallback_concepts(context)


# ---------------------------------------------------------------------------
# Offline fallbacks
# ---------------------------------------------------------------------------

def _fallback_concepts(context: str) -> list[str]:
    words = re.findall(r"\b[A-Z][a-zA-Z]{3,}\b", context)
    seen: list[str] = []
    for w in words:
        if w not in seen:
            seen.append(w)
        if len(seen) >= 6:
            break
    return seen or ["Key concept"]


async def _fallback_turn(
    history: list[dict], bloom_level: int, on_token: TokenSink
) -> tuple[str, Evaluation]:
    level = BLOOM_LEVELS.get(bloom_level, "Remember")
    reply = (
        f"That's a thoughtful start, thank you for sharing. Building on that at "
        f"the '{level}' level: can you explain *why* that is the case, and give a "
        f"concrete example from the material to support it?"
    )
    for word in reply.split(" "):
        await on_token(word + " ")
    evaluation = Evaluation(
        score=60,
        bloom_level=bloom_level,
        concepts_demonstrated=[],
        concepts_missed=[],
        next_question_difficulty="same",
    )
    return reply, evaluation
