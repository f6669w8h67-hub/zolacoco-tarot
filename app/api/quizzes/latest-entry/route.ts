import { getSql, membershipErrorResponse, requireAdmin } from "@/lib/membership";
import { DEFAULT_LATEST_ENTRY, latestQuizCode, parseLatestEntry } from "@/lib/latest-entry";
import { getPublishedQuiz } from "@/lib/quiz-store";
import { publishedPost } from "@/lib/public-ig-posts";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "no-store", "Access-Control-Allow-Origin": "https://zolacoco.com", "Vary": "Origin" };
let schemaPromise: Promise<void> | null = null;

async function ensureSettings() {
  const sql = getSql();
  schemaPromise ??= (async () => {
    await sql`CREATE TABLE IF NOT EXISTS site_latest_entry (
      singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
      href text NOT NULL CHECK (char_length(href) BETWEEN 1 AND 500),
      updated_at timestamptz NOT NULL DEFAULT now()
    )`;
  })().catch((error) => { schemaPromise = null; throw error; });
  await schemaPromise;
  return sql;
}

async function isReadable(path: string) {
  const post = path.match(/^\/quizzes\/posts\/([A-Za-z0-9_-]{5,32})(?:#.*)?$/)?.[1];
  if (post) return Boolean(publishedPost(post));
  const code = latestQuizCode(path);
  if (!code) return true;
  const quiz = await getPublishedQuiz(code);
  return Boolean(quiz);
}

export async function GET(request: Request) {
  const admin = new URL(request.url).searchParams.get("view") === "admin";
  try {
    if (admin) await requireAdmin();
    const sql = await ensureSettings();
    const rows = await sql`SELECT href FROM site_latest_entry WHERE singleton = true`;
    const configured = parseLatestEntry(rows[0]?.href) ?? DEFAULT_LATEST_ENTRY;
    const href = await isReadable(configured) ? configured : DEFAULT_LATEST_ENTRY;
    return Response.json(admin ? { href, configured } : { href }, { headers });
  } catch (error) {
    if (admin) return membershipErrorResponse(error);
    // A database or quiz-store outage must not break the static homepage.
    return Response.json({ href: DEFAULT_LATEST_ENTRY }, { status: 503, headers });
  }
}

export async function POST(request: Request) {
  try {
    // Never allow anonymous edits, and never accept form-encoded cross-site submissions.
    await requireAdmin();
    const origin = request.headers.get("origin");
    if (origin && origin !== new URL(request.url).origin && origin !== "https://zolacoco.com") {
      return Response.json({ error: "來源不符。" }, { status: 403, headers });
    }
    if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
      return Response.json({ error: "資料格式不正確。" }, { status: 400, headers });
    }
    let input: unknown;
    try { input = await request.json(); } catch { return Response.json({ error: "資料格式不正確。" }, { status: 400, headers }); }
    const href = parseLatestEntry(input && typeof input === "object" && "href" in input ? input.href : null);
    if (!href) return Response.json({ error: "請貼上 zolacoco.com 上已公開的占卜或解析文章網址。" }, { status: 400, headers });
    if (!(await isReadable(href))) return Response.json({ error: "這篇心理測驗尚未發布。" }, { status: 400, headers });
    const sql = await ensureSettings();
    await sql`INSERT INTO site_latest_entry (singleton, href) VALUES (true, ${href})
      ON CONFLICT (singleton) DO UPDATE SET href = EXCLUDED.href, updated_at = now()`;
    return Response.json({ href, configured: href }, { headers });
  } catch (error) {
    return membershipErrorResponse(error);
  }
}
