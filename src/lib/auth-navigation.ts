const AUTH_PATHS = new Set(["/auth", "/auth/callback", "/reset-password", "/offline"]);

export function safeAuthDestination(value?: string): string {
  if (!value?.startsWith("/") || value.startsWith("//") || /[\\\s\u0000-\u001f]/.test(value)) return "/overview";
  try {
    const url = new URL(value, "https://gojo.invalid");
    if (url.origin !== "https://gojo.invalid" || AUTH_PATHS.has(url.pathname.replace(/\/+$/, "") || "/") || url.pathname.startsWith("/api/")) return "/overview";
    return `${url.pathname}${url.search}${url.hash}`;
  } catch { return "/overview"; }
}

export function withAuthTimeout<T>(operation: Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Account verification took too long. Check your connection and try again.")), 15_000);
    operation.then(resolve, reject).finally(() => clearTimeout(timer));
  });
}

export async function completeAuthNavigation(options: {
  verify: () => Promise<{ data: { user: unknown }; error: { message: string } | null }>;
  invalidate: () => Promise<unknown>;
  navigate: (destination: string) => Promise<unknown>;
  destination?: string | undefined;
}) {
  const { data, error } = await withAuthTimeout(options.verify());
  if (error) throw new Error(error.message);
  if (!data.user) throw new Error("No active session was created. Sign in again, or confirm your email first.");
  await withAuthTimeout(options.invalidate());
  await withAuthTimeout(options.navigate(safeAuthDestination(options.destination)));
}

/** Release the auth session lock before invoking guards or bearer middleware. */
export function deferAuthWork(work: () => void): ReturnType<typeof setTimeout> {
  return setTimeout(work, 0);
}