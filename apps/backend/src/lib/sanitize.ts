/**
 * Basic input sanitization for security.
 * Removes/escapes potentially dangerous content.
 */
const HTML_ENTITY_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#x27;",
  "/": "&#x2F;",
};

export function sanitizeHtml(input: string): string {
  if (typeof input !== "string") return "";
  return input.replace(/[&<>"'/]/g, (c) => HTML_ENTITY_MAP[c] ?? c);
}

export function sanitizeForDisplay(input: string, maxLength = 10000): string {
  if (typeof input !== "string") return "";
  const trimmed = input.slice(0, maxLength);
  return sanitizeHtml(trimmed);
}

/** Strips script tags and event handlers from HTML string */
export function stripDangerousHtml(input: string): string {
  if (typeof input !== "string") return "";
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/\bon\w+\s*=\s*["'][^"']*["']/gi, "")
    .replace(/javascript:/gi, "");
}
