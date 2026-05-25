import type { GenerateResult } from "@/lib/validations/generate";

/** Deterministic mock — no API cost; use when ANTHROPIC_API_KEY is unset. */
export function mockGenerateResume(input: {
  jobDescription: string;
  templateId: string;
  accentColor: string;
  pageLength: string;
  userName: string | null;
  userEmail: string | null;
}): GenerateResult {
  const jd = input.jobDescription.toLowerCase();
  const keywords = ["team", "experience", "skills", "communication", "leadership"].filter((k) =>
    jd.includes(k),
  );
  const missing = ["certification", "aws", "kubernetes"].filter((k) => jd.includes(k));

  const name = input.userName ?? "Your Name";
  const email = input.userEmail ?? "email@example.com";

  const resume_html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${name} — Resume</title>
<style>
  :root { --accent: ${input.accentColor}; }
  body { font-family: system-ui, Segoe UI, Roboto, sans-serif; margin: 0; padding: 2rem; color: #111; line-height: 1.45; }
  h1 { font-size: 1.75rem; margin: 0 0 0.25rem; color: var(--accent); }
  .meta { font-size: 0.9rem; color: #444; margin-bottom: 1.25rem; }
  h2 { font-size: 1rem; text-transform: uppercase; letter-spacing: 0.06em; border-bottom: 1px solid #ddd; padding-bottom: 0.25rem; margin: 1.25rem 0 0.5rem; }
  ul { margin: 0; padding-left: 1.1rem; }
  .tag { font-size: 0.75rem; color: #666; } 
  .mock-banner { background: #fef3c7; border: 1px solid #f59e0b; padding: 0.5rem 0.75rem; margin-bottom: 1rem; font-size: 0.85rem; }
</style>
</head>
<body>
  <div class="mock-banner"><strong>Mock mode:</strong> Add <code>ANTHROPIC_API_KEY</code> for real AI output. Template: <code>${input.templateId}</code> · Pages: ${input.pageLength}</div>
  <h1>${escapeHtml(name)}</h1>
  <div class="meta">${escapeHtml(email)} · tailored to pasted job description</div>
  <h2>Professional summary</h2>
  <p>Results-driven professional aligning experience with role requirements extracted from your job description. (Placeholder — replace with Claude-generated copy.)</p>
  <h2>Experience</h2>
  <ul>
    <li>Highlighted achievements and scope matched to keywords found in the JD.</li>
    <li>Quantified impact where your master profile provides metrics.</li>
  </ul>
  <h2>Skills</h2>
  <p class="tag">Keywords detected in JD: ${keywords.length ? keywords.join(", ") : "—"}</p>
</body>
</html>`;

  return {
    resume_html,
    ats_score: Math.min(88, 55 + keywords.length * 6),
    keywords_matched: keywords.length ? keywords : ["role fit", "experience"],
    keywords_missing: missing.length ? missing.map((m) => `${m} (add to profile if applicable)`) : ["specific tools from JD"],
    suggestions: [
      "Add 2–3 measurable bullets per role in your master profile.",
      "Mirror exact tool names from the job description in Skills.",
      "Keep section titles standard (Experience, Education, Skills) for ATS parsers.",
    ],
    content_excluded: [
      { section: "Projects", reason: "Not required for this template length preference" },
    ],
    sections_included: ["summary", "experience", "skills"],
  };
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
