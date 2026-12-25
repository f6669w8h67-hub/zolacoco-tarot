import { getSql } from "@/lib/membership";

// Only after the existing membership service has verified the caller and ensured
// its schema. No alteration/backfill of members, permissions, usage or journals.
let schema: Promise<void> | undefined;
export function ensureAtelier() {
  const sql = getSql();
  // One round trip, including on a cold Worker. Serialize DDL across isolates.
  schema ??= sql.transaction([
    sql`SELECT pg_advisory_xact_lock(724091, 1)`,
    sql`
      CREATE TABLE IF NOT EXISTS atelier_shares (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        member_id uuid NOT NULL REFERENCES members(id) ON DELETE CASCADE,
        shared_at timestamptz NOT NULL DEFAULT now(),
        is_test boolean NOT NULL DEFAULT false,
        is_probe boolean NOT NULL DEFAULT false CHECK (NOT is_probe OR is_test),
        feature text NOT NULL CHECK (char_length(feature) BETWEEN 1 AND 24),
        q text NOT NULL CHECK (char_length(q) BETWEEN 1 AND 1000),
        draw text NOT NULL DEFAULT '' CHECK (char_length(draw) <= 500),
        reflection text NOT NULL DEFAULT '' CHECK (char_length(reflection) <= 1500),
        topic text NOT NULL DEFAULT '',
        consent boolean NOT NULL DEFAULT false CHECK (NOT consent OR topic <> ''),
        marked_read boolean NOT NULL DEFAULT false,
        reply text NOT NULL DEFAULT '' CHECK (char_length(reply) <= 2000),
        replied_at timestamptz
      )
    `,
    sql`CREATE INDEX IF NOT EXISTS atelier_shares_owner ON atelier_shares(member_id, shared_at DESC)`,
    // Topic-only submissions have no member, question, precise time, device or row per vote.
    sql`
      CREATE TABLE IF NOT EXISTS atelier_topic_counts (
        day date NOT NULL,
        topic text NOT NULL,
        n integer NOT NULL DEFAULT 1 CHECK (n > 0),
        PRIMARY KEY (day, topic)
      )
    `,
    // Removing consent atomically removes the member's room and favorite history.
    sql`
      CREATE TABLE IF NOT EXISTS atelier_estate_consent (
        member_id uuid PRIMARY KEY REFERENCES members(id) ON DELETE CASCADE,
        granted_at timestamptz NOT NULL DEFAULT now(),
        is_test boolean NOT NULL DEFAULT false
      )
    `,
    sql`
      CREATE TABLE IF NOT EXISTS atelier_rooms (
        member_id uuid NOT NULL REFERENCES atelier_estate_consent(member_id) ON DELETE CASCADE,
        room text NOT NULL,
        visited_at timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (member_id, room, visited_at)
      )
    `,
    sql`
      CREATE TABLE IF NOT EXISTS atelier_favorites (
        member_id uuid NOT NULL REFERENCES atelier_estate_consent(member_id) ON DELETE CASCADE,
        title text NOT NULL,
        room text NOT NULL,
        saved_at timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (member_id, title)
      )
    `,
    sql`
      CREATE TABLE IF NOT EXISTS atelier_contacts (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        member_id uuid NOT NULL REFERENCES members(id) ON DELETE CASCADE,
        recorded_by uuid REFERENCES members(id) ON DELETE SET NULL,
        recorded_at timestamptz NOT NULL DEFAULT now(),
        kind text NOT NULL CHECK (kind IN ('care','renew')),
        label text NOT NULL CHECK (label IN ('已提醒','已關心','已延後')),
        days integer NOT NULL CHECK (days BETWEEN 1 AND 90),
        expiry timestamptz,
        note text NOT NULL DEFAULT '' CHECK (char_length(note) <= 500),
        undone_at timestamptz
      )
    `,
    sql`CREATE INDEX IF NOT EXISTS atelier_contacts_owner ON atelier_contacts(member_id, recorded_at DESC)`,
    sql`
      CREATE TABLE IF NOT EXISTS atelier_drafts (
        member_id uuid NOT NULL REFERENCES members(id) ON DELETE CASCADE,
        kind text NOT NULL CHECK (kind IN ('care','renew')),
        draft text NOT NULL CHECK (char_length(draft) <= 800),
        PRIMARY KEY (member_id, kind)
      )
    `,
    // Keep self-tests away from every existing member_usage total/report.
    sql`
      CREATE TABLE IF NOT EXISTS atelier_test_events (
        admin_id uuid PRIMARY KEY REFERENCES members(id) ON DELETE CASCADE,
        tested_at timestamptz NOT NULL DEFAULT now()
      )
    `,
  ]).then(() => undefined).catch(error => {
    schema = undefined;
    throw error;
  });
  return schema;
}
