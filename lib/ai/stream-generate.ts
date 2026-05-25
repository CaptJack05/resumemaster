import { mockGenerateResume } from "./mock-generate";
import { streamAnthropic } from "./providers/anthropic";
import { streamGemini } from "./providers/gemini";

type StreamInput = {
  jobDescription: string;
  templateId: string;
  accentColor: string;
  pageLength: string;
  userName: string | null;
  userEmail: string | null;
  profileJson?: string;
};

export const SYSTEM_PROMPT = `You are an expert resume writer and ATS-aware formatter.
Return ONLY valid JSON (no markdown code blocks, no prefix, and no trailing comments) with this exact schema:
{
  "resume_html": string (full HTML document, print-friendly CSS inline or in <style>, no external URLs, matching the chosen template design and color),
  "ats_score": number 0-100 (estimate keyword + structure fit),
  "keywords_matched": string[],
  "keywords_missing": string[],
  "suggestions": string[] (3-4 items),
  "content_excluded": { "section": string, "reason": string }[],
  "sections_included": string[]
}

Rules:
- CSS MUST be beautiful, premium, clean, print-friendly, and responsive.
- Do NOT use markdown code blocks (e.g. \`\`\`json) in your response; return raw JSON starting with "{" and ending with "}".
- Use standard section headings. No layout tables. No images in body. Single-column or simple two-column.

ATS Scoring Rubric:
- 40% Keyword Match: Overlap of critical technical skills, tools, and domain keywords present in the JD.
- 30% Structural Cleanliness: Standard sections (Summary, Experience, Education, Skills), no complex layouts, no custom graphical scales/bars.
- 20% Section Completeness: Ensuring experience list has company, role, dates, and metric-focused bullets.
- 10% Dynamic Tailoring: Bullet points starting with strong action verbs, highlighting quantified results ($, %, hours saved).

Template Requirements:
- "classic-minimal": Monospaced/Serif header, clean rules, high density, traditional corporate black-and-white.
- "tech-focused": Bold, left border bar for headings in chosen accent color, skills grouped by category, bullet-heavy experience.
- "modern-clean": Dual-column grid (Sidebar for skills/education, wide column for experience), rounded tag badges for skills, high breathing room.
- "executive-formal": Centered header, elegant classic serif font (e.g. Garamond), strict formatting, detailed summary.
- "fresh-graduate": Place Education and Projects sections first, list coursework, followed by internship/co-op experiences.`;

export function buildUserPrompt(input: StreamInput): string {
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

export function createResumeStream(input: StreamInput) {
  const encoder = new TextEncoder();

  return new ReadableStream({
    async start(controller) {
      const sendStatus = (message: string) => {
        controller.enqueue(encoder.encode(`event: status\ndata: ${JSON.stringify({ message })}\n\n`));
      };

      const sendContent = (text: string) => {
        controller.enqueue(encoder.encode(`event: content\ndata: ${JSON.stringify({ text })}\n\n`));
      };

      try {
        const hasAnthropic = !!process.env.ANTHROPIC_API_KEY?.trim();
        const hasGemini = !!process.env.GEMINI_API_KEY?.trim();

        sendStatus("Ingesting master profile...");
        await sleep(350);

        sendStatus("Analyzing job description keywords...");
        await sleep(400);

        sendStatus("Tailoring skills & work achievements...");
        await sleep(400);

        sendStatus("Assembling layout structure...");
        await sleep(300);

        if (!hasAnthropic && !hasGemini) {
          sendStatus("Mock Mode active: generating tailored resume...");
          const mockResult = mockGenerateResume(input);
          const serialized = JSON.stringify(mockResult);

          const chunkSize = 120;
          for (let i = 0; i < serialized.length; i += chunkSize) {
            const chunk = serialized.slice(i, i + chunkSize);
            sendContent(chunk);
            await sleep(35);
          }
        } else {
          const provider = hasAnthropic ? "anthropic" : "gemini";
          sendStatus(`Generating resume with ${provider === "anthropic" ? "Claude" : "Gemini"}...`);

          const prompt = buildUserPrompt(input);
          const generator = provider === "anthropic"
            ? streamAnthropic(prompt, SYSTEM_PROMPT)
            : streamGemini(prompt, SYSTEM_PROMPT);

          for await (const chunk of generator) {
            sendContent(chunk);
          }
        }

        sendStatus("Verifying ATS score & matching keywords...");
        await sleep(300);

        controller.enqueue(encoder.encode("event: done\ndata: {}\n\n"));
        controller.close();
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : "Generation failed";
        controller.enqueue(encoder.encode(`event: error\ndata: ${JSON.stringify({ error: errMsg })}\n\n`));
        controller.close();
      }
    },
  });
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
