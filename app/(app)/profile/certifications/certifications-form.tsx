"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState } from "react";

export type CertRow = {
  name: string;
  issuer: string;
  year: string;
};

const empty = (): CertRow => ({ name: "", issuer: "", year: "" });

export function CertificationsForm({ initial }: { initial: CertRow[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initial.length ? initial : [empty()]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function update(i: number, patch: Partial<CertRow>) {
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
      .map((r) => {
        const y = r.year.trim();
        let year: number | null = null;
        if (y) {
          const n = parseInt(y, 10);
          year = Number.isNaN(n) ? null : n;
        }
        return {
          name: r.name.trim(),
          issuer: r.issuer.trim() || null,
          year,
        };
      });

    const res = await fetch("/api/profile/certifications", {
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
        <div key={i} className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="sm:col-span-1">
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Certification</label>
            <input
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-950"
              value={row.name}
              onChange={(e) => update(i, { name: e.target.value })}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Issuer</label>
            <input
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-950"
              value={row.issuer}
              onChange={(e) => update(i, { issuer: e.target.value })}
            />
          </div>
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Year</label>
              <input
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-950"
                inputMode="numeric"
                value={row.year}
                onChange={(e) => update(i, { year: e.target.value })}
              />
            </div>
            {rows.length > 1 && (
              <button type="button" className="mb-2 text-xs text-red-600 hover:underline" onClick={() => remove(i)}>
                Remove
              </button>
            )}
          </div>
        </div>
      ))}
      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="outline" onClick={add}>
          Add certification
        </Button>
        <Button type="button" onClick={save} disabled={saving}>
          {saving ? "Saving…" : "Save certifications"}
        </Button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
