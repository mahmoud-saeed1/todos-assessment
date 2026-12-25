const LOCAL_API = "http://localhost:4000";

/**
 * Picks the API address. Returns null for "use the in-browser demo API".
 * A deployed build cannot reach a server on the visitor's own machine,
 * so it ignores a localhost address.
 */
export function resolveApiBaseUrl(
  configured: string | undefined,
  isDevelopment: boolean,
): string | null {
  if (isDevelopment) {
    return configured || LOCAL_API;
  }

  if (!configured || /\/\/(localhost|127\.0\.0\.1)\b/.test(configured)) {
    return null;
  }

  return configured;
}
