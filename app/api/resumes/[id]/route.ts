import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = params;

  const resume = await prisma.resume.findFirst({
    where: { id, userId: session.user.id },
  });

  if (!resume) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ resume });
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const updateSchema = z.object({
    applicationStatus: z.enum(["saved", "applied", "interviewing", "offered", "rejected"]).optional(),
    notes: z.string().optional(),
    resumeHtml: z.string().optional(),
    jobTitle: z.string().optional(),
    companyName: z.string().optional(),
    atsScore: z.number().int().min(0).max(100).optional(),
    keywordsMatched: z.array(z.string()).optional(),
    keywordsMissing: z.array(z.string()).optional(),
    suggestions: z.array(z.string()).optional(),
    contentExcluded: z.any().optional(),
    sectionsIncluded: z.array(z.string()).optional(),
  });

  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const resume = await prisma.resume.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!resume) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const updated = await prisma.resume.update({
      where: { id },
      data: parsed.data,
    });

    return NextResponse.json({ success: true, resume: updated });
  } catch (e) {
    console.error("[patch-resume]", e);
    return NextResponse.json({ error: "Failed to update resume" }, { status: 500 });
  }
}
