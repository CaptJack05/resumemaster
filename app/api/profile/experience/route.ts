import { auth } from "@/auth";
import { parseOptionalDate } from "@/lib/profile/dates";
import { prisma } from "@/lib/prisma";
import { workPutSchema } from "@/lib/validations/profile";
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

  const parsed = workPutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const userId = session.user.id;
  const { items } = parsed.data;

  await prisma.$transaction(async (tx) => {
    await tx.workExperience.deleteMany({ where: { userId } });
    if (items.length === 0) return;
    await tx.workExperience.createMany({
      data: items.map((i, idx) => ({
        userId,
        jobTitle: i.jobTitle.trim(),
        company: i.company.trim(),
        location: n(i.location),
        employmentType: i.employmentType ?? null,
        startDate: parseOptionalDate(i.startDate ?? undefined),
        endDate: parseOptionalDate(i.endDate ?? undefined),
        isCurrent: i.isCurrent,
        bullets: i.bullets,
        displayOrder: i.displayOrder ?? idx,
      })),
    });
  });

  return NextResponse.json({ ok: true });
}
