import { auth } from "@/auth";
import Link from "next/link";
import { loadUserProfile } from "@/lib/profile/load-user-profile";
import { redirect } from "next/navigation";
import { ProjectsForm, type ProjectRow } from "./projects-form";

function techToString(tech: unknown): string {
  if (Array.isArray(tech)) return tech.map(String).join(", ");
  return "";
}

export default async function ProjectsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const profile = await loadUserProfile(session.user.id);
  if (!profile) redirect("/login");

  const initial: ProjectRow[] = profile.projects.map((p) => ({
    name: p.name,
    description: p.description ?? "",
    techStack: techToString(p.techStack),
    githubUrl: p.githubUrl ?? "",
    liveUrl: p.liveUrl ?? "",
    impact: p.impact ?? "",
  }));

  return (
    <div className="pt-2">
      <Link href="/profile" className="text-sm text-sky-700 hover:underline dark:text-sky-400">
        ← Profile overview
      </Link>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight">Projects</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        Highlight measurable impact and stack — the AI will pick the most relevant projects per role.
      </p>
      <ProjectsForm initial={initial} />
    </div>
  );
}
