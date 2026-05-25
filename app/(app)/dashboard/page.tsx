import { auth } from "@/auth";
import { AtsRing } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { QuotaBar } from "@/components/ui/progress";
import { prisma } from "@/lib/prisma";
import { loadUserProfile } from "@/lib/profile/load-user-profile";
import { FREE_MAX_SAVED_RESUMES, FREE_MONTHLY_GENERATIONS } from "@/lib/quotas";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ProfileSectionCards } from "./profile-cards";

const STATUS_STYLES: Record<string, "success" | "warning" | "danger" | "muted" | "default"> = {
  saved:        "muted",
  applied:      "default",
  interviewing: "warning",
  offered:      "success",
  rejected:     "danger",
};

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { plan: true, generationsThisMonth: true, name: true },
  });

  const resumes = await prisma.resume.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 20,
    select: {
      id: true,
      createdAt: true,
      jobTitle: true,
      companyName: true,
      templateId: true,
      atsScore: true,
      applicationStatus: true,
    },
  });

  const profile = await loadUserProfile(session.user.id);

  const isPro  = user?.plan === "pro";
  const used   = user?.generationsThisMonth ?? 0;
  const avgAts = resumes.length
    ? Math.round(resumes.reduce((s, r) => s + r.atsScore, 0) / resumes.length)
    : 0;

  // Profile summary for dashboard cards
  const profileSummary = {
    skills:       profile?.skills.length ?? 0,
    projects:     profile?.projects.length ?? 0,
    experience:   profile?.workExperiences.length ?? 0,
    topSkills:    profile?.skills.slice(0, 10).map((s) => s.name) ?? [],
    latestRole:   profile?.workExperiences[0]?.jobTitle ?? null,
    latestCompany:profile?.workExperiences[0]?.company ?? null,
    topProjects:  profile?.projects.slice(0, 3).map((p) => p.name) ?? [],
  };

  return (
    <div className="animate-fade-in space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Welcome back{user?.name ? `, ${user.name}` : ""}. Generate tailored resumes from your master profile.
          </p>
        </div>
        <Link
          href="/generate"
          className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 sm:self-auto"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 5v14M5 12h14"/>
          </svg>
          Generate resume
        </Link>
      </div>

      {/* Stats row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Plan */}
        <div className="card">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">Plan</p>
          <div className="mt-2 flex items-center gap-2">
            <p className="text-2xl font-bold capitalize text-[var(--text-primary)]">
              {user?.plan ?? "free"}
            </p>
            {isPro && <Badge variant="pro">PRO</Badge>}
          </div>
          {!isPro && (
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Upgrade for unlimited generations
            </p>
          )}
        </div>

        {/* Quota */}
        <div className="card">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
            Generations this month
          </p>
          <p className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
            {used}
            {!isPro && <span className="text-base font-normal text-[var(--text-muted)]"> / {FREE_MONTHLY_GENERATIONS}</span>}
            {isPro && <span className="ml-1.5 text-base font-normal text-[var(--text-muted)]">/ ∞</span>}
          </p>
          {!isPro && (
            <QuotaBar used={used} max={FREE_MONTHLY_GENERATIONS} className="mt-3" />
          )}
        </div>

        {/* Saved resumes */}
        <div className="card">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
            Saved resumes
          </p>
          <p className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
            {resumes.length}
            {!isPro && (
              <span className="text-base font-normal text-[var(--text-muted)]"> / {FREE_MAX_SAVED_RESUMES}</span>
            )}
          </p>
        </div>

        {/* Avg ATS */}
        <div className="card flex items-center gap-4">
          <AtsRing score={avgAts} size={64} strokeWidth={6} />
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">Avg ATS score</p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              {resumes.length === 0 ? "No resumes yet" : `Across ${resumes.length} resume${resumes.length > 1 ? "s" : ""}`}
            </p>
          </div>
        </div>
      </div>

      {/* Profile data section */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">Your profile data</h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">Click any card to view and edit your extracted skills, projects, and experience</p>
          </div>
          <Link href="/profile" className="text-xs font-medium text-brand-500 hover:underline">
            Full profile →
          </Link>
        </div>
        <ProfileSectionCards summary={profileSummary} />
      </div>

      {/* Recent resumes */}
      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">Recent resumes</h2>
          {resumes.length > 0 && (
            <Link href="/generate" className="text-xs font-medium text-brand-500 hover:underline">
              + New generation
            </Link>
          )}
        </div>

        {resumes.length === 0 ? (
          <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-dashed py-16" style={{ borderColor: "var(--border)" }}>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--surface-2)] text-[var(--text-muted)]">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
            </div>
            <p className="mt-3 text-sm font-medium text-[var(--text-secondary)]">No resumes yet</p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">Generate your first tailored resume</p>
            <Link
              href="/generate"
              className="mt-4 inline-flex h-9 items-center justify-center rounded-xl bg-brand-600 px-5 text-sm font-medium text-white hover:bg-brand-700"
            >
              Generate first resume
            </Link>
          </div>
        ) : (
          <div className="mt-4 overflow-hidden rounded-2xl border" style={{ borderColor: "var(--border)" }}>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]" style={{ borderColor: "var(--border)", background: "var(--surface-1)" }}>
                  <th className="px-4 py-3 text-left">Role / Company</th>
                  <th className="hidden px-4 py-3 text-left sm:table-cell">Template</th>
                  <th className="px-4 py-3 text-left">ATS</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {resumes.map((r) => (
                  <tr
                    key={r.id}
                    className="transition hover:bg-[var(--surface-1)]"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium text-[var(--text-primary)]">
                        {r.jobTitle ?? "Untitled role"}
                      </p>
                      {r.companyName && (
                        <p className="text-xs text-[var(--text-muted)]">{r.companyName}</p>
                      )}
                    </td>
                    <td className="hidden px-4 py-3 text-[var(--text-secondary)] sm:table-cell">
                      {r.templateId}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="font-semibold tabular-nums"
                        style={{
                          color:
                            r.atsScore >= 75
                              ? "var(--success)"
                              : r.atsScore >= 50
                              ? "var(--warning)"
                              : "var(--danger)",
                        }}
                      >
                        {r.atsScore}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={STATUS_STYLES[r.applicationStatus] ?? "muted"} dot>
                        {r.applicationStatus}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-[var(--text-muted)]">
                      {new Date(r.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/generate/result?id=${r.id}`}
                        className="text-xs font-medium text-brand-500 hover:underline"
                      >
                        Open →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
