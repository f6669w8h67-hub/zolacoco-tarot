import { getSql } from "@/lib/membership";
import { boolean, field, found, id, reject, type Input } from "./atelier-http";

// Read one consistent snapshot. The original usage log stores a daily count and
// the last time, not individual timestamps. Never infer earlier times or questions.
export async function adminOverview(adminId: string) {
  const sql = getSql();
  const [events, shares, rooms, favorites, contacts, topics, history, drafts, testEvents, testShares] =
    await sql.transaction([
      sql`SELECT u.member_id AS "memberId", u.feature, u.day::text AS day, u.last_at AS "at", u.n
          FROM member_usage u JOIN members m ON m.id = u.member_id
          WHERE m.role = 'member' AND u.n > 0
          ORDER BY u.last_at DESC`,
      sql`SELECT s.member_id AS "memberId", s.id, s.shared_at AS "at", s.feature, s.topic, s.consent,
                 s.q, s.draw, s.reflection, s.marked_read AS "read", s.reply, s.replied_at AS "repliedAt"
          FROM atelier_shares s JOIN members m ON m.id = s.member_id
          WHERE NOT s.is_test AND m.role = 'member' ORDER BY s.shared_at DESC`,
      sql`SELECT r.member_id AS "memberId", r.room, r.visited_at AS "at"
          FROM atelier_rooms r JOIN atelier_estate_consent e USING (member_id)
          JOIN members m ON m.id = r.member_id
          WHERE NOT e.is_test AND m.role = 'member'
          ORDER BY r.visited_at DESC`,
      sql`SELECT f.member_id AS "memberId", f.room, f.title, f.saved_at AS "at"
          FROM atelier_favorites f JOIN atelier_estate_consent e USING (member_id)
          JOIN members m ON m.id = f.member_id
          WHERE NOT e.is_test AND m.role = 'member' ORDER BY f.saved_at DESC`,
      sql`SELECT c.id, c.member_id AS "memberId", c.recorded_at AS "at", c.kind, c.label,
                 c.days AS "interval", c.expiry, c.note
          FROM atelier_contacts c JOIN members m ON m.id = c.member_id
          WHERE m.role = 'member' AND c.undone_at IS NULL ORDER BY c.recorded_at DESC`,
      sql`SELECT day::text AS day, topic, sum(n)::int AS n FROM (
            SELECT day, topic, n FROM atelier_topic_counts
            UNION ALL
            SELECT (s.shared_at AT TIME ZONE 'Asia/Taipei')::date, s.topic, 1
            FROM atelier_shares s JOIN members m ON m.id = s.member_id
            WHERE s.consent AND NOT s.is_test AND m.role = 'member'
          ) t
          GROUP BY day, topic ORDER BY day DESC, topic`,
      sql`SELECT a.member_id AS "memberId", a.created_at AS "at", a.action, a.months_delta AS months,
                 CASE WHEN a.note IN ('student','coaching') THEN a.note END AS note,
                 a.new_student AS student, a.new_coaching AS coaching
          FROM member_access_audit a JOIN members m ON m.id = a.member_id
          WHERE m.role = 'member' ORDER BY a.created_at DESC`,
      sql`SELECT d.member_id AS "memberId", d.kind, d.draft FROM atelier_drafts d
          JOIN members m ON m.id = d.member_id WHERE m.role = 'member'`,
      sql`SELECT admin_id AS "memberId", 'tarot' AS feature, tested_at AS "at",
                 (tested_at AT TIME ZONE 'Asia/Taipei')::date::text AS day, 1 AS n
          FROM atelier_test_events WHERE admin_id = ${adminId}`,
      sql`SELECT member_id AS "memberId", is_probe AS "isProbe", id, shared_at AS "at", feature, topic, consent, q, draw, reflection,
                 marked_read AS "read", reply, replied_at AS "repliedAt"
          FROM atelier_shares WHERE is_test AND member_id = ${adminId} ORDER BY shared_at DESC`,
    ], { readOnly: true, isolationLevel: "RepeatableRead" });
  return { events, shares, rooms, favorites, contacts, topics, history, drafts,
    selfTest: { memberId: adminId, events: testEvents, shares: testShares } };
}

export async function adminAction(adminId: string, body: Input) {
  const sql = getSql();
  switch (body.action) {
    case "read":
      return found(await sql`
        UPDATE atelier_shares SET marked_read = ${boolean(body.read)}
        WHERE id = ${id(body.id)} AND (NOT is_test OR member_id = ${adminId}) RETURNING id`);
    case "reply":
      return found(await sql`
        UPDATE atelier_shares SET reply = ${field(body.reply, 2000)}, marked_read = true, replied_at = now()
        WHERE id = ${id(body.id)} AND (NOT is_test OR member_id = ${adminId}) RETURNING id`);
    case "draft": {
      const key = id(body.memberId);
      const kind = body.kind;
      if (kind !== "care" && kind !== "renew") reject();
      const draft = field(body.draft, 800, true);
      if (!draft) {
        await sql`DELETE FROM atelier_drafts WHERE member_id = ${key} AND kind = ${kind}`;
        return;
      }
      return found(await sql`
        INSERT INTO atelier_drafts (member_id, kind, draft)
        SELECT id, ${kind}, ${draft} FROM members WHERE id = ${key} AND role = 'member'
        ON CONFLICT (member_id, kind) DO UPDATE SET draft = EXCLUDED.draft RETURNING member_id`);
    }
    case "contact": {
      const kind = body.kind;
      const days = body.interval;
      if (kind !== "care" && kind !== "renew") reject();
      if (body.label !== "已延後" && body.label !== (kind === "care" ? "已關心" : "已提醒")) reject();
      if (typeof days !== "number" || !Number.isInteger(days) || days < 1 || days > 90) reject();
      // A log/snooze is a record only. Never modify access or send a message here.
      return found(await sql`
        INSERT INTO atelier_contacts (member_id, recorded_by, kind, label, days, expiry, note)
        SELECT id, ${adminId}, ${kind}, ${body.label}, ${days}, access_expires_at, ${field(body.note, 500, true)}
        FROM members WHERE id = ${id(body.memberId)} AND role = 'member' RETURNING id`);
    }
    case "undo":
      return found(await sql`UPDATE atelier_contacts SET undone_at = now()
        WHERE id = ${id(body.id)} AND recorded_by = ${adminId} AND undone_at IS NULL RETURNING id`);
    case "selfTest":
      // The fixed sample is deliberately labeled and can never count as actual usage.
      await sql.transaction([
        sql`INSERT INTO atelier_test_events (admin_id) VALUES (${adminId})
            ON CONFLICT (admin_id) DO UPDATE SET tested_at = now()`,
        sql`INSERT INTO atelier_shares (member_id, is_test, is_probe, feature, q, topic)
            VALUES (${adminId}, true, true, 'tarot', '【管理員測試】今天可以從哪件小事開始？', '生活')`,
      ]);
      return;
    case "clearTest":
      await sql.transaction([
        sql`DELETE FROM atelier_shares WHERE member_id = ${adminId} AND is_test AND is_probe`,
        sql`DELETE FROM atelier_test_events WHERE admin_id = ${adminId}`,
      ]);
      return;
    default: reject();
  }
}
