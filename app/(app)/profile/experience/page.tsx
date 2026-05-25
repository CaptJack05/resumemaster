import { auth } from "@/auth";
import Link from "next/link";
import { loadUserProfile } from "@/lib/profile/load-user-profile";
import { redirect } from "next/navigation";
import { ExperienceForm, type ExperienceRow } from "./experience-form";

function bulletsToText(bullets: unknown): string {
  if (Array.isArray(bullets)) {
    return bullets.map((b) => String(b)).join("\n");
  }
  return "";
}

function fmt(d: Date | null): string {
  if (!d) return "";
  return d.toISOString().slice(0, 10);
}

export default async function ExperiencePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const profile = await loadUserProfile(session.user.id);
  if (!profile) redirect("/login");

  const initial: ExperienceRow[] = profile.workExperiences.map((w) => ({
    jobTitle: w.jobTitle,
    company: w.company,
    location: w.location ?? "",
    employmentType: w.employmentType ?? "full-time",
    startDate: fmt(w.startDate),
    endDate: fmt(w.endDate),
    isCurrent: w.isCurrent,
    bulletsText: bulletsToText(w.bullets),
    displayOrder: w.displayOrder,
  }));

  return (
    <div className="pt-2">
      <Link href="/profile" className="text-sm text-sky-700 hover:underline dark:text-sky-400">
        ← Profile overview
      </Link>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight">Work experience</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        List roles in reverse-chronological order (most recent first). Use action verbs and metrics in bullets.
      </p>
      <ExperienceForm initial={initial} />
    </div>
  );
}
