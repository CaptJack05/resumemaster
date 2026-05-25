import { auth } from "@/auth";
import { generateResume } from "@/lib/ai/generate-resume";
import { prisma } from "@/lib/prisma";
import { canGenerateFree, canSaveResumeFree, withResetMonthlyGenerations } from "@/lib/quotas";
import { formatProfileForPrompt } from "@/lib/profile/format-for-prompt";
import { generateRequestSchema } from "@/lib/validations/generate";
import { NextResponse } from "next/server";
import { z } from "zod";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = generateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const userId = session.user.id;

  try {
    let user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    const { user: normalized, reset } = withResetMonthlyGenerations(user);
    if (reset) {
      user = await prisma.user.update({
        where: { id: userId },
        data: {
          generationsThisMonth: 0,
          monthResetAt: new Date(),
        },
      });
    } else {
      user = normalized;
    }

    if (!canGenerateFree(user)) {
      return NextResponse.json(
        {
          error: "Monthly generation limit reached. Upgrade or wait until next month.",
          code: "QUOTA_GENERATION",
        },
        { status: 402 },
      );
    }

    const savedCount = await prisma.resume.count({ where: { userId } });
    if (!canSaveResumeFree(savedCount, user)) {
      return NextResponse.json(
        {
          error: "Saved resume limit reached. Delete an old resume or upgrade.",
          code: "QUOTA_SAVED",
        },
        { status: 402 },
      );
    }

    const master = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        personalInfo: true,
        workExperiences: { orderBy: { displayOrder: "asc" } },
        skills: true,
        projects: { orderBy: { displayOrder: "asc" } },
        educations: true,
        certifications: true,
        achievements: { orderBy: { displayOrder: "asc" } },
      },
    });

    if (!master) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (parsed.data.included_experience) {
      master.workExperiences = parsed.data.included_experience
        .map((id) => master.workExperiences.find((w) => w.id === id))
        .filter((w): w is NonNullable<typeof w> => !!w);
    }
    if (parsed.data.included_skills) {
      master.skills = parsed.data.included_skills
        .map((id) => master.skills.find((s) => s.id === id))
        .filter((s): s is NonNullable<typeof s> => !!s);
    }
    if (parsed.data.included_projects) {
      master.projects = parsed.data.included_projects
        .map((id) => master.projects.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => !!p);
    }
    if (parsed.data.included_education) {
      master.educations = parsed.data.included_education
        .map((id) => master.educations.find((e) => e.id === id))
        .filter((e): e is NonNullable<typeof e> => !!e);
    }

    const profileJson = formatProfileForPrompt(master);

    const result = await generateResume({
      jobDescription: parsed.data.job_description,
      templateId: parsed.data.template_id,
      accentColor: parsed.data.accent_color,
      pageLength: parsed.data.page_length,
      userName: master.name,
      userEmail: master.email,
      profileJson,
    });

    const resume = await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: { generationsThisMonth: { increment: 1 } },
      });

      return tx.resume.create({
        data: {
          userId,
          jobTitle: parsed.data.job_title?.trim() || null,
          companyName: parsed.data.company_name?.trim() || null,
          jobDescription: parsed.data.job_description,
          templateId: parsed.data.template_id,
          accentColor: parsed.data.accent_color,
          pageLengthPref: parsed.data.page_length,
          resumeHtml: result.resume_html,
          atsScore: result.ats_score,
          keywordsMatched: result.keywords_matched,
          keywordsMissing: result.keywords_missing,
          suggestions: result.suggestions,
          contentExcluded: result.content_excluded,
          sectionsIncluded: result.sections_included,
        },
      });
    });

    return NextResponse.json({
      resume_id: resume.id,
      resume_html: result.resume_html,
      ats_score: result.ats_score,
      keywords_matched: result.keywords_matched,
      keywords_missing: result.keywords_missing,
      suggestions: result.suggestions,
      content_excluded: result.content_excluded,
      sections_included: result.sections_included,
      mock: !process.env.ANTHROPIC_API_KEY,
    });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.flatten() }, { status: 400 });
    }
    console.error(e);
    const message = e instanceof Error ? e.message : "Generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
