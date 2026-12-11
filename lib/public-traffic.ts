import { createHmac } from "node:crypto";
import { getSql } from "@/lib/membership";

export const AREAS = {
  home: "首頁", test: "塔羅測驗", guide: "塔羅百科", notes: "戀愛筆記", daily: "每日一抽", services: "預約服務",
} as const;
export const SOURCES = { google: "Google", other: "其他或不明" } as const;
export const EVENTS = { visit: "瀏覽", read: "看解析", line: "點 LINE" } as const;
export type PublicEvent = { area: keyof typeof AREAS; source: keyof typeof SOURCES; event: keyof typeof EVENTS };
type Summary = PublicEvent & { n: number };

function validKey<T extends object>(names: T, value: unknown): value is keyof T {
  return typeof value === "string" && Object.hasOwn(names, value);
}

export function parsePublicEvent(value: unknown): PublicEvent | null {
  if (!value || typeof value !== "object" || Array.isArray(value) || Object.keys(value).length !== 3) return null;
  const { area, source, event } = value as Record<string, unknown>;
  if (!validKey(AREAS, area) || !validKey(SOURCES, source) || !validKey(EVENTS, event)) return null;
  return { area, source, event };
}

let ready: Promise<void> | undefined;
async function ensureSchema() {
  if (!ready) ready = (async () => {
    const sql = getSql();
    // Separate tables, no member data. Serialise concurrent cold starts on different instances.
    await sql.transaction([
      sql`SELECT pg_advisory_xact_lock(729411, 62131)`,
      sql`CREATE TABLE IF NOT EXISTS public_traffic_daily (
        day date NOT NULL, area text NOT NULL, source text NOT NULL, event text NOT NULL, n bigint NOT NULL,
        PRIMARY KEY (day, area, source, event)
      )`,
      sql`CREATE TABLE IF NOT EXISTS public_traffic_windows (
        slot bigint PRIMARY KEY, salt text NOT NULL DEFAULT gen_random_uuid()::text
      )`,
      sql`CREATE TABLE IF NOT EXISTS public_traffic_limits (
        slot bigint NOT NULL REFERENCES public_traffic_windows(slot) ON DELETE CASCADE,
        token text NOT NULL, n int NOT NULL, PRIMARY KEY (slot, token)
      )`,
    ]);
  })().catch((error) => { ready = undefined; throw error; });
  await ready;
}

// Each 15-minute window has its own random salt. Keep only current and previous
// windows on the next write or admin read. A raw address never reaches SQL.
export async function countPublicEvent({ area, source, event }: PublicEvent, address: string) {
  await ensureSchema();
  const sql = getSql();
  const [window] = await sql`
    WITH clear_old AS (
      DELETE FROM public_traffic_windows WHERE slot < floor(extract(epoch FROM now()) / 900)::bigint - 1
    )
    INSERT INTO public_traffic_windows(slot) VALUES (floor(extract(epoch FROM now()) / 900)::bigint)
    ON CONFLICT (slot) DO UPDATE SET slot = EXCLUDED.slot
    RETURNING slot::text, salt` as { slot: string; salt: string }[];
  const token = createHmac("sha256", window.salt).update(address).digest("hex");
  // One atomic statement. A rejected event cannot increase the daily total.
  const rows = await sql`
    WITH admitted AS (
      INSERT INTO public_traffic_limits (slot, token, n) VALUES (${window.slot}::bigint, ${token}, 1)
      ON CONFLICT (slot, token) DO UPDATE SET n = public_traffic_limits.n + 1
      WHERE public_traffic_limits.n < 120
      RETURNING 1
    )
    INSERT INTO public_traffic_daily(day, area, source, event, n)
    SELECT (now() AT TIME ZONE 'Asia/Taipei')::date, ${area}, ${source}, ${event}, 1 FROM admitted
    ON CONFLICT (day, area, source, event) DO UPDATE SET n = public_traffic_daily.n + 1
    RETURNING 1`;
  return rows.length > 0;
}

export async function publicTrafficReport() {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    WITH clear_old AS (
      DELETE FROM public_traffic_windows WHERE slot < floor(extract(epoch FROM now()) / 900)::bigint - 1
    )
    SELECT area, source, event, sum(n)::bigint AS n
    FROM public_traffic_daily
    WHERE day BETWEEN (now() AT TIME ZONE 'Asia/Taipei')::date - 27 AND (now() AT TIME ZONE 'Asia/Taipei')::date
    GROUP BY area, source, event` as Summary[];
  return rows.map(row => ({ ...row, n: Number(row.n) }));
}
