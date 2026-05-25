"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/toast";
import type {
  ExtractedProfile,
  ExtractedWorkExperience,
  ExtractedSkill,
  ExtractedProject,
  ExtractedEducation,
  ExtractedCertification,
  ExtractedAchievement,
} from "@/lib/validations/extracted-profile";
import { useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";

/* ─────────────────────────────────────────────────────────── */
/*  Types & helpers                                            */
/* ─────────────────────────────────────────────────────────── */

type Stage = "upload" | "extracting" | "review" | "saving" | "done";

const SKILL_CATEGORIES = [
  "languages", "frameworks", "tools", "databases", "cloud", "other",
] as const;

function SectionTitle({ icon, title, count }: { icon: string; title: string; count?: number }) {
  return (
    <div className="flex items-center gap-2 border-b pb-3" style={{ borderColor: "var(--border)" }}>
      <span className="text-lg">{icon}</span>
      <h2 className="text-base font-semibold text-[var(--text-primary)]">{title}</h2>
      {count !== undefined && (
        <Badge variant={count > 0 ? "success" : "muted"}>{count}</Badge>
      )}
    </div>
  );
}

function Field({
  label, value, onChange, multiline = false, placeholder,
}: {
  label: string; value: string; onChange: (v: string) => void;
  multiline?: boolean; placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-[var(--text-muted)]">
        {label}
      </span>
      {multiline ? (
        <textarea
          rows={3}
          className="input-base resize-y text-sm"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
      ) : (
        <input
          className="input-base text-sm"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
      )}
    </label>
  );
}

/* ─────────────────────────────────────────────────────────── */
/*  Main component                                             */
/* ─────────────────────────────────────────────────────────── */

export function ImportWizard() {
  const router    = useRouter();
  const fileRef   = useRef<HTMLInputElement>(null);
  const [stage,    setStage]    = useState<Stage>("upload");
  const [isSaving, setIsSaving] = useState(false);
  const [error,    setError]    = useState<string | null>(null);
  const [profile,  setProfile]  = useState<ExtractedProfile | null>(null);
  const [dragOver, setDragOver] = useState(false);

  /* ── File upload ───────────────────────────────────── */
  const handleFile = useCallback(async (file: File) => {
    setError(null);
    setStage("extracting");

    const form = new FormData();
    form.append("resume", file);

    try {
      const res  = await fetch("/api/profile/import-resume", { method: "POST", body: form });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Extraction failed");
      setProfile(json.extracted as ExtractedProfile);
      setStage("review");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
      setStage("upload");
    }
  }, []);

  const onFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) handleFile(f);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f) handleFile(f);
  };

  /* ── Save to profile ───────────────────────────────── */
  const handleSave = async () => {
    if (!profile) return;
    setIsSaving(true);
    try {
      const res  = await fetch("/api/profile/apply-import", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(profile),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Save failed");
      setStage("done");
      toast.success("Profile imported successfully!");
      setTimeout(() => router.push("/profile"), 1500);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setIsSaving(false);
    }
  };

  /* ── Profile field helpers ─────────────────────────── */
  const setPI = (key: keyof ExtractedProfile["personalInfo"], val: string) =>
    setProfile((p) => p ? { ...p, personalInfo: { ...p.personalInfo, [key]: val } } : p);

  const setExperiences = (exps: ExtractedWorkExperience[]) =>
    setProfile((p) => p ? { ...p, workExperiences: exps } : p);

  const setSkills      = (skills: ExtractedSkill[])           =>
    setProfile((p) => p ? { ...p, skills } : p);

  const setProjects    = (projects: ExtractedProject[])       =>
    setProfile((p) => p ? { ...p, projects } : p);

  const setEducations  = (educations: ExtractedEducation[])   =>
    setProfile((p) => p ? { ...p, educations } : p);

  const setCerts       = (certifications: ExtractedCertification[]) =>
    setProfile((p) => p ? { ...p, certifications } : p);

  const setAchievements = (achievements: ExtractedAchievement[]) =>
    setProfile((p) => p ? { ...p, achievements } : p);

  /* ════════════════════════════════════════════════════ */
  /*  Render stages                                       */
  /* ════════════════════════════════════════════════════ */

  /* ── Upload drop zone ──────────────────────────────── */
  if (stage === "upload") return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
          {error}
        </div>
      )}

      <div
        className="flex cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed p-16 text-center transition-all duration-150"
        style={{
          borderColor: dragOver ? "var(--brand)" : "var(--border)",
          background:  dragOver ? "rgba(99,102,241,0.05)" : "var(--surface-1)",
        }}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => fileRef.current?.click()}
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600/10 to-violet-600/10">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--brand)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="17 8 12 3 7 8"/>
            <line x1="12" y1="3" x2="12" y2="15"/>
          </svg>
        </div>
        <div>
          <p className="text-base font-semibold text-[var(--text-primary)]">
            Drop your resume here
          </p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            or click to browse
          </p>
          <p className="mt-2 text-xs text-[var(--text-muted)]">
            PDF, DOCX, or TXT · max 5 MB
          </p>
        </div>
        <Button variant="outline" size="sm" type="button">
          Choose file
        </Button>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
        className="hidden"
        onChange={onFileInput}
      />

      {/* Info callout */}
      <div className="flex gap-3 rounded-xl border bg-[var(--surface-1)] p-4" style={{ borderColor: "var(--border)" }}>
        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-600 dark:bg-brand-950 dark:text-brand-400">i</span>
        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
          Your resume is processed server-side and never stored. The extracted data is shown for your review before anything is saved to your profile. You can edit every field before confirming.
          {!process.env.NEXT_PUBLIC_HAS_AI_KEY && (
            <> <strong>No API key detected</strong> — mock data will be used for demonstration.</>
          )}
        </p>
      </div>
    </div>
  );

  /* ── Extracting spinner ────────────────────────────── */
  if (stage === "extracting") return (
    <div className="flex flex-col items-center justify-center gap-6 py-24 text-center">
      <div className="relative">
        <div className="h-16 w-16 rounded-full border-4 border-[var(--surface-3)] border-t-brand-600 animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xl">✨</span>
        </div>
      </div>
      <div>
        <p className="text-lg font-semibold text-[var(--text-primary)]">Extracting your profile…</p>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">AI is reading your resume and structuring all the data</p>
      </div>
      <div className="flex gap-1.5">
        {["Parsing document", "Reading experience", "Extracting skills", "Structuring data"].map((s, i) => (
          <span
            key={s}
            className="rounded-full bg-[var(--surface-2)] px-3 py-1 text-xs text-[var(--text-muted)] animate-pulse"
            style={{ animationDelay: `${i * 200}ms` }}
          >
            {s}
          </span>
        ))}
      </div>
    </div>
  );

  /* ── Done ──────────────────────────────────────────── */
  if (stage === "done") return (
    <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl dark:bg-emerald-950">
        ✓
      </div>
      <p className="text-xl font-bold text-[var(--text-primary)]">Profile imported!</p>
      <p className="text-sm text-[var(--text-secondary)]">Redirecting to your master profile…</p>
    </div>
  );

  /* ── Review & edit ─────────────────────────────────── */
  if (stage === "review" && profile) return (
    <div className="space-y-8">
      {/* Sticky action bar */}
      <div className="glass sticky top-14 z-10 flex items-center justify-between rounded-xl border px-4 py-3" style={{ borderColor: "var(--border)" }}>
        <div>
          <p className="text-sm font-semibold text-[var(--text-primary)]">Review extracted data</p>
          <p className="text-xs text-[var(--text-muted)]">Edit any field before saving to your profile</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => { setStage("upload"); setProfile(null); }}>
            ← Re-upload
          </Button>
          <Button variant="gradient" size="sm" loading={isSaving} onClick={handleSave}>
            Save to profile
          </Button>
        </div>
      </div>

      {/* ── Personal Info ─────────────────────────────── */}
      <div className="card space-y-4">
        <SectionTitle icon="👤" title="Personal Information" />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Full Name"    value={profile.personalInfo.name          ?? ""} onChange={(v) => setPI("name", v)} />
          <Field label="Email"        value={profile.personalInfo.email         ?? ""} onChange={(v) => setPI("email", v)} />
          <Field label="Phone"        value={profile.personalInfo.phone         ?? ""} onChange={(v) => setPI("phone", v)} />
          <Field label="City"         value={profile.personalInfo.locationCity  ?? ""} onChange={(v) => setPI("locationCity", v)} />
          <Field label="State/Region" value={profile.personalInfo.locationState ?? ""} onChange={(v) => setPI("locationState", v)} />
          <Field label="LinkedIn URL" value={profile.personalInfo.linkedinUrl   ?? ""} onChange={(v) => setPI("linkedinUrl", v)} />
          <Field label="GitHub URL"   value={profile.personalInfo.githubUrl     ?? ""} onChange={(v) => setPI("githubUrl", v)} />
          <Field label="Portfolio URL" value={profile.personalInfo.portfolioUrl ?? ""} onChange={(v) => setPI("portfolioUrl", v)} />
        </div>
        <Field
          label="Professional Summary"
          value={profile.personalInfo.rawSummary ?? ""}
          onChange={(v) => setPI("rawSummary", v)}
          multiline
          placeholder="A brief professional summary…"
        />
      </div>

      {/* ── Work Experience ───────────────────────────── */}
      <div className="card space-y-5">
        <SectionTitle icon="💼" title="Work Experience" count={profile.workExperiences.length} />
        {profile.workExperiences.length === 0 && (
          <p className="text-sm text-[var(--text-muted)]">No work experience extracted.</p>
        )}
        {profile.workExperiences.map((exp, i) => (
          <div key={i} className="relative rounded-xl border p-4 space-y-3" style={{ borderColor: "var(--border)", background: "var(--surface-1)" }}>
            <button
              type="button"
              onClick={() => setExperiences(profile.workExperiences.filter((_, j) => j !== i))}
              className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--surface-2)] text-xs text-[var(--text-muted)] hover:bg-red-100 hover:text-red-600 transition"
            >✕</button>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Job Title" value={exp.jobTitle} onChange={(v) => {
                const updated = [...profile.workExperiences];
                updated[i] = { ...exp, jobTitle: v };
                setExperiences(updated);
              }} />
              <Field label="Company" value={exp.company} onChange={(v) => {
                const updated = [...profile.workExperiences];
                updated[i] = { ...exp, company: v };
                setExperiences(updated);
              }} />
              <Field label="Start Date" value={exp.startDate ?? ""} onChange={(v) => {
                const updated = [...profile.workExperiences];
                updated[i] = { ...exp, startDate: v };
                setExperiences(updated);
              }} placeholder="e.g. Jan 2022" />
              <Field label="End Date" value={exp.isCurrent ? "Present" : (exp.endDate ?? "")} onChange={(v) => {
                const updated = [...profile.workExperiences];
                const isCurrent = v.toLowerCase().includes("present") || v.toLowerCase().includes("current");
                updated[i] = { ...exp, endDate: isCurrent ? undefined : v, isCurrent };
                setExperiences(updated);
              }} placeholder="e.g. Dec 2023 or Present" />
            </div>
            <div>
              <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-wide text-[var(--text-muted)]">
                Bullet Points (one per line)
              </span>
              <textarea
                rows={4}
                className="input-base resize-y text-sm"
                value={exp.bullets.join("\n")}
                onChange={(e) => {
                  const updated = [...profile.workExperiences];
                  updated[i] = { ...exp, bullets: e.target.value.split("\n") };
                  setExperiences(updated);
                }}
                placeholder="• Key achievement&#10;• Another accomplishment"
              />
            </div>
          </div>
        ))}
        <Button
          variant="outline"
          size="sm"
          type="button"
          onClick={() => setExperiences([...profile.workExperiences, {
            jobTitle: "", company: "", bullets: [], isCurrent: false,
            location: undefined, employmentType: undefined, startDate: undefined, endDate: undefined
          }])}
        >
          + Add experience
        </Button>
      </div>

      {/* ── Skills ────────────────────────────────────── */}
      <div className="card space-y-4">
        <SectionTitle icon="⚡" title="Skills" count={profile.skills.length} />
        <div className="flex flex-wrap gap-2">
          {profile.skills.map((skill, i) => (
            <div key={i} className="flex items-center gap-1.5 rounded-full border bg-[var(--surface-1)] px-3 py-1.5" style={{ borderColor: "var(--border)" }}>
              <input
                className="w-20 min-w-0 bg-transparent text-xs font-medium text-[var(--text-primary)] outline-none"
                value={skill.name}
                onChange={(e) => {
                  const updated = [...profile.skills];
                  updated[i] = { ...skill, name: e.target.value };
                  setSkills(updated);
                }}
              />
              <select
                className="bg-transparent text-[10px] text-[var(--text-muted)] outline-none cursor-pointer"
                value={skill.category}
                onChange={(e) => {
                  const updated = [...profile.skills];
                  updated[i] = { ...skill, category: e.target.value as ExtractedSkill["category"] };
                  setSkills(updated);
                }}
              >
                {SKILL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setSkills(profile.skills.filter((_, j) => j !== i))}
                className="ml-1 text-[var(--text-muted)] hover:text-red-500 transition text-xs"
              >✕</button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => setSkills([...profile.skills, { name: "New skill", category: "other" }])}
            className="flex items-center gap-1 rounded-full border border-dashed px-3 py-1.5 text-xs text-[var(--text-muted)] hover:border-brand-500 hover:text-brand-500 transition"
            style={{ borderColor: "var(--border)" }}
          >
            + Add skill
          </button>
        </div>
      </div>

      {/* ── Projects ──────────────────────────────────── */}
      <div className="card space-y-5">
        <SectionTitle icon="🚀" title="Projects" count={profile.projects.length} />
        {profile.projects.map((proj, i) => (
          <div key={i} className="relative rounded-xl border p-4 space-y-3" style={{ borderColor: "var(--border)", background: "var(--surface-1)" }}>
            <button
              type="button"
              onClick={() => setProjects(profile.projects.filter((_, j) => j !== i))}
              className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--surface-2)] text-xs text-[var(--text-muted)] hover:bg-red-100 hover:text-red-600 transition"
            >✕</button>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Project Name" value={proj.name} onChange={(v) => {
                const updated = [...profile.projects]; updated[i] = { ...proj, name: v }; setProjects(updated);
              }} />
              <Field label="Tech Stack (comma-separated)" value={proj.techStack.join(", ")} onChange={(v) => {
                const updated = [...profile.projects]; updated[i] = { ...proj, techStack: v.split(",").map(s => s.trim()).filter(Boolean) }; setProjects(updated);
              }} />
              <Field label="GitHub URL" value={proj.githubUrl ?? ""} onChange={(v) => {
                const updated = [...profile.projects]; updated[i] = { ...proj, githubUrl: v }; setProjects(updated);
              }} />
              <Field label="Live URL" value={proj.liveUrl ?? ""} onChange={(v) => {
                const updated = [...profile.projects]; updated[i] = { ...proj, liveUrl: v }; setProjects(updated);
              }} />
            </div>
            <Field label="Description" value={proj.description ?? ""} onChange={(v) => {
              const updated = [...profile.projects]; updated[i] = { ...proj, description: v }; setProjects(updated);
            }} multiline />
          </div>
        ))}
        <Button variant="outline" size="sm" type="button"
          onClick={() => setProjects([...profile.projects, { name: "", techStack: [], description: undefined, githubUrl: undefined, liveUrl: undefined, impact: undefined }])}>
          + Add project
        </Button>
      </div>

      {/* ── Education ─────────────────────────────────── */}
      <div className="card space-y-4">
        <SectionTitle icon="🎓" title="Education" count={profile.educations.length} />
        {profile.educations.map((edu, i) => (
          <div key={i} className="relative rounded-xl border p-4 space-y-3" style={{ borderColor: "var(--border)", background: "var(--surface-1)" }}>
            <button type="button" onClick={() => setEducations(profile.educations.filter((_, j) => j !== i))}
              className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--surface-2)] text-xs text-[var(--text-muted)] hover:bg-red-100 hover:text-red-600 transition">✕</button>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Degree" value={edu.degree} onChange={(v) => {
                const u = [...profile.educations]; u[i] = { ...edu, degree: v }; setEducations(u);
              }} />
              <Field label="Major" value={edu.major ?? ""} onChange={(v) => {
                const u = [...profile.educations]; u[i] = { ...edu, major: v }; setEducations(u);
              }} />
              <Field label="Institution" value={edu.institution} onChange={(v) => {
                const u = [...profile.educations]; u[i] = { ...edu, institution: v }; setEducations(u);
              }} />
              <Field label="Graduation Year" value={edu.graduationYear?.toString() ?? ""} onChange={(v) => {
                const u = [...profile.educations]; u[i] = { ...edu, graduationYear: parseInt(v) || undefined }; setEducations(u);
              }} />
            </div>
          </div>
        ))}
        <Button variant="outline" size="sm" type="button"
          onClick={() => setEducations([...profile.educations, { degree: "", institution: "", major: undefined, graduationYear: undefined, gpa: undefined, relevantCourses: [] }])}>
          + Add education
        </Button>
      </div>

      {/* ── Certifications ────────────────────────────── */}
      <div className="card space-y-4">
        <SectionTitle icon="🏆" title="Certifications" count={profile.certifications.length} />
        {profile.certifications.map((cert, i) => (
          <div key={i} className="relative flex flex-wrap gap-3 rounded-xl border p-3" style={{ borderColor: "var(--border)", background: "var(--surface-1)" }}>
            <button type="button" onClick={() => setCerts(profile.certifications.filter((_, j) => j !== i))}
              className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--surface-2)] text-[10px] text-[var(--text-muted)] hover:bg-red-100 hover:text-red-600 transition">✕</button>
            <Field label="Name" value={cert.name} onChange={(v) => {
              const u = [...profile.certifications]; u[i] = { ...cert, name: v }; setCerts(u);
            }} />
            <Field label="Issuer" value={cert.issuer ?? ""} onChange={(v) => {
              const u = [...profile.certifications]; u[i] = { ...cert, issuer: v }; setCerts(u);
            }} />
            <Field label="Year" value={cert.year?.toString() ?? ""} onChange={(v) => {
              const u = [...profile.certifications]; u[i] = { ...cert, year: parseInt(v) || undefined }; setCerts(u);
            }} />
          </div>
        ))}
        <Button variant="outline" size="sm" type="button"
          onClick={() => setCerts([...profile.certifications, { name: "", issuer: undefined, year: undefined }])}>
          + Add certification
        </Button>
      </div>

      {/* ── Achievements ──────────────────────────────── */}
      <div className="card space-y-4">
        <SectionTitle icon="⭐" title="Achievements" count={profile.achievements.length} />
        {profile.achievements.map((ach, i) => (
          <div key={i} className="relative">
            <button type="button" onClick={() => setAchievements(profile.achievements.filter((_, j) => j !== i))}
              className="absolute right-2 top-2 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--surface-2)] text-[10px] text-[var(--text-muted)] hover:bg-red-100 hover:text-red-600 transition">✕</button>
            <textarea
              rows={2}
              className="input-base resize-y text-sm"
              value={ach.description}
              onChange={(e) => {
                const u = [...profile.achievements]; u[i] = { description: e.target.value }; setAchievements(u);
              }}
              placeholder="Describe your achievement…"
            />
          </div>
        ))}
        <Button variant="outline" size="sm" type="button"
          onClick={() => setAchievements([...profile.achievements, { description: "" }])}>
          + Add achievement
        </Button>
      </div>

      {/* Bottom save button */}
      <div className="flex justify-end gap-3 pb-8">
        <Button variant="outline" onClick={() => { setStage("upload"); setProfile(null); }}>
          ← Start over
        </Button>
        <Button variant="gradient" size="lg" loading={isSaving} onClick={handleSave}>
          Save to master profile
        </Button>
      </div>
    </div>
  );

  return null;
}
