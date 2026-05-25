"use client";

import { Button } from "@/components/ui/button";
import { skillCategorySchema } from "@/lib/validations/profile";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { z } from "zod";

type Cat = z.infer<typeof skillCategorySchema>;

export type SkillRow = { name: string; category: Cat };

const CATS: { value: Cat; label: string }[] = [
  { value: "languages", label: "Languages" },
  { value: "frameworks", label: "Frameworks" },
  { value: "tools", label: "Tools" },
  { value: "databases", label: "Databases" },
  { value: "cloud", label: "Cloud / DevOps" },
  { value: "other", label: "Other" },
];

export function SkillsForm({ initial }: { initial: SkillRow[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initial.length ? initial : [{ name: "", category: "languages" as Cat }]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function update(i: number, patch: Partial<SkillRow>) {
    setRows((prev) => prev.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  }

  function remove(i: number) {
    setRows((prev) => prev.filter((_, j) => j !== i));
  }

  function add() {
    setRows((prev) => [...prev, { name: "", category: "languages" }]);
  }

  async function save() {
    setError(null);
    setSaving(true);
    const items = rows
      .filter((r) => r.name.trim())
      .map((r) => ({ name: r.name.trim(), category: r.category }));

    const res = await fetch("/api/profile/skills", {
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
    <div className="mt-6 space-y-4">
      {rows.map((row, i) => (
        <div key={i} className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Skill</label>
            <input
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-950"
              value={row.name}
              onChange={(e) => update(i, { name: e.target.value })}
              placeholder="e.g. TypeScript"
            />
          </div>
          <div className="sm:w-48">
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Category</label>
            <select
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-950"
              value={row.category}
              onChange={(e) => update(i, { category: e.target.value as Cat })}
            >
              {CATS.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          {rows.length > 1 && (
            <button type="button" className="text-xs text-red-600 hover:underline sm:mb-2" onClick={() => remove(i)}>
              Remove
            </button>
          )}
        </div>
      ))}
      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="outline" onClick={add}>
          Add skill
        </Button>
        <Button type="button" onClick={save} disabled={saving}>
          {saving ? "Saving…" : "Save skills"}
        </Button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
