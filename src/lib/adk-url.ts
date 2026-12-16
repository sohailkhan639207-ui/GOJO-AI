/**
 * Normalize the server-side GOJO ADK base URL before calling the Python service.
 * Keep this function free of browser globals so it can be unit-tested in Node.
 */
export function normalizeAdkServiceUrl(value: string | undefined): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  return trimmed.replace(/\/+$/, "");
}
