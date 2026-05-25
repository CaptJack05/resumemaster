import { z } from "zod";

/** POST /api/generate — request body (versioned for API evolution). */
export const generateRequestSchema = z.object({
  job_description: z.string().min(20, "Paste a fuller job description (at least 20 characters)."),
  template_id: z.enum([
    "classic-minimal",
    "tech-focused",
    "modern-clean",
    "executive-formal",
    "fresh-graduate",
  ]),
  accent_color: z
    .string()
    .optional()
    .transform((s) => (s?.trim() ? s.trim() : "#000000"))
    .pipe(
      z.string().regex(/^#([0-9A-Fa-f]{6})$/, "Accent must be a hex color like #2563eb."),
    ),
  page_length: z.enum(["auto", "1", "2"]).default("auto"),
  job_title: z.string().max(200).optional(),
  company_name: z.string().max(200).optional(),
  included_projects: z.array(z.string()).optional(),
  included_skills: z.array(z.string()).optional(),
  included_experience: z.array(z.string()).optional(),
  included_education: z.array(z.string()).optional(),
});

export type GenerateRequest = z.infer<typeof generateRequestSchema>;

/** Normalized AI / mock output before persistence. */
export const generateResultSchema = z.object({
  resume_html: z.string().min(1),
  ats_score: z.number().int().min(0).max(100),
  keywords_matched: z.array(z.string()),
  keywords_missing: z.array(z.string()),
  suggestions: z.array(z.string()),
  content_excluded: z.array(
    z.object({
      section: z.string(),
      reason: z.string(),
    }),
  ),
  sections_included: z.array(z.string()),
});

export type GenerateResult = z.infer<typeof generateResultSchema>;
