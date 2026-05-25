import Link from "next/link";

const features = [
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <line x1="16" y1="13" x2="8" y2="13"/>
        <line x1="16" y1="17" x2="8" y2="17"/>
      </svg>
    ),
    title: "One master profile",
    body: "Add your experience, skills, projects, and education once. Every generated resume pulls from this structured store — no more copy-paste.",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
      </svg>
    ),
    title: "AI-tailored in seconds",
    body: "Paste a job description and get a fully tailored, ATS-optimized resume with keyword analysis and improvement suggestions.",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
      </svg>
    ),
    title: "ATS score analytics",
    body: "See your keyword match rate, missing skills, and actionable suggestions. Know your chances before you hit submit.",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>
      </svg>
    ),
    title: "Multiple templates",
    body: "Classic, tech-focused, executive, and fresh-graduate layouts. Accent colors and page length controls built in.",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
      </svg>
    ),
    title: "Free-tier generous limits",
    body: "5 AI generations per month and 3 saved resumes — completely free. Upgrade to Pro for unlimited when you are ready.",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/>
      </svg>
    ),
    title: "Track every application",
    body: "Update the status of each resume from saved → applied → interviewing → offered. Your job search, organised.",
  },
];

const steps = [
  {
    num: "01",
    title: "Build your master profile",
    body: "Fill in your experience, education, skills, and projects once. It is your permanent career database.",
  },
  {
    num: "02",
    title: "Paste a job description",
    body: "Drop any job posting into the generator. Our AI reads the requirements and selects the best matching content.",
  },
  {
    num: "03",
    title: "Download your tailored resume",
    body: "Get a polished HTML resume with ATS score, keyword analysis, and improvement tips in under 10 seconds.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[var(--surface-0)]">
      {/* ── Hero gradient ─────────────────────────────────── */}
      <div
        className="pointer-events-none fixed inset-0 -z-10"
        style={{ background: "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(99,102,241,0.12) 0%, transparent 70%)" }}
      />

      {/* ── Navigation ───────────────────────────────────── */}
      <header className="glass sticky top-0 z-30 border-b" style={{ borderColor: "var(--border)" }}>
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-brand-600 to-violet-600">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
            </div>
            <span className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
              Resume Master<span className="gradient-text">·AI</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-xl px-3.5 py-2 text-sm font-medium text-[var(--text-secondary)] transition hover:bg-[var(--surface-2)] hover:text-[var(--text-primary)]"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-brand-700 hover:shadow-md active:scale-[0.98]"
            >
              Get started free
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* ── Hero ─────────────────────────────────────────── */}
        <section className="mx-auto max-w-4xl px-4 pb-20 pt-24 text-center">
          {/* Pill badge */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border bg-[var(--surface-1)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)]" style={{ borderColor: "var(--border)" }}>
            <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            ATS-optimised · AI-powered · Free to start
          </div>

          <h1 className="text-balance text-5xl font-bold tracking-tight text-[var(--text-primary)] sm:text-6xl lg:text-7xl">
            One profile.{" "}
            <span className="gradient-text">Unlimited</span>{" "}
            tailored resumes.
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-[var(--text-secondary)] text-balance">
            Stop rewriting your resume from scratch for every job. Build your master career profile once,
            paste a job description, and get a perfectly tailored, ATS-ready resume in seconds.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link
              href="/signup"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-600 px-8 text-base font-semibold text-white shadow-md transition hover:bg-brand-700 hover:shadow-lg active:scale-[0.98]"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 5v14M5 12h14"/>
              </svg>
              Create free account
            </Link>
            <Link
              href="/login"
              className="inline-flex h-12 items-center justify-center rounded-xl border px-8 text-base font-medium text-[var(--text-primary)] transition hover:bg-[var(--surface-2)]"
              style={{ borderColor: "var(--border)" }}
            >
              Sign in
            </Link>
          </div>

          {/* Trust line */}
          <p className="mt-8 text-xs text-[var(--text-muted)]">
            No credit card required · 5 free generations / month · Works with Claude &amp; Gemini
          </p>
        </section>

        {/* ── How it works ──────────────────────────────────── */}
        <section className="border-y py-20" style={{ borderColor: "var(--border)", background: "var(--surface-1)" }}>
          <div className="mx-auto max-w-5xl px-4">
            <p className="text-center text-xs font-semibold uppercase tracking-widest text-brand-500">
              How it works
            </p>
            <h2 className="mt-3 text-center text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              From profile to hired — in 3 steps
            </h2>
            <div className="mt-14 grid gap-8 sm:grid-cols-3">
              {steps.map((step, i) => (
                <div key={step.num} className="relative animate-fade-in" style={{ animationDelay: `${i * 100}ms` }}>
                  {i < steps.length - 1 && (
                    <div className="absolute left-full top-5 hidden h-px w-8 -translate-x-4 bg-[var(--border)] sm:block" />
                  )}
                  <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-violet-600 text-sm font-bold text-white shadow-sm">
                    {step.num}
                  </div>
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Features grid ─────────────────────────────────── */}
        <section className="py-24">
          <div className="mx-auto max-w-5xl px-4">
            <p className="text-center text-xs font-semibold uppercase tracking-widest text-brand-500">
              Everything you need
            </p>
            <h2 className="mt-3 text-center text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              Built for serious job seekers
            </h2>
            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((f, i) => (
                <div
                  key={f.title}
                  className="card animate-fade-in"
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface-2)] text-brand-500">
                    {f.icon}
                  </div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{f.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA banner ────────────────────────────────────── */}
        <section className="border-t pb-24 pt-16" style={{ borderColor: "var(--border)" }}>
          <div className="mx-auto max-w-2xl px-4 text-center">
            <div className="inline-flex items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-violet-600 p-0.5 shadow-lg">
              <div className="rounded-[14px] bg-[var(--surface-0)] px-10 py-10">
                <h2 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                  Ready to land that job?
                </h2>
                <p className="mt-3 text-[var(--text-secondary)]">
                  Create your free account and generate your first tailored resume in under a minute.
                </p>
                <Link
                  href="/signup"
                  className="mt-8 inline-flex h-12 items-center justify-center rounded-xl bg-gradient-to-r from-brand-600 to-violet-600 px-8 text-base font-semibold text-white shadow-md transition hover:opacity-90 hover:shadow-lg active:scale-[0.98]"
                >
                  Start for free — no card needed
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ── Footer ────────────────────────────────────────── */}
      <footer className="border-t py-8" style={{ borderColor: "var(--border)" }}>
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 text-xs text-[var(--text-muted)] sm:flex-row">
          <span>© 2025 Resume Master·AI — Built with Next.js &amp; AI</span>
          <div className="flex gap-6">
            <Link href="/login"  className="hover:text-[var(--text-primary)] transition">Sign in</Link>
            <Link href="/signup" className="hover:text-[var(--text-primary)] transition">Sign up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
