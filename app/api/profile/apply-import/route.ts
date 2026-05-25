import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { extractedProfileSchema } from "@/lib/validations/extracted-profile";
import { NextResponse } from "next/server";

/** POST /api/profile/apply-import
 *  Body: ExtractedProfile (after user review/edit)
 *  Merges extracted data into the user's master profile.
 *  Strategy: REPLACE existing sections (user confirmed the data).
 */
export async function POST(req: Request) {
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

  const parsed = extractedProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const userId = session.user.id;
  const data   = parsed.data;

  try {
    await prisma.$transaction(async (tx) => {
      // ── Personal info ─────────────────────────────────
      const pi = data.personalInfo;
      await tx.personalInfo.upsert({
        where:  { userId },
        create: {
          userId,
          phone:         pi.phone        ?? null,
          locationCity:  pi.locationCity  ?? null,
          locationState: pi.locationState ?? null,
          linkedinUrl:   pi.linkedinUrl   ?? null,
          githubUrl:     pi.githubUrl     ?? null,
          portfolioUrl:  pi.portfolioUrl  ?? null,
          rawSummary:    pi.rawSummary    ?? null,
        },
        update: {
          phone:         pi.phone        ?? null,
          locationCity:  pi.locationCity  ?? null,
          locationState: pi.locationState ?? null,
          linkedinUrl:   pi.linkedinUrl   ?? null,
          githubUrl:     pi.githubUrl     ?? null,
          portfolioUrl:  pi.portfolioUrl  ?? null,
          rawSummary:    pi.rawSummary    ?? null,
        },
      });

      // Update user name if extracted
      if (pi.name?.trim()) {
        await tx.user.update({
          where: { id: userId },
          data:  { name: pi.name.trim() },
        });
      }

      // ── Work experiences (replace all) ────────────────
      await tx.workExperience.deleteMany({ where: { userId } });
      for (let i = 0; i < data.workExperiences.length; i++) {
        const w = data.workExperiences[i];
        // Parse date strings to DateTime if possible
        const startDate = w.startDate ? parseDateLoose(w.startDate) : null;
        const endDate   = w.isCurrent ? null : w.endDate ? parseDateLoose(w.endDate) : null;
        await tx.workExperience.create({
          data: {
            userId,
            jobTitle:       w.jobTitle,
            company:        w.company,
            location:       w.location       ?? null,
            employmentType: w.employmentType ?? null,
            startDate,
            endDate,
            isCurrent:    w.isCurrent,
            bullets:      w.bullets,
            displayOrder: i,
          },
        });
      }

      // ── Skills (replace all) ──────────────────────────
      await tx.skill.deleteMany({ where: { userId } });
      for (const s of data.skills) {
        await tx.skill.create({ data: { userId, name: s.name, category: s.category } });
      }

      // ── Projects (replace all) ────────────────────────
      await tx.project.deleteMany({ where: { userId } });
      for (let i = 0; i < data.projects.length; i++) {
        const p = data.projects[i];
        await tx.project.create({
          data: {
            userId,
            name:         p.name,
            description:  p.description ?? null,
            techStack:    p.techStack,
            githubUrl:    p.githubUrl   ?? null,
            liveUrl:      p.liveUrl     ?? null,
            impact:       p.impact      ?? null,
            displayOrder: i,
          },
        });
      }

      // ── Education (replace all) ───────────────────────
      await tx.education.deleteMany({ where: { userId } });
      for (const e of data.educations) {
        await tx.education.create({
          data: {
            userId,
            degree:         e.degree,
            major:          e.major         ?? null,
            institution:    e.institution,
            graduationYear: e.graduationYear ?? null,
            gpa:            e.gpa           ?? null,
            relevantCourses: e.relevantCourses,
          },
        });
      }

      // ── Certifications (replace all) ──────────────────
      await tx.certification.deleteMany({ where: { userId } });
      for (const c of data.certifications) {
        await tx.certification.create({
          data: { userId, name: c.name, issuer: c.issuer ?? null, year: c.year ?? null },
        });
      }

      // ── Achievements (replace all) ────────────────────
      await tx.achievement.deleteMany({ where: { userId } });
      for (let i = 0; i < data.achievements.length; i++) {
        await tx.achievement.create({
          data: { userId, description: data.achievements[i].description, displayOrder: i },
        });
      }
    });

    return NextResponse.json({ success: true });
  } catch (e) {
    console.error("[apply-import]", e);
    const message = e instanceof Error ? e.message : "Failed to save profile";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/** Best-effort date parser — returns null if it cannot parse */
function parseDateLoose(s: string): Date | null {
  try {
    const d = new Date(s);
    if (!isNaN(d.getTime())) return d;
    // Try "Jan 2022" format
    const match = s.match(/^([A-Za-z]+)\s+(\d{4})$/);
    if (match) return new Date(`${match[1]} 1, ${match[2]}`);
    // Try just a year
    if (/^\d{4}$/.test(s.trim())) return new Date(`Jan 1, ${s.trim()}`);
    return null;
  } catch {
    return null;
  }
}
