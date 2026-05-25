"use client";

import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

/* ── Toast types ───────────────────────────────────────────── */
export type ToastVariant = "success" | "error" | "warning" | "info";

interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
}

/* ── Global toast queue (singleton) ───────────────────────── */
let _listeners: ((toasts: ToastItem[]) => void)[] = [];
let _toasts: ToastItem[] = [];

function notify(listeners: typeof _listeners) {
  listeners.forEach((l) => l([..._toasts]));
}

export const toast = {
  success: (message: string) => add(message, "success"),
  error:   (message: string) => add(message, "error"),
  warning: (message: string) => add(message, "warning"),
  info:    (message: string) => add(message, "info"),
};

function add(message: string, variant: ToastVariant) {
  const id = Math.random().toString(36).slice(2);
  _toasts = [..._toasts, { id, message, variant }];
  notify(_listeners);
  setTimeout(() => {
    _toasts = _toasts.filter((t) => t.id !== id);
    notify(_listeners);
  }, 4000);
}

/* ── Icons ─────────────────────────────────────────────────── */
const icons: Record<ToastVariant, string> = {
  success: "✓",
  error:   "✕",
  warning: "⚠",
  info:    "ℹ",
};

const variantStyles: Record<ToastVariant, string> = {
  success: "bg-emerald-600 text-white",
  error:   "bg-red-600 text-white",
  warning: "bg-amber-500 text-white",
  info:    "bg-brand-600 text-white",
};

/* ── ToastContainer — render once in layout ────────────────── */
export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    _listeners.push(setToasts);
    return () => {
      _listeners = _listeners.filter((l) => l !== setToasts);
    };
  }, []);

  return (
    <div
      aria-live="assertive"
      className="pointer-events-none fixed bottom-6 right-6 z-50 flex flex-col gap-2"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            "pointer-events-auto flex items-center gap-3 rounded-xl px-4 py-3 shadow-lg animate-fade-in",
            variantStyles[t.variant],
          )}
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs font-bold">
            {icons[t.variant]}
          </span>
          <p className="text-sm font-medium">{t.message}</p>
        </div>
      ))}
    </div>
  );
}
