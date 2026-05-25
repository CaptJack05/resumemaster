import { GenerateForm } from "./generate-form";

export const metadata = { title: "Generate Resume" };

export default function GeneratePage() {
  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          Generate Resume
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Paste a job description and we&apos;ll tailor your master profile into a polished, ATS-ready resume.
        </p>
      </div>
      <GenerateForm />
    </div>
  );
}
