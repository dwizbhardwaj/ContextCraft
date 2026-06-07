"use client";

import { useEffect } from "react";
import { useGamification } from "./GamificationProvider";
import { LevelProgress } from "./LevelProgress";
import { BadgeGrid } from "./BadgeGrid";
import { StreakCalendar } from "./StreakCalendar";
import { SkeletonCard } from "@/components/ui/Skeleton";

export function ProfileClient() {
  const { profile, refresh } = useGamification();

  useEffect(() => {
    refresh();
  }, [refresh]);

  if (!profile) {
    return (
      <div className="space-y-6">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <LevelProgress profile={profile} />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <BadgeGrid badges={profile.badges} />
        <StreakCalendar
          activeDates={profile.activeDates}
          currentStreak={profile.currentStreak}
          longestStreak={profile.longestStreak}
        />
      </div>
    </div>
  );
}
