"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/clerkClient";
import {
  endSession as apiEndSession,
  getSessionMessages,
  sessionWsUrl,
  type EvaluationData,
} from "@/lib/api";
import type { ToastKind } from "./Toast";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  evaluation?: EvaluationData | null;
  bloomLevel?: number | null;
}

export interface ConceptScore {
  concept: string;
  score: number;
}

interface PushToast {
  (t: { kind: ToastKind; title: string; description?: string }): void;
}

const BLOOM_NAMES = [
  "Remember",
  "Understand",
  "Apply",
  "Analyze",
  "Evaluate",
  "Create",
];
const CORRECT_THRESHOLD = 70;

function storageKey(id: string) {
  return `cc_session_${id}`;
}

export function useSession(sessionId: string, pushToast: PushToast) {
  const { getToken } = useAuth();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [streaming, setStreaming] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [bloomLevel, setBloomLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [concepts, setConcepts] = useState<ConceptScore[]>([]);
  const [reviewConcepts, setReviewConcepts] = useState<string[]>([]);
  const [streak, setStreak] = useState(0);
  const [relatedChunks, setRelatedChunks] = useState<string[]>([]);
  const [connected, setConnected] = useState(false);
  const [ended, setEnded] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const streamRef = useRef("");
  const pendingEval = useRef<EvaluationData | null>(null);
  const scoreHistory = useRef<number[]>([]);
  const conceptMap = useRef<Map<string, number>>(new Map());
  const reachedRef = useRef(1);
  const firstCorrect = useRef(false);
  const answerCount = useRef(0);

  // ---- persistence -------------------------------------------------------
  const persist = useCallback(
    (msgs: ChatMessage[]) => {
      try {
        sessionStorage.setItem(
          storageKey(sessionId),
          JSON.stringify({
            messages: msgs,
            concepts: Array.from(conceptMap.current.entries()),
            scoreHistory: scoreHistory.current,
            bloomLevel: reachedRef.current,
          }),
        );
      } catch {
        /* quota / unavailable — non-fatal */
      }
    },
    [sessionId],
  );

  const clamp = (n: number) => Math.max(0, Math.min(100, n));

  const recomputeConcepts = useCallback(() => {
    const arr: ConceptScore[] = Array.from(conceptMap.current.entries())
      .map(([concept, s]) => ({ concept, score: s }))
      .sort((a, b) => b.score - a.score);
    setConcepts(arr);
    setReviewConcepts(arr.filter((c) => c.score < 40).map((c) => c.concept));
  }, []);

  // ---- apply an evaluation to local stats --------------------------------
  const applyEvaluation = useCallback(
    (ev: EvaluationData) => {
      const level = Math.max(1, Math.min(6, ev.bloom_level || 1));
      for (const c of ev.concepts_demonstrated ?? []) {
        if (!c) continue;
        conceptMap.current.set(c, clamp((conceptMap.current.get(c) ?? 0) + level * 5));
      }
      for (const c of ev.concepts_missed ?? []) {
        if (!c) continue;
        conceptMap.current.set(c, clamp((conceptMap.current.get(c) ?? 0) - level * 2));
      }
      recomputeConcepts();

      scoreHistory.current.push(ev.score ?? 0);
      const avg =
        scoreHistory.current.reduce((a, b) => a + b, 0) /
        scoreHistory.current.length;
      setScore(Math.round(avg));

      // streak of consecutive "correct" answers
      setStreak((prev) => {
        const next = (ev.score ?? 0) >= CORRECT_THRESHOLD ? prev + 1 : 0;
        if (next === 3) {
          pushToast({
            kind: "streak",
            title: "On fire! 🔥",
            description: "3 strong answers in a row.",
          });
        }
        return next;
      });

      if (!firstCorrect.current && (ev.score ?? 0) >= CORRECT_THRESHOLD) {
        firstCorrect.current = true;
        pushToast({
          kind: "achievement",
          title: "First concept grasped!",
          description: "Great start — keep going.",
        });
      }
    },
    [pushToast, recomputeConcepts],
  );

  // ---- websocket ---------------------------------------------------------
  useEffect(() => {
    let cancelled = false;

    // Seed from sessionStorage (refresh recovery) or the API.
    (async () => {
      const cached = sessionStorage.getItem(storageKey(sessionId));
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          conceptMap.current = new Map(parsed.concepts ?? []);
          scoreHistory.current = parsed.scoreHistory ?? [];
          reachedRef.current = parsed.bloomLevel ?? 1;
          setMessages(parsed.messages ?? []);
          setBloomLevel(parsed.bloomLevel ?? 1);
          recomputeConcepts();
          if (scoreHistory.current.length) {
            setScore(
              Math.round(
                scoreHistory.current.reduce((a, b) => a + b, 0) /
                  scoreHistory.current.length,
              ),
            );
          }
        } catch {
          /* fall through to API */
        }
      } else {
        try {
          const token = await getToken();
          const history = await getSessionMessages(sessionId, token);
          if (!cancelled) {
            setMessages(
              history.map((m) => ({
                id: m.id,
                role: m.role,
                content: m.content,
                evaluation: m.evaluation,
                bloomLevel: m.bloomLevel,
              })),
            );
            const last = [...history].reverse().find((m) => m.bloomLevel);
            if (last?.bloomLevel) {
              setBloomLevel(last.bloomLevel);
              reachedRef.current = last.bloomLevel;
            }
          }
        } catch {
          /* offline / not found — leave empty */
        }
      }
    })();

    (async () => {
      const token = await getToken();
      if (cancelled) return;
      const ws = new WebSocket(sessionWsUrl(sessionId, token));
      wsRef.current = ws;

      ws.onopen = () => !cancelled && setConnected(true);
      ws.onclose = () => !cancelled && setConnected(false);
      ws.onerror = () => !cancelled && setConnected(false);

      ws.onmessage = (evt) => {
        let data: any;
        try {
          data = JSON.parse(evt.data);
        } catch {
          return;
        }
        switch (data.type) {
          case "context":
            setRelatedChunks(data.chunks ?? []);
            break;
          case "start":
            setIsAiTyping(false);
            setIsStreaming(true);
            streamRef.current = "";
            setStreaming("");
            break;
          case "token":
            streamRef.current += data.content ?? "";
            setStreaming(streamRef.current);
            break;
          case "evaluation":
            pendingEval.current = data.data as EvaluationData;
            applyEvaluation(data.data as EvaluationData);
            break;
          case "done": {
            const nextLevel: number = data.bloomLevel ?? reachedRef.current;
            const finalized: ChatMessage = {
              id: `a_${Date.now()}`,
              role: "assistant",
              content: streamRef.current,
              evaluation: pendingEval.current,
              bloomLevel: pendingEval.current?.bloom_level ?? nextLevel,
            };
            setMessages((prev) => {
              const next = [...prev, finalized];
              persist(next);
              return next;
            });
            // bloom level up toast
            if (nextLevel > reachedRef.current) {
              reachedRef.current = nextLevel;
              pushToast({
                kind: "levelup",
                title: `Level up: ${BLOOM_NAMES[nextLevel - 1]}`,
                description: "You're ready for a deeper challenge.",
              });
            }
            setBloomLevel(nextLevel);

            answerCount.current += 1;
            if (answerCount.current > 0 && answerCount.current % 5 === 0) {
              pushToast({
                kind: "milestone",
                title: `${answerCount.current} questions deep!`,
                description: "Momentum is building.",
              });
            }

            pendingEval.current = null;
            streamRef.current = "";
            setStreaming("");
            setIsStreaming(false);
            break;
          }
          case "error":
            setIsAiTyping(false);
            setIsStreaming(false);
            break;
        }
      };
    })();

    return () => {
      cancelled = true;
      wsRef.current?.close();
      wsRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  // ---- actions -----------------------------------------------------------
  const send = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isStreaming || isAiTyping) return;
      const userMsg: ChatMessage = {
        id: `u_${Date.now()}`,
        role: "user",
        content: trimmed,
      };
      setMessages((prev) => {
        const next = [...prev, userMsg];
        persist(next);
        return next;
      });
      setIsAiTyping(true);
      wsRef.current?.send(JSON.stringify({ type: "answer", content: trimmed }));
    },
    [isStreaming, isAiTyping, persist],
  );

  const finish = useCallback(async () => {
    try {
      const token = await getToken();
      await apiEndSession(sessionId, token);
    } catch {
      /* best effort */
    }
    setEnded(true);
    try {
      sessionStorage.removeItem(storageKey(sessionId));
    } catch {
      /* ignore */
    }
  }, [getToken, sessionId]);

  return {
    messages,
    streaming,
    isStreaming,
    isAiTyping,
    bloomLevel,
    score,
    concepts,
    reviewConcepts,
    streak,
    relatedChunks,
    connected,
    ended,
    send,
    finish,
  };
}
