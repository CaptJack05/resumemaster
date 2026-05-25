"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState } from "react";

export type ExperienceRow = {
  jobTitle: string;
  company: string;
  location: string;
  employmentType: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  bulletsText: string;
  displayOrder: number;
};

const emptyRow = (): ExperienceRow => ({
  jobTitle: "",
  company: "",
  location: "",
  employmentType: "full-time",
  startDate: "",
  endDate: "",
  isCurrent: false,
  bulletsText: "",
  displayOrder: 0,
});

export function ExperienceForm({ initial }: { initial: ExperienceRow[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initial.length ? initial : [emptyRow()]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function update(i: number, patch: Partial<ExperienceRow>) {
    setRows((prev) => prev.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  }

  function remove(i: number) {
    setRows((prev) => prev.filter((_, j) => j !== i));
  }

  function add() {
    setRows((prev) => [...prev, { ...emptyRow(), displayOrder: prev.length }]);
  }

  async function save() {
    setError(null);
    setSaving(true);
    const items = rows
      .filter((r) => r.jobTitle.trim() && r.company.trim())
      .map((r, idx) => ({
        jobTitle: r.jobTitle.trim(),
        company: r.company.trim(),
        location: r.location.trim() || null,
        employmentType: r.employmentType || null,
        startDate: r.startDate || null,
        endDate: r.isCurrent ? null : r.endDate || null,
        isCurrent: r.isCurrent,
        bullets: r.bulletsText
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean),
        displayOrder: idx,
      }));

    const res = await fetch("/api/profile/experience", {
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
    <div className="mt-6 space-y-8">
      {rows.map((row, i) => (
        <div key={i} className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">Role {i + 1}</h2>
            {rows.length > 1 && (
              <button
                type="button"
                className="text-xs text-red-600 hover:underline"
                onClick={() => remove(i)}
              >
                Remove
              </button>
            )}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Job title</label>
              <input
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-950"
                value={row.jobTitle}
                onChange={(e) => update(i, { jobTitle: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Company</label>
              <input
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-950"
                value={row.company}
                onChange={(e) => update(i, { company: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Location</label>
              <input
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-950"
                value={row.location}
                onChange={(e) => update(i, { location: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Employment type</label>
              <select
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-950"
                value={row.employmentType || "full-time"}
                onChange={(e) => update(i, { employmentType: e.target.value })}
              >
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Start date</label>
              <input
                type="date"
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-950"
                value={row.startDate}
                onChange={(e) => update(i, { startDate: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">End date</label>
              <input
                type="date"
                disabled={row.isCurrent}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm disabled:opacity-50 dark:border-slate-600 dark:bg-slate-950"
                value={row.endDate}
                onChange={(e) => update(i, { endDate: e.target.value })}
              />
            </div>
          </div>
          <label className="mt-3 flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={row.isCurrent}
              onChange={(e) => update(i, { isCurrent: e.target.checked })}
            />
            I currently work here
          </label>
          <div className="mt-3">
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Bullets (one per line)</label>
            <textarea
              rows={5}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-950"
              placeholder="Led migration to…&#10;Improved latency by 20%…"
              value={row.bulletsText}
              onChange={(e) => update(i, { bulletsText: e.target.value })}
            />
          </div>
        </div>
      ))}
      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="outline" onClick={add}>
          Add role
        </Button>
        <Button type="button" onClick={save} disabled={saving}>
          {saving ? "Saving…" : "Save experience"}
        </Button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
