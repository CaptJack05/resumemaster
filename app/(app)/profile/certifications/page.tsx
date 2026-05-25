import { auth } from "@/auth";
import Link from "next/link";
import { loadUserProfile } from "@/lib/profile/load-user-profile";
import { redirect } from "next/navigation";
import { CertificationsForm, type CertRow } from "./certifications-form";

export default async function CertificationsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const profile = await loadUserProfile(session.user.id);
  if (!profile) redirect("/login");

  const initial: CertRow[] = profile.certifications.map((c) => ({
    name: c.name,
    issuer: c.issuer ?? "",
    year: c.year != null ? String(c.year) : "",
  }));

  return (
    <div className="pt-2">
      <Link href="/profile" className="text-sm text-sky-700 hover:underline dark:text-sky-400">
        ← Profile overview
      </Link>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight">Certifications</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        Professional certifications and licenses.
      </p>
      <CertificationsForm initial={initial} />
    </div>
  );
}
