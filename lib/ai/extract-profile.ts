import { extractedProfileSchema, type ExtractedProfile } from "@/lib/validations/extracted-profile";

const EXTRACTION_SYSTEM_PROMPT = `You are an expert resume parser. Extract ALL information from the resume text provided and return it as strict JSON matching the schema below. Be thorough — extract every work experience, skill, project, education, certification, and achievement you can find.

Return ONLY valid JSON (no markdown, no explanation) with this exact shape:
{
  "personalInfo": {
    "name": string | null,
    "email": string | null,
    "phone": string | null,
    "locationCity": string | null,
    "locationState": string | null,
    "linkedinUrl": string | null,
    "githubUrl": string | null,
    "portfolioUrl": string | null,
    "rawSummary": string | null
  },
  "workExperiences": [{
    "jobTitle": string,
    "company": string,
    "location": string | null,
    "employmentType": string | null,
    "startDate": string | null,
    "endDate": string | null,
    "isCurrent": boolean,
    "bullets": string[]
  }],
  "skills": [{
    "name": string,
    "category": "languages" | "frameworks" | "tools" | "databases" | "cloud" | "other"
  }],
  "projects": [{
    "name": string,
    "description": string | null,
    "techStack": string[],
    "githubUrl": string | null,
    "liveUrl": string | null,
    "impact": string | null
  }],
  "educations": [{
    "degree": string,
    "major": string | null,
    "institution": string,
    "graduationYear": number | null,
    "gpa": number | null,
    "relevantCourses": string[]
  }],
  "certifications": [{
    "name": string,
    "issuer": string | null,
    "year": number | null
  }],
  "achievements": [{
    "description": string
  }]
}

Rules:
- For skills, categorize: languages (Python, JS, etc.), frameworks (React, Django, etc.), tools (Git, Docker, etc.), databases (PostgreSQL, MongoDB, etc.), cloud (AWS, GCP, etc.), other (anything else)
- Dates can be "Jan 2022", "2022-01", "January 2022", etc. — preserve as-is
- If a job has no end date or says "Present"/"Current", set isCurrent: true and endDate: null
- Extract bullet points as separate array items
- If a field is not found, use null (not empty string)
- Return empty arrays [] if a section has no entries`;

function buildExtractionPrompt(resumeText: string): string {
  return `Here is the resume text to parse:\n\n---\n${resumeText}\n---\n\nExtract all information and return the JSON.`;
}

function parseJsonLoose(text: string): unknown {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf("{");
    const end   = trimmed.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }
    throw new Error("AI did not return parseable JSON");
  }
}

/** Call real Anthropic API to extract profile from resume text */
async function extractWithAnthropic(resumeText: string): Promise<ExtractedProfile> {
  const key = process.env.ANTHROPIC_API_KEY!;
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type":     "application/json",
      "anthropic-version": "2023-06-01",
      "x-api-key":        key,
    },
    body: JSON.stringify({
      model:      process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-20250514",
      max_tokens: 8000,
      system:     EXTRACTION_SYSTEM_PROMPT,
      messages:   [{ role: "user", content: buildExtractionPrompt(resumeText) }],
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Anthropic API error ${res.status}: ${err.slice(0, 400)}`);
  }

  const data = (await res.json()) as { content?: { type: string; text?: string }[] };
  const text = data.content?.find((c) => c.type === "text")?.text ?? "";
  return extractedProfileSchema.parse(parseJsonLoose(text));
}

/** Mock extractor — used when no API key is set */
function mockExtract(resumeText: string): ExtractedProfile {
  // Naive extraction of name from first non-empty line
  const lines         = resumeText.split("\n").map((l) => l.trim()).filter(Boolean);
  const name          = lines[0] ?? "Your Name";
  const emailMatch    = resumeText.match(/[\w.-]+@[\w.-]+\.\w{2,}/);
  const phoneMatch    = resumeText.match(/[\+]?[\d\s\-().]{7,}/);
  const linkedinMatch = resumeText.match(/linkedin\.com\/in\/[\w-]+/i);
  const githubMatch   = resumeText.match(/github\.com\/[\w-]+/i);

  return {
    personalInfo: {
      name,
      email:         emailMatch?.[0]          ?? undefined,
      phone:         phoneMatch?.[0]?.trim()  ?? undefined,
      linkedinUrl:   linkedinMatch ? `https://${linkedinMatch[0]}` : undefined,
      githubUrl:     githubMatch   ? `https://${githubMatch[0]}`   : undefined,
      portfolioUrl:  undefined,
      locationCity:  undefined,
      locationState: undefined,
      rawSummary:    "Experienced professional with a track record of delivering results. (Mock extraction — add your ANTHROPIC_API_KEY for real AI parsing)",
    },
    workExperiences: [
      {
        jobTitle:       "Software Engineer",
        company:        "Example Corp",
        location:       undefined,
        employmentType: "full-time",
        startDate:      "Jan 2022",
        endDate:        undefined,
        isCurrent:      true,
        bullets: [
          "Built and maintained scalable backend services",
          "Collaborated with cross-functional teams to ship features",
          "Improved system performance by 30%",
        ],
      },
    ],
    skills: [
      { name: "TypeScript",  category: "languages"  },
      { name: "React",       category: "frameworks" },
      { name: "Node.js",     category: "frameworks" },
      { name: "PostgreSQL",  category: "databases"  },
      { name: "Docker",      category: "tools"      },
      { name: "Git",         category: "tools"      },
    ],
    projects: [
      {
        name:        "Resume Master·AI",
        description: "AI-powered resume tailoring platform",
        techStack:   ["Next.js", "Prisma", "TypeScript"],
        githubUrl:   undefined,
        liveUrl:     undefined,
        impact:      "Helped users land interviews faster",
      },
    ],
    educations: [
      {
        degree:          "Bachelor of Science",
        major:           "Computer Science",
        institution:     "University of Technology",
        graduationYear:  2021,
        gpa:             undefined,
        relevantCourses: ["Data Structures", "Algorithms", "Software Engineering"],
      },
    ],
    certifications: [],
    achievements:   [
      { description: "Dean's List — 3 consecutive semesters" },
    ],
  };
}

/**
 * Main entry point: extract structured profile from plain resume text.
 * Uses Anthropic if key is set, otherwise returns a realistic mock.
 */
export async function extractProfileFromResume(resumeText: string): Promise<ExtractedProfile> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (key?.trim()) {
    return extractWithAnthropic(resumeText);
  }
  return mockExtract(resumeText);
}
