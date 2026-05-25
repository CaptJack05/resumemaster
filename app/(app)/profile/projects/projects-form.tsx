"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState } from "react";

export type ProjectRow = {
  name: string;
  description: string;
  techStack: string;
  githubUrl: string;
  liveUrl: string;
  impact: string;
};

const empty = (): ProjectRow => ({
  name: "",
  description: "",
  techStack: "",
  githubUrl: "",
  liveUrl: "",
  impact: "",
});

export function ProjectsForm({ initial }: { initial: ProjectRow[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initial.length ? initial : [empty()]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function update(i: number, patch: Partial<ProjectRow>) {
    setRows((prev) => prev.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  }

  function remove(i: number) {
    setRows((prev) => prev.filter((_, j) => j !== i));
  }

  function add() {
    setRows((prev) => [...prev, empty()]);
  }

  async function save() {
    setError(null);
    setSaving(true);
    const items = rows
      .filter((r) => r.name.trim())
      .map((r, idx) => ({
        name: r.name.trim(),
        description: r.description.trim() || null,
        techStack: r.techStack
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        githubUrl: r.githubUrl.trim() || null,
        liveUrl: r.liveUrl.trim() || null,
        impact: r.impact.trim() || null,
        displayOrder: idx,
      }));

    const res = await fetch("/api/profile/projects", {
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
    <div className="mt-6 space-y-6">
      {rows.map((row, i) => (
        <div key={i} className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-sm font-semibold">Project {i + 1}</h2>
            {rows.length > 1 && (
              <button type="button" className="text-xs text-red-600 hover:underline" onClick={() => remove(i)}>
                Remove
              </button>
            )}
          </div>
          <div className="mt-3 grid gap-3">
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Name</label>
              <input
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-950"
                value={row.name}
                onChange={(e) => update(i, { name: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Description</label>
              <textarea
                rows={3}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-950"
                value={row.description}
                onChange={(e) => update(i, { description: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Tech stack (comma-separated)</label>
              <input
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-950"
                placeholder="React, Node, PostgreSQL"
                value={row.techStack}
                onChange={(e) => update(i, { techStack: e.target.value })}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">GitHub URL</label>
                <input
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-950"
                  value={row.githubUrl}
                  onChange={(e) => update(i, { githubUrl: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Live URL</label>
                <input
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-950"
                  value={row.liveUrl}
                  onChange={(e) => update(i, { liveUrl: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Impact / result</label>
              <textarea
                rows={2}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-950"
                value={row.impact}
                onChange={(e) => update(i, { impact: e.target.value })}
              />
            </div>
          </div>
        </div>
      ))}
      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="outline" onClick={add}>
          Add project
        </Button>
        <Button type="button" onClick={save} disabled={saving}>
          {saving ? "Saving…" : "Save projects"}
        </Button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
