import {
  Footprints,
  Waves,
  Lightbulb,
  Swords,
  Crown,
  Library,
  Zap,
  Star,
  Brain,
  Moon,
  Sunrise,
  Shapes,
  Infinity as InfinityIcon,
  Medal,
  Flame,
  Award,
  type LucideIcon,
} from "lucide-react";

/** Maps backend badge icon names to lucide components. */
export const BADGE_ICONS: Record<string, LucideIcon> = {
  Footprints,
  Waves,
  Lightbulb,
  Swords,
  Crown,
  Library,
  Zap,
  Star,
  Brain,
  Moon,
  Sunrise,
  Shapes,
  Infinity: InfinityIcon,
  Medal,
  Flame,
};

export function badgeIcon(name: string): LucideIcon {
  return BADGE_ICONS[name] ?? Award;
}
