import { getSql, type Membership } from "@/lib/membership";
import { hasMemberAccess } from "@/lib/membership-access";
import { isUsageFeature } from "@/lib/member-usage";
import { isEstateTitle } from "@/lib/estate-posts";
import { boolean, field, found, id, reject, type Input } from "./atelier-http";

const topics = ["感情", "工作", "人際", "自我成長", "生活"];
const rooms = ["宮廷畫廊", "玻璃花園廳", "玫瑰拱廊", "睡蓮水榭", "紫藤茶座", "私人書房", "占卜師會客室"];

export async function memberOverview(member: Membership, estateOnly: boolean) {
  const sql = getSql();
  const key = member.id;
  const active = hasMemberAccess(member);
  const [consent, visits, favorites, shares] = await sql.transaction([
    sql`SELECT 1 FROM atelier_estate_consent WHERE member_id = ${key}`,
    sql`SELECT room, visited_at AS "at" FROM atelier_rooms
        WHERE member_id = ${key} AND ${active}
          AND visited_at >= (((now() AT TIME ZONE 'Asia/Taipei')::date - 119)::timestamp AT TIME ZONE 'Asia/Taipei')
        ORDER BY visited_at DESC`,
    sql`SELECT room, title, saved_at AS "at" FROM atelier_favorites
        WHERE member_id = ${key} AND ${active} ORDER BY saved_at DESC`,
    ...(estateOnly ? [] : [
      sql`SELECT id, shared_at AS "at", feature, topic, consent, q, draw, reflection,
                 marked_read AS "read", reply, replied_at AS "repliedAt"
          FROM atelier_shares WHERE member_id = ${key} ORDER BY shared_at DESC`,
    ]),
  ], { readOnly: true, isolationLevel: "RepeatableRead" });
  return {
    memberId: key, active, isAdmin: member.role === "admin",
    roomConsent: consent.length > 0, rooms: visits, favorites,
    ...(estateOnly ? {} : { shares }),
  };
}

export async function memberAction(member: Membership, body: Input) {
  const sql = getSql();
  const key = member.id;
  const test = member.role === "admin";
  switch (body.action) {
    case "withdraw":
      // The reply belongs to this row, too. Existing tool counts are separate.
      return found(await sql`DELETE FROM atelier_shares
        WHERE id = ${id(body.id)} AND member_id = ${key} RETURNING id`);
    case "optOut":
      return found(await sql`UPDATE atelier_shares SET consent = false
        WHERE id = ${id(body.id)} AND member_id = ${key} RETURNING id`);
    case "share": {
      if (body.explicit !== true || !isUsageFeature(body.feature)) reject();
      const consent = body.consent === undefined ? false : boolean(body.consent);
      const topic = field(body.topic, 12, true);
      if ((consent || topic) && !topics.includes(topic)) reject();
      const q = field(body.q, 1000);
      const draw = field(body.draw, 500, true);
      const reflection = field(body.reflection, 1500, true);
      const saved = await sql`
        INSERT INTO atelier_shares (member_id, is_test, feature, q, draw, reflection, topic, consent)
        SELECT ${key}, ${test}, ${body.feature}, ${q}, ${draw}, ${reflection}, ${topic}, ${consent}
        WHERE (SELECT count(*) FROM atelier_shares
          WHERE member_id = ${key} AND shared_at > now() - interval '1 minute') < 20
        RETURNING id`;
      if (!saved.length) reject(429, "RATE_LIMIT");
      return;
    }
    case "topic": {
      const topic = field(body.topic, 12);
      if (test) reject(403, "ADMIN_TEST_ONLY");
      if (body.explicit !== true || !topics.includes(topic)) reject();
      if (Object.keys(body).some(k => !["action", "memberId", "topic", "explicit"].includes(k))) reject();
      // No join key to members. A named share is counted from its own consent flag,
      // never by also writing here, so withdrawing it removes it from totals.
      await sql`
        INSERT INTO atelier_topic_counts (day, topic) VALUES ((now() AT TIME ZONE 'Asia/Taipei')::date, ${topic})
        ON CONFLICT (day, topic) DO UPDATE SET n = atelier_topic_counts.n + 1`;
      return;
    }
    case "roomConsent":
      if (boolean(body.roomConsent)) {
        await sql`INSERT INTO atelier_estate_consent (member_id, is_test)
                  VALUES (${key}, ${test}) ON CONFLICT (member_id) DO NOTHING`;
      } else {
        await sql`DELETE FROM atelier_estate_consent WHERE member_id = ${key}`;
      }
      return;
    case "room": {
      const room = field(body.room, 20);
      if (!rooms.includes(room)) reject();
      // One counted visit per room per ten minutes, as with existing tool usage.
      // A duplicate still returns success, a missing consent does not.
      const rows = await sql`
        WITH owner AS (SELECT member_id FROM atelier_estate_consent WHERE member_id = ${key}),
        saved AS (
          INSERT INTO atelier_rooms (member_id, room)
          SELECT member_id, ${room} FROM owner WHERE NOT EXISTS (
            SELECT 1 FROM atelier_rooms WHERE member_id = ${key}
              AND room = ${room} AND visited_at > now() - interval '10 minutes'
          ) ON CONFLICT DO NOTHING
        ) SELECT 1 FROM owner`;
      if (!rows.length) reject(403, "CONSENT_REQUIRED");
      return;
    }
    case "favorite": {
      const title = field(body.title, 150);
      if (!boolean(body.favorite)) {
        await sql`DELETE FROM atelier_favorites WHERE member_id = ${key} AND title = ${title}`;
        return;
      }
      const room = field(body.room, 20);
      if (!rooms.includes(room) || !isEstateTitle(title)) reject();
      const rows = await sql`
        INSERT INTO atelier_favorites (member_id, title, room)
        SELECT member_id, ${title}, ${room} FROM atelier_estate_consent WHERE member_id = ${key}
        ON CONFLICT (member_id, title) DO UPDATE SET room = EXCLUDED.room
        RETURNING member_id`;
      if (!rows.length) reject(403, "CONSENT_REQUIRED");
      return;
    }
    default: reject();
  }
}
