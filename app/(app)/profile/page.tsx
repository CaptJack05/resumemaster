import { auth } from "@/auth";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { loadUserProfile } from "@/lib/profile/load-user-profile";
import Link from "next/link";
import { redirect } from "next/navigation";

const sections: { href: string; title: string; description: string; key: string }[] = [
  { href: "/profile/personal",       title: "Personal & summary",  description: "Name, contact, links, professional summary", key: "personal" },
  { href: "/profile/experience",     title: "Work experience",     description: "Roles, dates, achievement bullets",          key: "experience" },
  { href: "/profile/skills",         title: "Skills",              description: "Tagged by category",                        key: "skills" },
  { href: "/profile/projects",       title: "Projects",            description: "Tech stack, impact, links",                 key: "projects" },
  { href: "/profile/education",      title: "Education",           description: "Degrees, GPA, coursework",                  key: "education" },
  { href: "/profile/certifications", title: "Certifications",      description: "Name, issuer, year",                        key: "certifications" },
  { href: "/profile/achievements",   title: "Awards & achievements", description: "Notable wins & recognition",              key: "achievements" },
];

export const metadata = { title: "Master Profile" };

export default async function ProfileOverviewPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const profile = await loadUserProfile(session.user.id);
  if (!profile) redirect("/login");

  const counts = {
    experience:     profile.workExperiences.length,
    skills:         profile.skills.length,
    projects:       profile.projects.length,
    education:      profile.educations.length,
    certifications: profile.certifications.length,
    achievements:   profile.achievements.length,
  };

  const personalDone = !!(profile.personalInfo?.rawSummary?.trim() || profile.name);

  // Completeness score
  const checks = [
    personalDone,
    counts.experience > 0,
    counts.skills > 0,
    counts.projects > 0,
    counts.education > 0,
    counts.certifications > 0,
    counts.achievements > 0,
  ];
  const completeness = Math.round((checks.filter(Boolean).length / checks.length) * 100);
  const completenessColor =
    completeness >= 80 ? "bg-emerald-500" : completeness >= 50 ? "bg-amber-500" : "bg-red-500";

  function getSectionStatus(key: string): "success" | "muted" {
    if (key === "personal") return personalDone ? "success" : "muted";
    const count = counts[key as keyof typeof counts] ?? 0;
    return count > 0 ? "success" : "muted";
  }

  function getSectionCount(key: string): number | null {
    if (key === "personal") return null;
    return counts[key as keyof typeof counts] ?? 0;
  }

  return (
    <div className="animate-fade-in space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Master Profile
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Edit once — every generated resume pulls from this data.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:self-auto self-start">
          <Link
            href="/profile/import"
            className="inline-flex h-10 items-center gap-2 rounded-xl border px-5 text-sm font-medium text-[var(--text-primary)] transition hover:bg-[var(--surface-2)]"
            style={{ borderColor: "var(--border)" }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="17 8 12 3 7 8"/>
              <line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
            Import resume
          </Link>
          <Link
            href="/generate"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            Generate resume
          </Link>
        </div>
      </div>

      {/* Completeness */}
      <div className="card">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-[var(--text-primary)]">Profile completeness</p>
          <span
            className="text-sm font-bold"
            style={{ color: completeness >= 80 ? "var(--success)" : completeness >= 50 ? "var(--warning)" : "var(--danger)" }}
          >
            {completeness}%
          </span>
        </div>
        <Progress
          value={completeness}
          colorClass={completenessColor}
          className="mt-3"
        />
        {completeness < 100 && (
          <p className="mt-2 text-xs text-[var(--text-muted)]">
            Complete all sections for the best AI-generated resume results.
          </p>
        )}
      </div>

      {/* Quick stats */}
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Experience", count: counts.experience, icon: "💼" },
          { label: "Skills",     count: counts.skills,     icon: "⚡" },
          { label: "Projects",   count: counts.projects,   icon: "🚀" },
        ].map((s) => (
          <div key={s.label} className="card text-center">
            <div className="text-2xl">{s.icon}</div>
            <p className="mt-2 text-2xl font-bold tabular-nums text-[var(--text-primary)]">{s.count}</p>
            <p className="text-xs text-[var(--text-muted)]">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Sections list */}
      <div>
        <h2 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">Profile sections</h2>
        <ul className="grid gap-2.5 sm:grid-cols-2">
          {sections.map((s) => {
            const status = getSectionStatus(s.key);
            const count  = getSectionCount(s.key);
            return (
              <li key={s.href}>
                <Link
                  href={s.href}
                  className="flex items-center gap-3.5 rounded-xl border p-4 transition-all duration-150 hover:shadow-md"
                  style={{
                    borderColor: status === "success" ? "rgba(16,185,129,0.3)" : "var(--border)",
                    background:  "var(--surface-1)",
                  }}
                >
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold"
                    style={{
                      background: status === "success" ? "rgba(16,185,129,0.12)" : "var(--surface-2)",
                      color:      status === "success" ? "var(--success)" : "var(--text-muted)",
                    }}
                  >
                    {status === "success" ? "✓" : "○"}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[var(--text-primary)]">{s.title}</p>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)] truncate">{s.description}</p>
                  </div>
                  {count !== null && (
                    <Badge variant={count > 0 ? "success" : "muted"}>{count}</Badge>
                  )}
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-[var(--text-muted)]">
                    <path d="M9 18l6-6-6-6"/>
                  </svg>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
