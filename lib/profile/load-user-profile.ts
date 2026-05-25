import { prisma } from "@/lib/prisma";

export async function loadUserProfile(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    include: {
      personalInfo: true,
      workExperiences: { orderBy: { displayOrder: "asc" } },
      skills: { orderBy: [{ category: "asc" }, { name: "asc" }] },
      projects: { orderBy: { displayOrder: "asc" } },
      educations: true,
      certifications: true,
      achievements: { orderBy: { displayOrder: "asc" } },
    },
  });
}
