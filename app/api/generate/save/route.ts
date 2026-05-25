import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { canGenerateFree, canSaveResumeFree, withResetMonthlyGenerations } from "@/lib/quotas";
import { generateRequestSchema, generateResultSchema } from "@/lib/validations/generate";
import { NextResponse } from "next/server";

const saveRequestSchema = generateRequestSchema.extend({
  result: generateResultSchema,
});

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

  const parsed = saveRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const userId = session.user.id;
  const { result } = parsed.data;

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

    const resume = await prisma.$transaction(async (tx) => {
      // Increment monthly generations
      await tx.user.update({
        where: { id: userId },
        data: { generationsThisMonth: { increment: 1 } },
      });

      // Save tailored resume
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
      success: true,
      resume_id: resume.id,
    });
  } catch (e) {
    console.error("[save-generated]", e);
    const message = e instanceof Error ? e.message : "Failed to save tailored resume";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
