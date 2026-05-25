"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { toast } from "@/components/ui/toast";

/* ─── Types ─────────────────────────────────────────────────────── */
type Cat = "languages" | "frameworks" | "tools" | "databases" | "cloud" | "other";

type SkillRow = { name: string; category: Cat };

type ProjectRow = {
  name: string;
  description: string;
  techStack: string; // comma-separated
  githubUrl: string;
  liveUrl: string;
  impact: string;
};

type ExperienceRow = {
  jobTitle: string;
  company: string;
  location: string;
  employmentType: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  bulletsText: string; // newline-separated
};

type Profile = {
  skills: Array<{ id: string; name: string; category: string }>;
  projects: Array<{
    id: string;
    name: string;
    description: string | null;
    techStack: unknown;
    githubUrl: string | null;
    liveUrl: string | null;
    impact: string | null;
    displayOrder: number;
  }>;
  workExperiences: Array<{
    id: string;
    jobTitle: string;
    company: string;
    location: string | null;
    employmentType: string | null;
    startDate: string | null;
    endDate: string | null;
    isCurrent: boolean;
    bullets: unknown;
    displayOrder: number;
  }>;
};

const CATS: { value: Cat; label: string; color: string }[] = [
  { value: "languages",  label: "Languages",   color: "#6366f1" },
  { value: "frameworks", label: "Frameworks",  color: "#8b5cf6" },
  { value: "tools",      label: "Tools",       color: "#0ea5e9" },
  { value: "databases",  label: "Databases",   color: "#10b981" },
  { value: "cloud",      label: "Cloud/DevOps",color: "#f59e0b" },
  { value: "other",      label: "Other",       color: "#6b7280" },
];

function techToArr(s: unknown): string[] {
  if (Array.isArray(s)) return s.map(String);
  if (typeof s === "string") return s.split(",").map((x) => x.trim()).filter(Boolean);
  return [];
}
function bulletsToText(b: unknown): string {
  if (Array.isArray(b)) return b.map(String).join("\n");
  return "";
}
function fmt(d: string | null): string {
  if (!d) return "";
  return d.slice(0, 10);
}

/* ─── Tab button ─────────────────────────────────────────────────── */
function TabBtn({
  active, onClick, icon, label, count,
}: {
  active: boolean; onClick: () => void; icon: string; label: string; count: number;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-150 ${
        active
          ? "bg-brand-600 text-white shadow-sm"
          : "text-[var(--text-secondary)] hover:bg-[var(--surface-3)] hover:text-[var(--text-primary)]"
      }`}
    >
      <span>{icon}</span>
      <span>{label}</span>
      <span
        className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
          active ? "bg-white/20 text-white" : "bg-[var(--surface-3)] text-[var(--text-muted)]"
        }`}
      >
        {count}
      </span>
    </button>
  );
}

