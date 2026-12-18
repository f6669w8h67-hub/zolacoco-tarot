// Public homepage promotion settings. Only canonical same-site public article paths are allowed.
export const DEFAULT_LATEST_ENTRY = "/quizzes";
const ORIGIN = "https://zolacoco.com";
export function parseLatestEntry(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 500) return null;
  const input = value.trim();
  if (!input || /[\\\u0000-\u0020\u007f]/.test(input) || input.startsWith("//")) return null;
  if (!(input.startsWith("/") || input.startsWith(ORIGIN + "/"))) return null;
  try {
    const url = new URL(input, ORIGIN);
    if (url.origin !== ORIGIN || url.username || url.password || url.search) return null;
    const path = url.pathname.replace(/\/$/, "");
    if (!/^\/(?:tarot-test\/(?:[a-z0-9-]+)(?:\/[a-z0-9-]+)*|daily(?:\/[a-z0-9-]+)+|quizzes(?:\/(?:(?:F)?[0-9]{10}|posts\/[A-Za-z0-9_-]{5,32}))?)$/.test(path)) return null;
    return path + url.hash;
  } catch {
    return null;
  }
}

export function latestQuizCode(path: string) {
  return path.match(/^\/quizzes\/((?:F)?[0-9]{10})(?:#.*)?$/)?.[1] ?? null;
}
