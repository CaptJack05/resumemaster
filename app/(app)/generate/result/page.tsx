import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import { ResumePreviewClient } from "./resume-preview-client";

type Props = { searchParams: Promise<{ id?: string }> };

export const metadata = { title: "Resume Preview" };

export default async function GenerateResultPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const { id } = await searchParams;
  if (!id) notFound();

  const resume = await prisma.resume.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!resume) notFound();

  return <ResumePreviewClient resume={resume} />;
}
