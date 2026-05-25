import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { personalPutSchema } from "@/lib/validations/profile";
import { NextResponse } from "next/server";

function n(s: string | null | undefined): string | null {
  const t = s?.trim();
  return t ? t : null;
}

export async function PUT(req: Request) {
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

  const parsed = personalPutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const userId = session.user.id;
  const d = parsed.data;

  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: { name: d.fullName.trim() },
    }),
    prisma.personalInfo.upsert({
      where: { userId },
      create: {
        userId,
        phone: n(d.phone),
        locationCity: n(d.locationCity),
        locationState: n(d.locationState),
        linkedinUrl: n(d.linkedinUrl),
        githubUrl: n(d.githubUrl),
        portfolioUrl: n(d.portfolioUrl),
        rawSummary: n(d.rawSummary),
      },
      update: {
        phone: n(d.phone),
        locationCity: n(d.locationCity),
        locationState: n(d.locationState),
        linkedinUrl: n(d.linkedinUrl),
        githubUrl: n(d.githubUrl),
        portfolioUrl: n(d.portfolioUrl),
        rawSummary: n(d.rawSummary),
      },
    }),
  ]);

  return NextResponse.json({ ok: true });
}
