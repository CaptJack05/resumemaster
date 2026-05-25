import { auth } from "@/auth";
import Link from "next/link";
import { loadUserProfile } from "@/lib/profile/load-user-profile";
import { redirect } from "next/navigation";
import { SkillsForm, type SkillRow } from "./skills-form";

export default async function SkillsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const profile = await loadUserProfile(session.user.id);
  if (!profile) redirect("/login");

  const initial: SkillRow[] = profile.skills.map((s) => ({
    name: s.name,
    category: s.category as SkillRow["category"],
  }));

  return (
    <div className="pt-2">
      <Link href="/profile" className="text-sm text-sky-700 hover:underline dark:text-sky-400">
        ← Profile overview
      </Link>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight">Skills</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        Group skills so the AI can surface the right ones for each job.
      </p>
      <SkillsForm initial={initial} />
    </div>
  );
}
