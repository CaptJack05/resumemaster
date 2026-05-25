import { cn } from "@/lib/utils";
import Link from "next/link";

type NavKey = "dashboard" | "profile" | "generate";

export function AppNav({ current }: { current?: NavKey }) {
  const item = (href: string, label: string, key: NavKey) => (
    <Link
      href={href}
      className={cn(
        "text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100",
        current === key && "text-sky-700 dark:text-sky-400",
      )}
    >
      {label}
    </Link>
  );

  return (
    <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-slate-200 pb-4 dark:border-slate-800">
      {item("/dashboard", "Dashboard", "dashboard")}
      {item("/profile", "Master profile", "profile")}
      {item("/generate", "Generate", "generate")}
    </nav>
  );
}
