import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { skillsPutSchema } from "@/lib/validations/profile";
import { NextResponse } from "next/server";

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

  const parsed = skillsPutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const userId = session.user.id;
  const { items } = parsed.data;

  await prisma.$transaction(async (tx) => {
    await tx.skill.deleteMany({ where: { userId } });
    if (items.length === 0) return;
    await tx.skill.createMany({
      data: items.map((i) => ({
        userId,
        name: i.name.trim(),
        category: i.category,
      })),
    });
  });

  return NextResponse.json({ ok: true });
}
