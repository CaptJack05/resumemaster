"use client";

import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import * as React from "react";

/* ── ATS Progress Ring ─────────────────────────────────────── */
interface AtsRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export function AtsRing({ score, size = 80, strokeWidth = 7, className }: AtsRingProps) {
  const [animated, setAnimated] = useState(0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const color =
    score >= 75 ? "#10b981" : score >= 50 ? "#f59e0b" : "#ef4444";
  const offset = circumference - (animated / 100) * circumference;

  useEffect(() => {
    const t = setTimeout(() => setAnimated(score), 100);
    return () => clearTimeout(t);
  }, [score]);

  return (
    <div className={cn("relative inline-flex items-center justify-center", className)}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--surface-3)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1s ease" }}
        />
      </svg>
      <span
        className="absolute text-lg font-bold tabular-nums"
        style={{ color }}
      >
        {score}
      </span>
    </div>
  );
}

/* ── Quota Bar ─────────────────────────────────────────────── */
interface QuotaBarProps {
  used: number;
  max: number;
  label?: string;
  className?: string;
}

export function QuotaBar({ used, max, label, className }: QuotaBarProps) {
  const pct = Math.min((used / max) * 100, 100);
  const color =
    pct >= 90 ? "bg-red-500" : pct >= 70 ? "bg-amber-500" : "bg-brand-500";

  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>{label}</span>
          <span className="tabular-nums font-medium text-[var(--text-secondary)]">
            {used} / {max}
          </span>
        </div>
      )}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-3)]">
        <div
          className={cn("h-full rounded-full transition-all duration-700", color)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

/* ── Generic Progress Bar ──────────────────────────────────── */
interface ProgressProps {
  value: number;
  max?: number;
  label?: string;
  showPercent?: boolean;
  colorClass?: string;
  className?: string;
}

export function Progress({
  value,
  max = 100,
  label,
  showPercent = false,
  colorClass = "bg-brand-500",
  className,
}: ProgressProps) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div className={cn("space-y-1", className)}>
      {(label || showPercent) && (
        <div className="flex justify-between text-xs text-[var(--text-muted)]">
          {label && <span>{label}</span>}
          {showPercent && (
            <span className="font-medium text-[var(--text-secondary)]">
              {Math.round(pct)}%
            </span>
          )}
        </div>
      )}
      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-3)]">
        <div
          className={cn("h-full rounded-full transition-all duration-500", colorClass)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
