"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function AchievementsForm({ initial }: { initial: string[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initial.length ? initial : [""]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function update(i: number, value: string) {
    setRows((prev) => prev.map((r, j) => (j === i ? value : r)));
  }

  function remove(i: number) {
    setRows((prev) => prev.filter((_, j) => j !== i));
  }

  function add() {
    setRows((prev) => [...prev, ""]);
  }

  async function save() {
    setError(null);
    setSaving(true);
    const items = rows
      .map((d, idx) => ({ description: d.trim(), displayOrder: idx }))
      .filter((x) => x.description.length > 0);

    const res = await fetch("/api/profile/achievements", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ items }),
    });
    const json = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) {
      setError(typeof json.error === "string" ? json.error : "Could not save.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="mt-6 space-y-3">
      {rows.map((text, i) => (
        <div key={i} className="flex gap-2">
          <textarea
            rows={2}
            className="min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-950"
            placeholder="e.g. Dean’s List, hackathon winner…"
            value={text}
            onChange={(e) => update(i, e.target.value)}
          />
          {rows.length > 1 && (
            <button type="button" className="self-start text-xs text-red-600 hover:underline" onClick={() => remove(i)}>
              Remove
            </button>
          )}
        </div>
      ))}
      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="outline" onClick={add}>
          Add achievement
        </Button>
        <Button type="button" onClick={save} disabled={saving}>
          {saving ? "Saving…" : "Save achievements"}
        </Button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
