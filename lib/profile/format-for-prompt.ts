import type { Prisma } from "@prisma/client";

export type MasterProfilePayload = Prisma.UserGetPayload<{
  include: {
    personalInfo: true;
    workExperiences: true;
    skills: true;
    projects: true;
    educations: true;
    certifications: true;
    achievements: true;
  };
}>;

export function formatProfileForPrompt(user: MasterProfilePayload): string {
  const payload = {
    name: user.name,
    email: user.email,
    personal: user.personalInfo,
    experience: user.workExperiences.map((w) => ({
      title: w.jobTitle,
      company: w.company,
      location: w.location,
      employmentType: w.employmentType,
      start: w.startDate,
      end: w.endDate,
      current: w.isCurrent,
      bullets: w.bullets,
    })),
    skills: user.skills,
    projects: user.projects,
    education: user.educations,
    certifications: user.certifications,
    achievements: user.achievements,
  };
  return JSON.stringify(payload, null, 2);
}
