const HTML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/**
 * Escapes untrusted values for safe interpolation inside HTML email templates.
 */
export function escapeHtml(value: unknown): string {
  return String(value ?? "").replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char] ?? char);
}

/**
 * Validates that a link target uses an allowed HTTP/HTTPS scheme or root-relative path
 * and escapes it for safe inclusion in an HTML attribute.
 */
export function escapeHtmlUrl(url: string): string {
  const trimmed = url.trim();
  if (trimmed.startsWith("/")) {
    return escapeHtml(trimmed);
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return escapeHtml(trimmed);
    }
  } catch {
    // Reject non-URL/unsafe schemes
  }
  return "#";
}
