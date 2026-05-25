import { mockGenerateResume } from "@/lib/ai/mock-generate";
import { generateResultSchema, type GenerateResult } from "@/lib/validations/generate";

type Input = {
  jobDescription: string;
  templateId: string;
  accentColor: string;
  pageLength: string;
  userName: string | null;
  userEmail: string | null;
  /** Serialized master profile for real AI — optional for mock */
  profileJson?: string;
};

/**
 * Zero-cost default: mock output when ANTHROPIC_API_KEY is unset.
 * Production: Claude returns strict JSON; we validate with Zod before saving.
 */
export async function generateResume(input: Input): Promise<GenerateResult> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key?.trim()) {
    return mockGenerateResume(input);
  }

  const body = {
    model: process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-20250514",
    max_tokens: 8000,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user" as const,
        content: buildUserPrompt(input),
      },
    ],
  };

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "anthropic-version": "2023-06-01",
      "x-api-key": key,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Anthropic API error ${res.status}: ${errText.slice(0, 500)}`);
  }

  const data = (await res.json()) as {
    content?: { type: string; text?: string }[];
  };
  const text = data.content?.find((c) => c.type === "text")?.text ?? "";
  const parsed = parseJsonLoose(text);
  return generateResultSchema.parse(parsed);
}

const SYSTEM_PROMPT = `You are an expert resume writer and ATS-aware formatter.
Return ONLY valid JSON (no markdown fences) with this exact shape:
{
  "resume_html": string (full HTML document, print-friendly CSS inline or in <style>, no external URLs),
  "ats_score": number 0-100 (estimate keyword + structure fit),
  "keywords_matched": string[],
  "keywords_missing": string[],
  "suggestions": string[] (3-4 items),
  "content_excluded": { "section": string, "reason": string }[],
  "sections_included": string[]
}
Rules: Use standard section headings. No layout tables. No images in body. Single-column or simple two-column.`;

function buildUserPrompt(input: Input): string {
  return [
    `Template: ${input.templateId}`,
    `Accent color: ${input.accentColor}`,
    `Page length preference: ${input.pageLength}`,
    "Master profile (JSON):",
    input.profileJson ?? "{}",
    "Job description:",
    input.jobDescription,
  ].join("\n\n");
}

function parseJsonLoose(text: string): unknown {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }
    throw new Error("Model did not return parseable JSON");
  }
}
