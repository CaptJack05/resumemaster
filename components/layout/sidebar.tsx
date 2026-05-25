"use client";

import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect width="7" height="9" x="3" y="3" rx="1" />
        <rect width="7" height="5" x="14" y="3" rx="1" />
        <rect width="7" height="9" x="14" y="12" rx="1" />
        <rect width="7" height="5" x="3" y="16" rx="1" />
      </svg>
    ),
  },
  {
    href: "/profile",
    label: "Master Profile",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
      </svg>
    ),
  },
  {
    href: "/generate",
    label: "Generate Resume",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
      </svg>
    ),
    highlight: true,
  },
];

interface SidebarProps {
  userName?: string | null;
  userEmail?: string | null;
  plan?: string;
}

export function Sidebar({ userName, userEmail, plan = "free" }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="flex h-full flex-col">
      {/* Logo */}
      <div className="mb-8 flex items-center gap-2.5 px-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-600 to-violet-600 shadow-sm">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
            <polyline points="10 9 9 9 8 9" />
          </svg>
        </div>
        <span className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
          Resume Master
          <span className="gradient-text">·AI</span>
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "nav-link",
                isActive && "active",
                item.highlight &&
                  !isActive &&
                  "bg-gradient-to-r from-brand-600/10 to-violet-600/10 text-brand-600 dark:text-brand-400",
              )}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.highlight && !isActive && (
                <span className="ml-auto flex h-2 w-2 rounded-full bg-brand-500 animate-pulse" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* User info + plan */}
      <div className="mt-4 rounded-xl border p-3" style={{ borderColor: "var(--border)" }}>
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-violet-500 text-xs font-bold text-white">
            {userName ? userName.charAt(0).toUpperCase() : "U"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-[var(--text-primary)]">
              {userName ?? "User"}
            </p>
            <p className="truncate text-[10px] text-[var(--text-muted)]">
              {userEmail ?? ""}
            </p>
          </div>
          <span
            className={cn(
              "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
              plan === "pro"
                ? "bg-gradient-to-r from-brand-600 to-violet-600 text-white"
                : "bg-[var(--surface-3)] text-[var(--text-muted)]",
            )}
          >
            {plan}
          </span>
        </div>
      </div>
    </aside>
  );
}
