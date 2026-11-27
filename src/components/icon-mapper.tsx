import React from "react";
import {
  BarChart3,
  Briefcase,
  Compass,
  Feather,
  Flag,
  Layers,
  Lightbulb,
  MessageSquare,
  Puzzle,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Zap,
  type LucideIcon,
} from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  Compass,
  Puzzle,
  TrendingUp,
  Layers,
  BarChart3,
  Zap,
  MessageSquare,
  Sparkles,
  Briefcase,
  Lightbulb,
  Target,
  Trophy,
  Flag,
  Feather,
};

export function DynamicIcon({
  name,
  className = "h-5 w-5",
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name] || Layers;
  return <Icon className={className} />;
}

export function InterestVisual({ iconKey }: { iconKey: string }) {
  const key = iconKey.toLowerCase();

  if (key === "cricket") {
    return (
      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--accent)]">
        <svg
          viewBox="0 0 24 24"
          className="h-6 w-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 19l5.5-5.5" />
          <path d="M9.5 14.5L17 7a2.1 2.1 0 0 0-3-3L6.5 11.5l3 3Z" />
          <circle cx="17.5" cy="16.5" r="2.5" />
          <path d="M15.8 14.8l3.4 3.4" />
        </svg>
      </div>
    );
  }

  if (key === "formula1" || key === "f1" || key === "motorsport") {
    return (
      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--accent)]">
        <svg
          viewBox="0 0 24 24"
          className="h-6 w-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 14h14l4-3-3-2h-5l-2 2H6l-3 3Z" />
          <circle cx="7" cy="16" r="2" />
          <circle cx="16.5" cy="16" r="2" />
          <path d="M10 8h5" />
          <path d="M4 11h2" />
        </svg>
      </div>
    );
  }

  if (key === "writing") {
    return (
      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--accent)]">
        <Feather className="h-5 w-5" />
      </div>
    );
  }

  return (
    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--accent)]">
      <Sparkles className="h-5 w-5" />
    </div>
  );
}
