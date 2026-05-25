"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState } from "react";

export type EduRow = {
  degree: string;
  major: string;
  institution: string;
  graduationYear: string;
  gpa: string;
  coursesText: string;
};

const empty = (): EduRow => ({
  degree: "",
  major: "",
  institution: "",
  graduationYear: "",
  gpa: "",
  coursesText: "",
});

export function EducationForm({ initial }: { initial: EduRow[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initial.length ? initial : [empty()]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function update(i: number, patch: Partial<EduRow>) {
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
      .filter((r) => r.degree.trim() && r.institution.trim())
      .map((r) => {
        const y = r.graduationYear.trim();
        const g = r.gpa.trim();
        let graduationYear: number | null = null;
        if (y) {
          const n = parseInt(y, 10);
          graduationYear = Number.isNaN(n) ? null : n;
        }
        let gpa: number | null = null;
        if (g) {
          const n = parseFloat(g);
          gpa = Number.isNaN(n) ? null : n;
        }
        return {
          degree: r.degree.trim(),
          major: r.major.trim() || null,
          institution: r.institution.trim(),
          graduationYear,
          gpa,
          relevantCourses: r.coursesText
            .split(/\r?\n/)
            .map((s) => s.trim())
            .filter(Boolean),
        };
      });

    const res = await fetch("/api/profile/education", {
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
            <h2 className="text-sm font-semibold">Education {i + 1}</h2>
            {rows.length > 1 && (
              <button type="button" className="text-xs text-red-600 hover:underline" onClick={() => remove(i)}>
                Remove
              </button>
            )}
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Institution</label>
              <input
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-950"
                value={row.institution}
                onChange={(e) => update(i, { institution: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Degree</label>
              <input
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-950"
                value={row.degree}
                onChange={(e) => update(i, { degree: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Major / field</label>
              <input
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-950"
                value={row.major}
                onChange={(e) => update(i, { major: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Graduation year</label>
              <input
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-950"
                inputMode="numeric"
                value={row.graduationYear}
                onChange={(e) => update(i, { graduationYear: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">GPA (optional)</label>
              <input
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-950"
                value={row.gpa}
                onChange={(e) => update(i, { gpa: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Relevant courses (one per line)</label>
              <textarea
                rows={3}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-950"
                value={row.coursesText}
                onChange={(e) => update(i, { coursesText: e.target.value })}
              />
            </div>
          </div>
        </div>
      ))}
      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="outline" onClick={add}>
          Add education
        </Button>
        <Button type="button" onClick={save} disabled={saving}>
          {saving ? "Saving…" : "Save education"}
        </Button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
