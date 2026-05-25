import { auth } from "@/auth";
import { Sidebar } from "@/components/layout/sidebar";
import { TopBar } from "@/components/layout/top-bar";
import { ToastContainer } from "@/components/ui/toast";
import { redirect } from "next/navigation";

export default async function AppShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const userName  = session.user.name  ?? null;
  const userEmail = session.user.email ?? null;

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--surface-0)]">
      {/* ── Sidebar ──────────────────────────────────────── */}
      <div
        className="hidden w-56 shrink-0 flex-col border-r p-4 md:flex"
        style={{ borderColor: "var(--border)", background: "var(--surface-1)" }}
      >
        <Sidebar userName={userName} userEmail={userEmail} />
      </div>

      {/* ── Main content ─────────────────────────────────── */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar userName={userName} />
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-5xl px-4 py-8 md:px-8 animate-fade-in">
            {children}
          </div>
        </main>
      </div>

      <ToastContainer />
    </div>
  );
}
