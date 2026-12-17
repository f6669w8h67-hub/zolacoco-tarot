// 每日貼文解析 in the database (Neon). A post is public only when it is scheduled and its time has come: every
// public read below checks that on the server, so a post never shows before it is on Instagram.
import { readFileSync } from "node:fs";
import { getSql } from "./membership";
import { type DailyAccount, type DailyPost, type DailyPostSummary, dailySummary, isPublished } from "./daily-post";

/** Local preview only (never in production): posts from a JSON file, so the pages can be looked at without
 *  the database. */
function previewPosts(): DailyPost[] | null {
  const file = process.env.DAILY_PREVIEW_FILE;
  if (process.env.NODE_ENV !== "development" || !file) return null;
  return (JSON.parse(readFileSync(file, "utf8")) as DailyPost[]).filter((post) => isPublished(post))
    .sort((a, b) => b.publishAt.localeCompare(a.publishAt) || b.id.localeCompare(a.id));
}

let schemaPromise: Promise<void> | null = null;

export async function ensureDailySchema() {
  const sql = getSql();
  schemaPromise ??= (async () => {
    await sql`
      CREATE TABLE IF NOT EXISTS daily_posts (
        id text PRIMARY KEY CHECK (id ~ '^[A-Za-z0-9_-]{8,24}$'),
        account text NOT NULL CHECK (account IN ('main', 'tarotse', 'teacher')),
        kind text NOT NULL,
        title text NOT NULL,
        publish_at timestamptz NOT NULL,
        status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled')),
        data jsonb NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `;
    await sql`CREATE INDEX IF NOT EXISTS daily_posts_public_idx ON daily_posts (publish_at DESC, id DESC) WHERE status = 'scheduled'`;
  })().catch((error) => {
    schemaPromise = null;
    throw error;
  });
  return schemaPromise;
}

type Row = { id: string; account: DailyAccount; kind: DailyPost["kind"]; title: string; publish_at: string | Date; status: DailyPost["status"]; data: unknown };

function fromRow(row: Row): DailyPost {
  return { id: row.id, account: row.account, kind: row.kind, title: row.title, publishAt: new Date(row.publish_at).toISOString(), status: row.status, data: row.data } as DailyPost;
}

export const DAILY_PAGE_SIZE = 30;
export type DailyCursor = { publishAt: string; id: string };

/** Public posts, newest first, `limit` at a time, optionally one account; `before` is the last one shown. */
export async function listPublishedDailyPosts(account: DailyAccount | null, before: DailyCursor | null, limit = DAILY_PAGE_SIZE) {
  await ensureDailySchema();
  const sql = getSql();
  const acc = account ?? "";
  const rows = (before
    ? await sql`
        SELECT id, account, kind, title, publish_at, status, data FROM daily_posts
        WHERE status = 'scheduled' AND publish_at <= now() AND (${acc} = '' OR account = ${acc})
          AND (publish_at, id) < (${before.publishAt}::timestamptz, ${before.id})
        ORDER BY publish_at DESC, id DESC LIMIT ${limit + 1}`
    : await sql`
        SELECT id, account, kind, title, publish_at, status, data FROM daily_posts
        WHERE status = 'scheduled' AND publish_at <= now() AND (${acc} = '' OR account = ${acc})
        ORDER BY publish_at DESC, id DESC LIMIT ${limit + 1}`) as Row[];
  const posts: DailyPostSummary[] = rows.slice(0, limit).map((row) => dailySummary(fromRow(row)));
  return { posts, more: rows.length > limit };
}

/** The list page's posts with their texts (for its search), newest first; `before` is the last one shown. */
export async function listPublishedDailyPostsFull(before: DailyCursor | null, limit = 90) {
  const preview = previewPosts();
  if (preview) return { posts: preview.slice(0, limit), more: preview.length > limit };
  await ensureDailySchema();
  const sql = getSql();
  const rows = (before
    ? await sql`
        SELECT id, account, kind, title, publish_at, status, data FROM daily_posts
        WHERE status = 'scheduled' AND publish_at <= now() AND (publish_at, id) < (${before.publishAt}::timestamptz, ${before.id})
        ORDER BY publish_at DESC, id DESC LIMIT ${limit + 1}`
    : await sql`
        SELECT id, account, kind, title, publish_at, status, data FROM daily_posts
        WHERE status = 'scheduled' AND publish_at <= now()
        ORDER BY publish_at DESC, id DESC LIMIT ${limit + 1}`) as Row[];
  return { posts: rows.slice(0, limit).map(fromRow), more: rows.length > limit };
}

