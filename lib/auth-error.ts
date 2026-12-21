export function authErrorMessage(err: unknown, fallback: string): string {
  const e = err as { message?: string; error?: { message?: string } } | null;
  const raw = e?.message || e?.error?.message || "";
  if (
    !raw ||
    /failed to fetch|networkerror|load failed|fetch failed|econnrefused|network request failed/i.test(
      raw
    )
  ) {
    return "Could not reach the server. Please make sure the app and API servers are running, then try again.";
  }
  return raw;
}
