import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { createResumeStream } from "@/lib/ai/stream-generate";
import { formatProfileForPrompt } from "@/lib/profile/format-for-prompt";
import { canGenerateFree, canSaveResumeFree, withResetMonthlyGenerations } from "@/lib/quotas";
import { generateRequestSchema } from "@/lib/validations/generate";
import { NextResponse } from "next/server";

export const maxDuration = 120; // 2 minutes max duration for streaming responses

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

    const stream = createResumeStream({
      jobDescription: parsed.data.job_description,
      templateId: parsed.data.template_id,
      accentColor: parsed.data.accent_color,
      pageLength: parsed.data.page_length,
      userName: master.name,
      userEmail: master.email,
      profileJson,
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        "Connection": "keep-alive",
      },
    });
  } catch (e) {
    console.error("[generate-stream]", e);
    const message = e instanceof Error ? e.message : "Stream start failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
