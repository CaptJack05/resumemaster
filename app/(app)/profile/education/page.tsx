import { auth } from "@/auth";
import Link from "next/link";
import { loadUserProfile } from "@/lib/profile/load-user-profile";
import { redirect } from "next/navigation";
import { EducationForm, type EduRow } from "./education-form";

function coursesToText(courses: unknown): string {
  if (Array.isArray(courses)) return courses.map(String).join("\n");
  return "";
}

export default async function EducationPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const profile = await loadUserProfile(session.user.id);
  if (!profile) redirect("/login");

  const initial: EduRow[] = profile.educations.map((e) => ({
    degree: e.degree,
    major: e.major ?? "",
    institution: e.institution,
    graduationYear: e.graduationYear != null ? String(e.graduationYear) : "",
    gpa: e.gpa != null ? String(e.gpa) : "",
    coursesText: coursesToText(e.relevantCourses),
  }));

  return (
    <div className="pt-2">
      <Link href="/profile" className="text-sm text-sky-700 hover:underline dark:text-sky-400">
        ← Profile overview
      </Link>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight">Education</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        Add coursework that supports roles you target.
      </p>
      <EducationForm initial={initial} />
    </div>
  );
}
