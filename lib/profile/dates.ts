/** Parse optional date from form/API; empty or invalid → null */
export function parseOptionalDate(value: string | null | undefined): Date | null {
  if (value == null || String(value).trim() === "") return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}
