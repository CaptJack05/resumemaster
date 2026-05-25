import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { projectsPutSchema } from "@/lib/validations/profile";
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

  const parsed = projectsPutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const userId = session.user.id;
  const { items } = parsed.data;

  await prisma.$transaction(async (tx) => {
    await tx.project.deleteMany({ where: { userId } });
    if (items.length === 0) return;
    await tx.project.createMany({
      data: items.map((i, idx) => ({
        userId,
        name: i.name.trim(),
        description: n(i.description),
        techStack: i.techStack,
        githubUrl: n(i.githubUrl),
        liveUrl: n(i.liveUrl),
        impact: n(i.impact),
        displayOrder: i.displayOrder ?? idx,
      })),
    });
  });

  return NextResponse.json({ ok: true });
}
