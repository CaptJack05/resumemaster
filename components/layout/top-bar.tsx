"use client";

import { cn } from "@/lib/utils";
import { signOut } from "next-auth/react";
import Link from "next/link";

interface TopBarProps {
  userName?: string | null;
  title?: string;
  className?: string;
}

export function TopBar({ userName, title, className }: TopBarProps) {
  return (
    <header
      className={cn(
        "glass sticky top-0 z-20 flex h-14 items-center justify-between border-b px-4 md:px-6",
        className,
      )}
      style={{ borderColor: "var(--border)" }}
    >
      {/* Left: page title */}
      <p className="text-sm font-medium text-[var(--text-secondary)]">
        {title ?? ""}
      </p>

      {/* Right: actions */}
      <div className="flex items-center gap-3">
        {/* Quick generate shortcut */}
        <Link
          href="/generate"
          className="hidden items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-brand-700 sm:flex"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Generate
        </Link>

        {/* Avatar + sign out */}
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-xs text-[var(--text-secondary)] transition hover:bg-[var(--surface-2)] hover:text-[var(--text-primary)]"
          title="Sign out"
        >
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-violet-500 text-[10px] font-bold text-white">
            {userName ? userName.charAt(0).toUpperCase() : "U"}
          </div>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </button>
      </div>
    </header>
  );
}
