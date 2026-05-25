/**
 * Extract plain text from uploaded resume files (PDF, DOCX, TXT).
 * Runs server-side only.
 */
export async function extractTextFromFile(
  buffer: Buffer,
  mimeType: string,
  filename: string,
): Promise<string> {
  const ext = filename.split(".").pop()?.toLowerCase() ?? "";

  // ── PDF ────────────────────────────────────────────────
  if (mimeType === "application/pdf" || ext === "pdf") {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const pdf = require("pdf-parse");
      const pdfParse = typeof pdf === "function" ? pdf : pdf.default;
      if (typeof pdfParse !== "function") {
        throw new Error("pdf-parse is not exported as a function.");
      }
      const result = await pdfParse(buffer, { max: 0 });
      return result.text.trim();
    } catch (e) {
      throw new Error(`Failed to parse PDF: ${(e as Error).message}`);
    }
  }

  // ── DOCX ───────────────────────────────────────────────
  if (
    mimeType ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    ext === "docx"
  ) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const mammoth = require("mammoth") as {
        extractRawText: (opts: { buffer: Buffer }) => Promise<{ value: string }>;
      };
      const result = await mammoth.extractRawText({ buffer });
      return result.value.trim();
    } catch (e) {
      throw new Error(`Failed to parse DOCX: ${(e as Error).message}`);
    }
  }

  // ── Plain text ─────────────────────────────────────────
  if (
    mimeType === "text/plain" ||
    ext === "txt"
  ) {
    return buffer.toString("utf-8").trim();
  }

  throw new Error(
    `Unsupported file type: ${mimeType || ext}. Please upload a PDF, DOCX, or TXT file.`,
  );
}
