import { ImportWizard } from "./import-wizard";
import Link from "next/link";

export const metadata = { title: "Import Resume" };

export default function ImportResumePage() {
  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div>
        <Link
          href="/profile"
          className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)] hover:text-brand-500 transition"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 5l-7 7 7 7"/>
          </svg>
          Back to profile
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          Import from existing resume
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Upload your current resume and AI will extract all your details into your master profile. You can review and edit everything before saving.
        </p>
      </div>

      <ImportWizard />
    </div>
  );
}
