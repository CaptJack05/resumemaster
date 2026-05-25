import { auth } from "@/auth";
import Link from "next/link";
import { loadUserProfile } from "@/lib/profile/load-user-profile";
import { redirect } from "next/navigation";
import { PersonalForm } from "./personal-form";

export default async function PersonalPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const profile = await loadUserProfile(session.user.id);
  if (!profile) redirect("/login");

  const p = profile.personalInfo;

  return (
    <div className="pt-2">
      <Link href="/profile" className="text-sm text-sky-700 hover:underline dark:text-sky-400">
        ← Profile overview
      </Link>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight">Personal & summary</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        Tip: use plain text; avoid tables for ATS. The AI will tailor this summary to each job.
      </p>
      <PersonalForm
        email={profile.email}
        initial={{
          fullName: profile.name ?? "",
          phone: p?.phone ?? "",
          locationCity: p?.locationCity ?? "",
          locationState: p?.locationState ?? "",
          linkedinUrl: p?.linkedinUrl ?? "",
          githubUrl: p?.githubUrl ?? "",
          portfolioUrl: p?.portfolioUrl ?? "",
          rawSummary: p?.rawSummary ?? "",
        }}
      />
    </div>
  );
}
