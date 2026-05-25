import { z } from "zod";

export const skillCategorySchema = z.enum([
  "languages",
  "frameworks",
  "tools",
  "databases",
  "cloud",
  "other",
]);

const optionalHttpUrl = z
  .string()
  .max(500)
  .optional()
  .nullable()
  .superRefine((val, ctx) => {
    if (!val?.trim()) return;
    try {
      new URL(val.trim());
    } catch {
      ctx.addIssue({ code: "custom", message: "Invalid URL" });
    }
  });

export const personalPutSchema = z.object({
  fullName: z.string().min(1).max(120),
  phone: z.string().max(80).optional().nullable(),
  locationCity: z.string().max(120).optional().nullable(),
  locationState: z.string().max(120).optional().nullable(),
  linkedinUrl: optionalHttpUrl,
  githubUrl: optionalHttpUrl,
  portfolioUrl: optionalHttpUrl,
  rawSummary: z.string().max(8000).optional().nullable(),
});

export const workItemSchema = z.object({
  jobTitle: z.string().min(1).max(200),
  company: z.string().min(1).max(200),
  location: z.string().max(200).optional().nullable(),
  employmentType: z
    .enum(["full-time", "part-time", "contract", "internship"])
    .optional()
    .nullable(),
  startDate: z.string().optional().nullable(),
  endDate: z.string().optional().nullable(),
  isCurrent: z.boolean().default(false),
  bullets: z.array(z.string().max(2000)).default([]),
  displayOrder: z.number().int().min(0).default(0),
});

export const workPutSchema = z.object({
  items: z.array(workItemSchema).max(25),
});

export const skillItemSchema = z.object({
  name: z.string().min(1).max(120),
  category: skillCategorySchema,
});

export const skillsPutSchema = z.object({
  items: z.array(skillItemSchema).max(200),
});

const optionalProjectUrl = z
  .string()
  .max(500)
  .optional()
  .nullable()
  .superRefine((val, ctx) => {
    if (!val?.trim()) return;
    try {
      new URL(val.trim());
    } catch {
      ctx.addIssue({ code: "custom", message: "Invalid URL" });
    }
  });

export const projectItemSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(4000).optional().nullable(),
  techStack: z.array(z.string().max(80)).max(40).default([]),
  githubUrl: optionalProjectUrl,
  liveUrl: optionalProjectUrl,
  impact: z.string().max(2000).optional().nullable(),
  displayOrder: z.number().int().min(0).default(0),
});

export const projectsPutSchema = z.object({
  items: z.array(projectItemSchema).max(30),
});

export const educationItemSchema = z.object({
  degree: z.string().min(1).max(200),
  major: z.string().max(200).optional().nullable(),
  institution: z.string().min(1).max(200),
  graduationYear: z.number().int().min(1950).max(2100).optional().nullable(),
  gpa: z.number().min(0).max(5).optional().nullable(),
  relevantCourses: z.array(z.string().max(120)).max(40).default([]),
});

export const educationPutSchema = z.object({
  items: z.array(educationItemSchema).max(20),
});

export const certificationItemSchema = z.object({
  name: z.string().min(1).max(200),
  issuer: z.string().max(200).optional().nullable(),
  year: z.number().int().min(1950).max(2100).optional().nullable(),
});

export const certificationsPutSchema = z.object({
  items: z.array(certificationItemSchema).max(40),
});

export const achievementItemSchema = z.object({
  description: z.string().min(1).max(2000),
  displayOrder: z.number().int().min(0).default(0),
});

export const achievementsPutSchema = z.object({
  items: z.array(achievementItemSchema).max(50),
});
