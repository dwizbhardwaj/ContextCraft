"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import { useAuth } from "@/lib/clerkClient";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  checkGamification,
  getGamificationProfile,
  type BadgeInfo,
  type GamificationProfile,
} from "@/lib/api";
import { AchievementOverlay } from "./AchievementOverlay";
import { XpFloatLayer, type XpFloat } from "./XpFloatLayer";

interface GamificationContextValue {
  profile: GamificationProfile | null;
  refresh: () => Promise<void>;
  runCheck: () => Promise<void>;
}

const GamificationContext = createContext<GamificationContextValue | null>(null);

export function useGamification() {
  const ctx = useContext(GamificationContext);
  if (!ctx) {
    return {
      profile: null,
      refresh: async () => {},
      runCheck: async () => {},
    } as GamificationContextValue;
  }
  return ctx;
}

export function GamificationProvider({ children }: { children: React.ReactNode }) {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();
  const [badgeQueue, setBadgeQueue] = useState<BadgeInfo[]>([]);
  const [floats, setFloats] = useState<XpFloat[]>([]);
  const floatId = useRef(0);

  // Profile state managed by React Query (cached, revalidatable).
  const { data: profile } = useQuery({
    queryKey: ["gamification", "profile"],
    queryFn: async () => {
      const token = await getToken();
      return getGamificationProfile(token);
    },
    staleTime: 30_000,
  });

  const refresh = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ["gamification", "profile"] });
  }, [queryClient]);

  const checkMutation = useMutation({
    mutationFn: async () => {
      const token = await getToken();
      return checkGamification(token);
    },
    onSuccess: (result) => {
      if (result.xpGained > 0) {
        const id = ++floatId.current;
        setFloats((f) => [...f, { id, amount: result.xpGained }]);
        setTimeout(() => setFloats((f) => f.filter((x) => x.id !== id)), 2000);
      }
      if (result.newBadges.length) {
        setBadgeQueue((q) => [...q, ...result.newBadges]);
      }
      queryClient.invalidateQueries({ queryKey: ["gamification", "profile"] });
    },
  });

  const runCheck = useCallback(async () => {
    try {
      await checkMutation.mutateAsync();
    } catch {
      /* best effort */
    }
  }, [checkMutation]);

  const dismissBadge = useCallback(() => {
    setBadgeQueue((q) => q.slice(1));
  }, []);

  return (
    <GamificationContext.Provider
      value={{ profile: profile ?? null, refresh, runCheck }}
    >
      {children}
      <XpFloatLayer floats={floats} />
      <AchievementOverlay badge={badgeQueue[0] ?? null} onDismiss={dismissBadge} />
    </GamificationContext.Provider>
  );
}