export async function getPublishedDailyPost(id: string) {
  const preview = previewPosts();
  if (preview) return preview.find((post) => post.id === id) ?? null;
  await ensureDailySchema();
  const sql = getSql();
  const rows = await sql`
    SELECT id, account, kind, title, publish_at, status, data FROM daily_posts
    WHERE id = ${id} AND status = 'scheduled' AND publish_at <= now() LIMIT 1` as Row[];
  return rows[0] ? fromRow(rows[0]) : null;
}

/** The public posts just before and after one, for 上一篇／下一篇. */
export async function neighbours(post: DailyPost) {
  const preview = previewPosts();
  if (preview) {
    const i = preview.findIndex((p) => p.id === post.id);
    return { newer: i > 0 ? { id: preview[i - 1].id, title: preview[i - 1].title } : null, older: preview[i + 1] ? { id: preview[i + 1].id, title: preview[i + 1].title } : null };
  }
  await ensureDailySchema();
  const sql = getSql();
  const [older, newer] = await Promise.all([
    sql`SELECT id, title FROM daily_posts WHERE status = 'scheduled' AND publish_at <= now()
          AND (publish_at, id) < (${post.publishAt}::timestamptz, ${post.id}) ORDER BY publish_at DESC, id DESC LIMIT 1`,
    sql`SELECT id, title FROM daily_posts WHERE status = 'scheduled' AND publish_at <= now()
          AND (publish_at, id) > (${post.publishAt}::timestamptz, ${post.id}) ORDER BY publish_at ASC, id ASC LIMIT 1`,
  ]) as [{ id: string; title: string }[], { id: string; title: string }[]];
  return { older: older[0] ?? null, newer: newer[0] ?? null };
}

/** Zola's list: everything, drafts and scheduled ones too, newest first. */
export async function listAllDailyPosts() {
  await ensureDailySchema();
  const sql = getSql();
  const rows = await sql`SELECT id, account, kind, title, publish_at, status, data FROM daily_posts ORDER BY publish_at DESC, id DESC LIMIT 1000` as Row[];
  return rows.map(fromRow);
}

export async function getDailyPost(id: string) {
  await ensureDailySchema();
  const sql = getSql();
  const rows = await sql`SELECT id, account, kind, title, publish_at, status, data FROM daily_posts WHERE id = ${id} LIMIT 1` as Row[];
  return rows[0] ? fromRow(rows[0]) : null;
}

export async function saveDailyPost(post: DailyPost) {
  await ensureDailySchema();
  const sql = getSql();
  const rows = await sql`
    INSERT INTO daily_posts (id, account, kind, title, publish_at, status, data)
    VALUES (${post.id}, ${post.account}, ${post.kind}, ${post.title}, ${post.publishAt}, ${post.status}, ${JSON.stringify(post.data)}::jsonb)
    ON CONFLICT (id) DO UPDATE SET
      account = EXCLUDED.account, kind = EXCLUDED.kind, title = EXCLUDED.title, publish_at = EXCLUDED.publish_at,
      status = EXCLUDED.status, data = EXCLUDED.data, updated_at = now()
    RETURNING id, account, kind, title, publish_at, status, data` as Row[];
  return fromRow(rows[0]);
}

export async function deleteDailyPost(id: string) {
  await ensureDailySchema();
  const sql = getSql();
  const rows = await sql`DELETE FROM daily_posts WHERE id = ${id} RETURNING id, account, kind, title, publish_at, status, data` as Row[];
  return rows[0] ? fromRow(rows[0]) : null;
}