/* ─── Skills Tab ─────────────────────────────────────────────────── */
function SkillsTab({ profile, onSaved }: { profile: Profile; onSaved: () => void }) {
  const [rows, setRows] = useState<SkillRow[]>(
    profile.skills.map((s) => ({ name: s.name, category: s.category as Cat }))
  );
  const [saving, setSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  function remove(i: number) {
    setRows((p) => p.filter((_, j) => j !== i));
    setIsDirty(true);
  }
  async function save() {
    setSaving(true);
    const items = rows.filter((r) => r.name.trim()).map((r) => ({ name: r.name.trim(), category: r.category }));
    const res = await fetch("/api/profile/skills", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    });
    setSaving(false);
    if (!res.ok) { toast.error("Failed to save skills."); return; }
    toast.success("Skills saved!");
    setIsDirty(false);
    onSaved();
  }

  const grouped = CATS.map((cat) => ({
    ...cat,
    items: rows.filter((r) => r.category === cat.value),
    indices: rows.reduce<number[]>((acc, r, i) => (r.category === cat.value ? [...acc, i] : acc), []),
  }));

  return (
    <div className="space-y-6">
      {/* Grouped chips */}
      <div className="space-y-4">
        {grouped.map((cat) => (
          cat.items.length > 0 && (
            <div key={cat.value}>
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wider" style={{ color: cat.color }}>
                {cat.label} ({cat.items.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {cat.indices.map((idx) => (
                  <div
                    key={idx}
                    className="group flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition hover:border-red-300 hover:bg-red-50 dark:hover:bg-red-950"
                    style={{ borderColor: "var(--border)", background: "var(--surface-2)", color: "var(--text-primary)" }}
                  >
                    <span>{rows[idx].name}</span>
                    <button
                      onClick={() => remove(idx)}
                      className="ml-0.5 rounded-full text-[var(--text-muted)] opacity-0 transition hover:text-red-500 group-hover:opacity-100"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )
        ))}
      </div>

      {/* Add row */}
      <div className="rounded-xl border p-4 space-y-3" style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}>
        <p className="text-xs font-semibold text-[var(--text-secondary)]">Add a new skill</p>
        <div className="flex gap-2">
          <input
            className="input-base flex-1 text-sm"
            placeholder="e.g. TypeScript, Docker, React…"
            id="new-skill-input"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                const val = (e.target as HTMLInputElement).value.trim();
                const cat = (document.getElementById("new-skill-cat") as HTMLSelectElement)?.value as Cat;
                if (val) {
                  setRows((p) => [...p, { name: val, category: cat || "other" }]);
                  setIsDirty(true);
                  (e.target as HTMLInputElement).value = "";
                }
              }
            }}
          />
          <select id="new-skill-cat" className="input-base w-36 text-sm">
            {CATS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
          <button
            onClick={() => {
              const inp = document.getElementById("new-skill-input") as HTMLInputElement;
              const cat = (document.getElementById("new-skill-cat") as HTMLSelectElement)?.value as Cat;
              const val = inp.value.trim();
              if (val) { setRows((p) => [...p, { name: val, category: cat || "other" }]); setIsDirty(true); inp.value = ""; }
            }}
            className="inline-flex h-10 items-center rounded-xl bg-brand-600 px-3 text-sm font-semibold text-white hover:bg-brand-700 transition"
          >
            +
          </button>
        </div>
        <p className="text-[10px] text-[var(--text-muted)]">Press Enter or click + to add. Click × on a chip to remove.</p>
      </div>

      {isDirty && (
        <button
          onClick={save}
          disabled={saving}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60"
        >
          {saving ? (
            <><span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Saving…</>
          ) : (
            <><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>Save skills</>
          )}
        </button>
      )}
    </div>
  );
}

/* ─── Projects Tab ───────────────────────────────────────────────── */
function ProjectsTab({ profile, onSaved }: { profile: Profile; onSaved: () => void }) {
  const [rows, setRows] = useState<ProjectRow[]>(
    profile.projects.map((p) => ({
      name: p.name,
      description: p.description ?? "",
      techStack: techToArr(p.techStack).join(", "),
      githubUrl: p.githubUrl ?? "",
      liveUrl: p.liveUrl ?? "",
      impact: p.impact ?? "",
    }))
  );
  const [expanded, setExpanded] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  function update(i: number, patch: Partial<ProjectRow>) {
    setRows((p) => p.map((r, j) => (j === i ? { ...r, ...patch } : r)));
    setIsDirty(true);
  }
  function remove(i: number) {
    setRows((p) => p.filter((_, j) => j !== i));
    setIsDirty(true);
    if (expanded === i) setExpanded(null);
  }
  function add() {
    setRows((p) => [...p, { name: "", description: "", techStack: "", githubUrl: "", liveUrl: "", impact: "" }]);
    setExpanded(rows.length);
    setIsDirty(true);
  }

  async function save() {
    setSaving(true);
    const items = rows.filter((r) => r.name.trim()).map((r, idx) => ({
      name: r.name.trim(),
      description: r.description.trim() || null,
      techStack: r.techStack.split(",").map((x) => x.trim()).filter(Boolean),
      githubUrl: r.githubUrl.trim() || null,
      liveUrl: r.liveUrl.trim() || null,
      impact: r.impact.trim() || null,
      displayOrder: idx,
    }));
    const res = await fetch("/api/profile/projects", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    });
    setSaving(false);
    if (!res.ok) { toast.error("Failed to save projects."); return; }
    toast.success("Projects saved!");
    setIsDirty(false);
    onSaved();
  }

  return (
    <div className="space-y-3">
      {rows.map((row, i) => (
        <div
          key={i}
          className="rounded-xl border transition-all duration-200"
          style={{ borderColor: expanded === i ? "var(--border-brand)" : "var(--border)", background: "var(--surface-1)" }}
        >
          {/* Row header */}
          <div className="flex items-center gap-3 px-4 py-3">
            <button
              onClick={() => setExpanded(expanded === i ? null : i)}
              className="flex-1 text-left"
            >
              <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                {row.name || <span className="italic text-[var(--text-muted)]">Untitled project</span>}
              </p>
              {row.techStack && (
                <p className="mt-0.5 text-[11px] text-[var(--text-muted)] truncate">{row.techStack}</p>
              )}
            </button>
            <button
              onClick={() => setExpanded(expanded === i ? null : i)}
              className="rounded-lg p-1.5 hover:bg-[var(--surface-2)] transition text-[var(--text-muted)]"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform ${expanded === i ? "rotate-180" : ""}`}>
                <path d="M6 9l6 6 6-6"/>
              </svg>
            </button>
            <button onClick={() => remove(i)} className="rounded-lg p-1.5 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950 transition text-[var(--text-muted)]">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
              </svg>
            </button>
          </div>

          {/* Expanded form */}
          {expanded === i && (
            <div className="border-t px-4 pb-4 pt-3 space-y-3 animate-fade-in" style={{ borderColor: "var(--border)" }}>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-muted)]">Project Name *</label>
                <input className="input-base text-sm" value={row.name} onChange={(e) => update(i, { name: e.target.value })} placeholder="e.g. Portfolio Website" />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-muted)]">Description</label>
                <textarea rows={2} className="input-base resize-none text-sm" value={row.description} onChange={(e) => update(i, { description: e.target.value })} placeholder="Brief description of the project…" />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-muted)]">Tech Stack (comma-separated)</label>
                <input className="input-base text-sm" value={row.techStack} onChange={(e) => update(i, { techStack: e.target.value })} placeholder="React, Node.js, PostgreSQL…" />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-muted)]">Impact / Result</label>
                <input className="input-base text-sm" value={row.impact} onChange={(e) => update(i, { impact: e.target.value })} placeholder="e.g. Reduced load time by 40%…" />
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[var(--text-muted)]">GitHub URL</label>
                  <input className="input-base text-sm" value={row.githubUrl} onChange={(e) => update(i, { githubUrl: e.target.value })} placeholder="https://github.com/…" />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[var(--text-muted)]">Live URL</label>
                  <input className="input-base text-sm" value={row.liveUrl} onChange={(e) => update(i, { liveUrl: e.target.value })} placeholder="https://…" />
                </div>
              </div>
            </div>
          )}
        </div>
      ))}

      <button
        onClick={add}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed py-3 text-sm font-medium text-[var(--text-muted)] transition hover:border-brand-400 hover:text-brand-500"
        style={{ borderColor: "var(--border)" }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14"/></svg>
        Add project
      </button>

      {isDirty && (
        <button
          onClick={save}
          disabled={saving}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60"
        >
          {saving ? (
            <><span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Saving…</>
          ) : (
            <><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>Save projects</>
          )}
        </button>
      )}
    </div>
  );
}

/* ─── Experience Tab ─────────────────────────────────────────────── */
function ExperienceTab({ profile, onSaved }: { profile: Profile; onSaved: () => void }) {
  const [rows, setRows] = useState<ExperienceRow[]>(
    profile.workExperiences.map((w) => ({
      jobTitle: w.jobTitle,
      company: w.company,
      location: w.location ?? "",
      employmentType: w.employmentType ?? "full-time",
      startDate: fmt(w.startDate),
      endDate: fmt(w.endDate),
      isCurrent: w.isCurrent,
      bulletsText: bulletsToText(w.bullets),
    }))
  );
  const [expanded, setExpanded] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  function update(i: number, patch: Partial<ExperienceRow>) {
    setRows((p) => p.map((r, j) => (j === i ? { ...r, ...patch } : r)));
    setIsDirty(true);
  }
  function remove(i: number) {
    setRows((p) => p.filter((_, j) => j !== i));
    setIsDirty(true);
    if (expanded === i) setExpanded(null);
  }
  function add() {
    setRows((p) => [...p, { jobTitle: "", company: "", location: "", employmentType: "full-time", startDate: "", endDate: "", isCurrent: false, bulletsText: "" }]);
    setExpanded(rows.length);
    setIsDirty(true);
  }

  async function save() {
    setSaving(true);
    const items = rows.filter((r) => r.jobTitle.trim() && r.company.trim()).map((r, idx) => ({
      jobTitle: r.jobTitle.trim(),
      company: r.company.trim(),
      location: r.location.trim() || null,
      employmentType: r.employmentType || null,
      startDate: r.startDate || null,
      endDate: r.isCurrent ? null : (r.endDate || null),
      isCurrent: r.isCurrent,
      bullets: r.bulletsText.split("\n").map((b) => b.trim()).filter(Boolean),
      displayOrder: idx,
    }));
    const res = await fetch("/api/profile/experience", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    });
    setSaving(false);
    if (!res.ok) { toast.error("Failed to save experience."); return; }
    toast.success("Experience saved!");
    setIsDirty(false);
    onSaved();
  }

  return (
    <div className="space-y-3">
      {rows.map((row, i) => (
        <div
          key={i}
          className="rounded-xl border transition-all duration-200"
          style={{ borderColor: expanded === i ? "var(--border-brand)" : "var(--border)", background: "var(--surface-1)" }}
        >
          <div className="flex items-center gap-3 px-4 py-3">
            <button onClick={() => setExpanded(expanded === i ? null : i)} className="flex-1 text-left min-w-0">
              <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                {row.jobTitle || <span className="italic text-[var(--text-muted)]">Untitled role</span>}
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--text-muted)] truncate">
                {row.company || "—"}{row.isCurrent ? " · Present" : row.endDate ? ` · until ${row.endDate.slice(0, 7)}` : ""}
              </p>
            </button>
            <button
              onClick={() => setExpanded(expanded === i ? null : i)}
              className="rounded-lg p-1.5 hover:bg-[var(--surface-2)] transition text-[var(--text-muted)]"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform ${expanded === i ? "rotate-180" : ""}`}>
                <path d="M6 9l6 6 6-6"/>
              </svg>
            </button>
            <button onClick={() => remove(i)} className="rounded-lg p-1.5 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950 transition text-[var(--text-muted)]">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
              </svg>
            </button>
          </div>

          {expanded === i && (
            <div className="border-t px-4 pb-4 pt-3 space-y-3 animate-fade-in" style={{ borderColor: "var(--border)" }}>
              <div className="grid gap-2 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[var(--text-muted)]">Job Title *</label>
                  <input className="input-base text-sm" value={row.jobTitle} onChange={(e) => update(i, { jobTitle: e.target.value })} placeholder="e.g. Software Engineer" />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[var(--text-muted)]">Company *</label>
                  <input className="input-base text-sm" value={row.company} onChange={(e) => update(i, { company: e.target.value })} placeholder="e.g. Acme Corp" />
                </div>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[var(--text-muted)]">Location</label>
                  <input className="input-base text-sm" value={row.location} onChange={(e) => update(i, { location: e.target.value })} placeholder="e.g. San Francisco, CA" />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[var(--text-muted)]">Type</label>
                  <select className="input-base text-sm" value={row.employmentType} onChange={(e) => update(i, { employmentType: e.target.value })}>
                    <option value="full-time">Full-time</option>
                    <option value="part-time">Part-time</option>
                    <option value="contract">Contract</option>
                    <option value="internship">Internship</option>
                  </select>
                </div>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[var(--text-muted)]">Start Date</label>
                  <input type="date" className="input-base text-sm" value={row.startDate} onChange={(e) => update(i, { startDate: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[var(--text-muted)]">End Date</label>
                  <input type="date" className="input-base text-sm" value={row.endDate} disabled={row.isCurrent} onChange={(e) => update(i, { endDate: e.target.value })} />
                  <label className="mt-1.5 flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={row.isCurrent} onChange={(e) => update(i, { isCurrent: e.target.checked })} className="rounded border-slate-300 text-brand-600" />
                    <span className="text-[11px] text-[var(--text-muted)]">Currently working here</span>
                  </label>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-muted)]">Achievement bullets (one per line)</label>
                <textarea
                  rows={4}
                  className="input-base resize-none font-mono text-xs leading-relaxed"
                  value={row.bulletsText}
                  onChange={(e) => update(i, { bulletsText: e.target.value })}
                  placeholder={"• Increased sales by 30% via…\n• Led a team of 5 engineers…"}
                />
              </div>
            </div>
          )}
        </div>
      ))}

      <button
        onClick={add}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed py-3 text-sm font-medium text-[var(--text-muted)] transition hover:border-brand-400 hover:text-brand-500"
        style={{ borderColor: "var(--border)" }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14"/></svg>
        Add experience
      </button>

      {isDirty && (
        <button
          onClick={save}
          disabled={saving}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60"
        >
          {saving ? (
            <><span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Saving…</>
          ) : (
            <><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>Save experience</>
          )}
        </button>
      )}
    </div>
  );
}

/* ─── Main Panel Component ───────────────────────────────────────── */
export type ProfileTab = "skills" | "projects" | "experience";

export function ProfileDrawerPanel({
  open,
  onClose,
  defaultTab = "skills",
}: {
  open: boolean;
  onClose: () => void;
  defaultTab?: ProfileTab;
}) {
  const [tab, setTab] = useState<ProfileTab>(defaultTab);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);

  // Update tab when defaultTab changes (opened from different card)
  useEffect(() => {
    if (open) setTab(defaultTab);
  }, [defaultTab, open]);

  // Load profile when panel opens
  useEffect(() => {
    if (!open || profile) return;
    setLoading(true);
    fetch("/api/profile")
      .then((r) => r.json())
      .then((d) => setProfile(d.profile))
      .catch(() => toast.error("Could not load profile."))
      .finally(() => setLoading(false));
  }, [open, profile]);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  // Prevent body scroll when open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const handleSaved = useCallback(() => {
    // Reload profile data after save so counts are accurate
    fetch("/api/profile")
      .then((r) => r.json())
      .then((d) => setProfile(d.profile))
      .catch(() => {});
  }, []);

  const counts = {
    skills: profile?.skills.length ?? 0,
    projects: profile?.projects.length ?? 0,
    experience: profile?.workExperiences.length ?? 0,
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity duration-300 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        ref={drawerRef}
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-xl flex-col shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]`}
        style={{
          background: "var(--surface-0)",
          borderLeft: "1px solid var(--border)",
          transform: open ? "translateX(0)" : "translateX(100%)",
        }}
      >
        {/* Drawer header */}
        <div
          className="flex shrink-0 items-center justify-between border-b px-6 py-4"
          style={{ borderColor: "var(--border)", background: "var(--surface-1)" }}
        >
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">Edit Profile Data</h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Changes apply instantly to all future AI-generated resumes
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl border p-2 text-[var(--text-muted)] transition hover:bg-[var(--surface-2)] hover:text-[var(--text-primary)]"
            style={{ borderColor: "var(--border)" }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>

        {/* Tab bar */}
        <div className="flex shrink-0 gap-1.5 border-b px-6 py-3" style={{ borderColor: "var(--border)", background: "var(--surface-1)" }}>
          <TabBtn active={tab === "skills"}     onClick={() => setTab("skills")}     icon="⚡" label="Skills"     count={counts.skills} />
          <TabBtn active={tab === "projects"}   onClick={() => setTab("projects")}   icon="🚀" label="Projects"   count={counts.projects} />
          <TabBtn active={tab === "experience"} onClick={() => setTab("experience")} icon="💼" label="Experience" count={counts.experience} />
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-3">
              <span className="h-8 w-8 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
              <p className="text-sm text-[var(--text-muted)]">Loading your profile…</p>
            </div>
          ) : !profile ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-2">
              <p className="text-sm text-[var(--text-muted)]">Could not load profile data.</p>
              <button onClick={() => { setProfile(null); setLoading(true); fetch("/api/profile").then((r) => r.json()).then((d) => setProfile(d.profile)).finally(() => setLoading(false)); }} className="text-xs text-brand-500 hover:underline">Retry</button>
            </div>
          ) : (
            <>
              {tab === "skills"     && <SkillsTab     profile={profile} onSaved={handleSaved} />}
              {tab === "projects"   && <ProjectsTab   profile={profile} onSaved={handleSaved} />}
              {tab === "experience" && <ExperienceTab profile={profile} onSaved={handleSaved} />}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="shrink-0 border-t px-6 py-3 flex items-center justify-between" style={{ borderColor: "var(--border)", background: "var(--surface-1)" }}>
          <p className="text-[11px] text-[var(--text-muted)]">Data is used by AI to tailor your resumes</p>
          <a href="/profile" className="text-xs font-medium text-brand-500 hover:underline transition">
            Full profile editor →
          </a>
        </div>
      </div>
    </>
  );
}
