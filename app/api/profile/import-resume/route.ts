import { auth } from "@/auth";
import { extractProfileFromResume } from "@/lib/ai/extract-profile";
import { extractTextFromFile } from "@/lib/resume-parser/extract-text";
import { NextResponse } from "next/server";

export const maxDuration = 60; // allow up to 60s for AI extraction

/** POST /api/profile/import-resume
 *  Accepts: multipart/form-data with field "resume" (file)
 *  Returns: { extracted: ExtractedProfile, rawText: string }
 */
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  const file = formData.get("resume");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded. Use field name 'resume'." }, { status: 400 });
  }

  // 5 MB limit
  const MAX_BYTES = 5 * 1024 * 1024;
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "File too large. Maximum size is 5 MB." }, { status: 413 });
  }

  const allowedTypes = [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
  ];
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const allowedExts = ["pdf", "docx", "txt"];

  if (!allowedTypes.includes(file.type) && !allowedExts.includes(ext)) {
    return NextResponse.json(
      { error: "Unsupported file type. Please upload a PDF, DOCX, or TXT file." },
      { status: 415 },
    );
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const buffer      = Buffer.from(arrayBuffer);

    // Step 1: Extract plain text from file
    const rawText = await extractTextFromFile(buffer, file.type, file.name);

    if (rawText.length < 50) {
      return NextResponse.json(
        { error: "Could not extract readable text from the file. Please try a different format." },
        { status: 422 },
      );
    }

    // Step 2: AI extraction into structured profile
    const extracted = await extractProfileFromResume(rawText);

    return NextResponse.json({ extracted, rawText: rawText.slice(0, 2000) });
  } catch (e) {
    console.error("[import-resume]", e);
    const message = e instanceof Error ? e.message : "Extraction failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
