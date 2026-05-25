import { z } from "zod";

/* ── Zod schema for the extracted profile ──────────────────── */
export const extractedWorkExperienceSchema = z.object({
  jobTitle:       z.string(),
  company:        z.string(),
  location:       z.string().optional(),
  employmentType: z.string().optional(),
  startDate:      z.string().optional(),
  endDate:        z.string().optional(),
  isCurrent:      z.boolean().default(false),
  bullets:        z.array(z.string()).default([]),
});

export const extractedSkillSchema = z.object({
  name:     z.string(),
  category: z.enum(["languages", "frameworks", "tools", "databases", "cloud", "other"]).default("other"),
});

export const extractedProjectSchema = z.object({
  name:        z.string(),
  description: z.string().optional(),
  techStack:   z.array(z.string()).default([]),
  githubUrl:   z.string().optional(),
  liveUrl:     z.string().optional(),
  impact:      z.string().optional(),
});

export const extractedEducationSchema = z.object({
  degree:          z.string(),
  major:           z.string().optional(),
  institution:     z.string(),
  graduationYear:  z.number().int().optional(),
  gpa:             z.number().optional(),
  relevantCourses: z.array(z.string()).default([]),
});

export const extractedCertificationSchema = z.object({
  name:   z.string(),
  issuer: z.string().optional(),
  year:   z.number().int().optional(),
});

export const extractedAchievementSchema = z.object({
  description: z.string(),
});

export const extractedPersonalInfoSchema = z.object({
  name:          z.string().optional(),
  email:         z.string().optional(),
  phone:         z.string().optional(),
  locationCity:  z.string().optional(),
  locationState: z.string().optional(),
  linkedinUrl:   z.string().optional(),
  githubUrl:     z.string().optional(),
  portfolioUrl:  z.string().optional(),
  rawSummary:    z.string().optional(),
});

export const extractedProfileSchema = z.object({
  personalInfo:    extractedPersonalInfoSchema,
  workExperiences: z.array(extractedWorkExperienceSchema).default([]),
  skills:          z.array(extractedSkillSchema).default([]),
  projects:        z.array(extractedProjectSchema).default([]),
  educations:      z.array(extractedEducationSchema).default([]),
  certifications:  z.array(extractedCertificationSchema).default([]),
  achievements:    z.array(extractedAchievementSchema).default([]),
});

export type ExtractedProfile        = z.infer<typeof extractedProfileSchema>;
export type ExtractedPersonalInfo   = z.infer<typeof extractedPersonalInfoSchema>;
export type ExtractedWorkExperience = z.infer<typeof extractedWorkExperienceSchema>;
export type ExtractedSkill          = z.infer<typeof extractedSkillSchema>;
export type ExtractedProject        = z.infer<typeof extractedProjectSchema>;
export type ExtractedEducation      = z.infer<typeof extractedEducationSchema>;
export type ExtractedCertification  = z.infer<typeof extractedCertificationSchema>;
export type ExtractedAchievement    = z.infer<typeof extractedAchievementSchema>;
