// 每日貼文解析 (Zola 2026-12-17): 「官網上也可以把這些發的貼文放在上面，上面要直接有解析，當天發什麼就可以
// 直接看到什麼，免費的。」 Every post of her three IG accounts goes up here at its IG time, with the full reading
// that the post otherwise hands out by comment or LINE code — free, no account (she chose 全部免費，不用註冊).
// Starting with the posts of 12/17 (從今天開始放). Pure helpers only: no database, no network.

export const DAILY_ACCOUNTS = {
  main: { label: "主帳號", handle: "zolacoco_tarot", short: "主帳號" },
  tarotse: { label: "情感帳號", handle: "zolacoco_tarotse", short: "情感" },
  teacher: { label: "教學帳號", handle: "zolacoco_teacher", short: "教學" },
} as const;
export type DailyAccount = keyof typeof DAILY_ACCOUNTS;
export const ACCOUNT_ORDER: DailyAccount[] = ["main", "tarotse", "teacher"];

export const DAILY_KINDS = {
  quiz: "心理測驗",
  article: "感情溝通報",
  quote: "感情語錄",
  astro: "星座運勢",
  lesson: "塔羅教學",
  reel: "Reels",
  post: "貼文",
} as const;
export type DailyKind = keyof typeof DAILY_KINDS;

/** One part of the reading: a quiz option (A／B／C／D), a card, a sign, or a plain section. */
export type DailySection = { label: string; title: string; text: string };
/** What the post gives away (a checklist, a practice card…), shown in full on the site. */
export type DailyGift = { title: string; text: string; image: string | null };
export type DailyPostData = {
  slides: string[];        // the IG pictures, in order (a Reel: its cover)
  caption: string;         // the IG post text
  igUrl: string;           // the post on Instagram
  sections: DailySection[];
  gift: DailyGift | null;
  hook: string;            // the closing line that invites her to write to Zola
  video: boolean;          // a Reel: the video itself stays on Instagram
};
export type DailyPost = {
  id: string;              // the IG shortcode, e.g. DhCRSAhDbLt
  account: DailyAccount;
  kind: DailyKind;
  title: string;
  publishAt: string;
  status: "draft" | "scheduled";
  data: DailyPostData;
};
export type DailyPostSummary = { id: string; account: DailyAccount; kind: DailyKind; title: string; publishAt: string; cover: string; parts: number };

export const DAILY_ID = /^[A-Za-z0-9_-]{8,24}$/;
export const isDailyId = (id: string) => DAILY_ID.test(id);
export const isDailyAccount = (value: unknown): value is DailyAccount => typeof value === "string" && value in DAILY_ACCOUNTS;

export function isPublished(post: Pick<DailyPost, "status" | "publishAt">, now = new Date()) {
  return post.status === "scheduled" && Date.parse(post.publishAt) <= now.getTime();
}

export function dailySummary(post: DailyPost): DailyPostSummary {
  return { id: post.id, account: post.account, kind: post.kind, title: post.title, publishAt: post.publishAt, cover: post.data.slides[0] ?? "", parts: post.data.sections.length };
}

/* ---------- days ---------- */

/** The Taipei calendar day of a moment, as YYYY-MM-DD. */
export function taipeiDay(at: string | Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Taipei", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(at));
}

/** 「今天」「昨天」 or 「12月15日 週二」, Taipei time. */
export function dayLabel(ymd: string, now = new Date()) {
  const today = taipeiDay(now);
  const yesterday = taipeiDay(new Date(now.getTime() - 86_400_000));
  if (ymd === today) return "今天";
  if (ymd === yesterday) return "昨天";
  const date = new Date(`${ymd}T12:00:00+08:00`);
  const md = new Intl.DateTimeFormat("zh-TW", { timeZone: "Asia/Taipei", month: "long", day: "numeric" }).format(date);
  const wd = new Intl.DateTimeFormat("zh-TW", { timeZone: "Asia/Taipei", weekday: "short" }).format(date);
  return `${md} ${wd}`;
}

/** 下午 8:00 style, Taipei time. */
export function timeLabel(at: string) {
  return new Intl.DateTimeFormat("zh-TW", { timeZone: "Asia/Taipei", hour: "numeric", minute: "2-digit", hour12: false }).format(new Date(at));
}

export type DailyDay = { ymd: string; label: string; posts: DailyPostSummary[] };

/** Newest day first; within a day, newest post first (the order the list already has). */
export function groupByDay(posts: DailyPostSummary[], now = new Date()): DailyDay[] {
  const days: DailyDay[] = [];
  for (const post of posts) {
    const ymd = taipeiDay(post.publishAt);
    let day = days.find((d) => d.ymd === ymd);
    if (!day) days.push(day = { ymd, label: dayLabel(ymd, now), posts: [] });
    day.posts.push(post);
  }
  return days.sort((a, b) => b.ymd.localeCompare(a.ymd));
}

/** A reading's text as paragraphs: blank lines split, single line breaks stay inside a paragraph. */
export function paragraphs(text: string) {
  return text.replace(/\r\n?/g, "\n").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
}

/** The IG text without its hashtags, for the page's short description. */
export function captionLead(caption: string, max = 90) {
  const lines = caption.replace(/\r\n?/g, "\n").split("\n").map((line) => line.trim()).filter((line) => line && !line.startsWith("#"));
  const lead = lines.slice(0, 3).join(" ");
  const chars = [...lead];
  return chars.length > max ? `${chars.slice(0, max).join("")}…` : lead;
}

/* ---------- what Zola (or her sync) sends ---------- */

const str = (value: unknown, limit: number) => (typeof value === "string" ? value.replace(/\r\n?/g, "\n").trim().slice(0, limit) : "");
// Pictures live in the site's own picture store, never on Instagram's servers (their addresses expire).
const STORED_IMAGE = /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/daily\/[A-Za-z0-9_\-/.]+$/;
export const isStoredImage = (value: unknown): value is string => typeof value === "string" && STORED_IMAGE.test(value);
const IG_URL = /^https:\/\/www\.instagram\.com\/(?:[a-z0-9._]+\/)?(?:p|reel)\/[A-Za-z0-9_-]+\/?$/;

export const LIMITS = { title: 80, caption: 2600, label: 24, sectionTitle: 60, text: 3000, sections: 16, slides: 20, hook: 400, giftText: 4000 } as const;

export function parseDailyPostInput(body: unknown): { ok: true; post: DailyPost } | { ok: false; error: string } {
  const input = (body ?? {}) as Record<string, unknown>;
  const id = str(input.id, 24);
  if (!isDailyId(id)) return { ok: false, error: "貼文代號要是 IG 網址裡的那串英數字。" };
  if (!isDailyAccount(input.account)) return { ok: false, error: "請選是哪個帳號的貼文。" };
  const kind = typeof input.kind === "string" && input.kind in DAILY_KINDS ? input.kind as DailyKind : null;
  if (!kind) return { ok: false, error: "請選貼文類型。" };
  const title = str(input.title, LIMITS.title);
  if (!title) return { ok: false, error: "請填標題。" };
  const publishAt = typeof input.publishAt === "string" && Number.isFinite(Date.parse(input.publishAt)) ? new Date(input.publishAt).toISOString() : null;
  if (!publishAt) return { ok: false, error: "請設定公開時間（IG 發文時間）。" };
  const status = input.status === "scheduled" ? "scheduled" : "draft";
  const data = (input.data ?? {}) as Record<string, unknown>;

  const slidesIn = Array.isArray(data.slides) ? data.slides : [];
  if (!slidesIn.length || slidesIn.length > LIMITS.slides || !slidesIn.every(isStoredImage)) return { ok: false, error: "需要 1～20 張存在網站上的貼文圖片。" };
  const slides = slidesIn as string[];

  const sectionsIn = Array.isArray(data.sections) ? data.sections : [];
  if (sectionsIn.length > LIMITS.sections) return { ok: false, error: "解析最多 16 段。" };
  const sections: DailySection[] = [];
  for (const raw of sectionsIn) {
    const part = (raw ?? {}) as Record<string, unknown>;
    const section = { label: str(part.label, LIMITS.label), title: str(part.title, LIMITS.sectionTitle), text: str(part.text, LIMITS.text) };
    if (!section.text) return { ok: false, error: "每一段解析都要有內容。" };
    sections.push(section);
  }

  let gift: DailyGift | null = null;
  if (data.gift && typeof data.gift === "object") {
    const raw = data.gift as Record<string, unknown>;
    const image = raw.image == null || raw.image === "" ? null : raw.image;
    if (image !== null && !isStoredImage(image)) return { ok: false, error: "贈品圖片要先存到網站上。" };
    const text = str(raw.text, LIMITS.giftText);
    if (text || image) gift = { title: str(raw.title, LIMITS.sectionTitle) || "贈品", text, image: image as string | null };
  }

  // 解析直接免費看: a post goes public only with its reading on it.
  if (status === "scheduled" && !sections.length && !gift) return { ok: false, error: "要有解析或贈品才能公開。" };
  const igUrl = typeof data.igUrl === "string" && IG_URL.test(data.igUrl) ? data.igUrl : `https://www.instagram.com/p/${id}/`;

  return { ok: true, post: { id, account: input.account, kind, title, publishAt, status, data: {
    slides, caption: str(data.caption, LIMITS.caption), igUrl, sections, gift, hook: str(data.hook, LIMITS.hook), video: data.video === true || kind === "reel",
  } } };
}

/** Every stored picture a post points at, so they can go when the post does. */
export function dailyImages(post: DailyPost) {
  return [...post.data.slides, post.data.gift?.image ?? null].filter(isStoredImage);
}

/* ---------- pictures fetched from Instagram for the sync ---------- */

// The sync hands the server the post's own picture addresses on Instagram's servers; the server fetches
// them once and keeps its own copy. Only those servers, only https, only a picture.
const IG_IMAGE_HOSTS = [/\.cdninstagram\.com$/, /\.fbcdn\.net$/];
export function isInstagramImageUrl(value: string) {
  let url: URL;
  try { url = new URL(value); } catch { return false; }
  return url.protocol === "https:" && !url.port && !url.username && IG_IMAGE_HOSTS.some((host) => host.test(url.hostname));
}

export const IMAGE_SLOT = /^(s(?:[1-9]|1\d|20)|gift)$/;

/* ---------- reading a post from its public Instagram embed ---------- */

const SHORTCODE_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

/** When a post went up, read from its shortcode (the media id's upper bits are milliseconds since 2011-08-24). */
export function instagramPostTime(shortcode: string) {
  if (!/^[A-Za-z0-9_-]{11}/.test(shortcode)) return null;
  let id = BigInt(0);
  for (const ch of shortcode.slice(0, 11)) id = id * BigInt(64) + BigInt(SHORTCODE_ALPHABET.indexOf(ch));
  const ms = Number(id >> BigInt(23)) + 1314220021721;
  return Number.isFinite(ms) ? new Date(ms).toISOString() : null;
}

export type InstagramEmbed = { owner: string; caption: string; isVideo: boolean; images: string[] };

/** The public embed page (instagram.com/p/<id>/embed/captioned/) carries the post's data as contextJSON: the
 *  owner, the caption, and each picture's address (a Reel: its cover). Anything unexpected gives null. */
export function parseInstagramEmbed(html: string, shortcode: string): InstagramEmbed | null {
  const match = /"contextJSON":"((?:[^"\\]|\\.)*)"/.exec(html);
  if (!match) return null;
  let media: Record<string, unknown> | undefined;
  try {
    const context = JSON.parse(JSON.parse(`"${match[1]}"`)) as { gql_data?: { shortcode_media?: Record<string, unknown> } };
    media = context.gql_data?.shortcode_media;
  } catch {
    return null;
  }
  if (!media || media.shortcode !== shortcode) return null;
  const owner = (media.owner as { username?: unknown } | undefined)?.username;
  const captionEdges = (media.edge_media_to_caption as { edges?: { node?: { text?: unknown } }[] } | undefined)?.edges;
  const caption = typeof captionEdges?.[0]?.node?.text === "string" ? captionEdges[0].node.text as string : "";
  const children = (media.edge_sidecar_to_children as { edges?: { node?: { display_url?: unknown } }[] } | undefined)?.edges;
  const raw = children?.length ? children.map((edge) => edge.node?.display_url) : [media.display_url];
  const images = raw.filter((url): url is string => typeof url === "string" && isInstagramImageUrl(url));
  if (typeof owner !== "string" || !images.length || images.length !== raw.length) return null;
  return { owner, caption, isVideo: media.is_video === true, images: images.slice(0, LIMITS.slides) };
}

/** Which of Zola's accounts an Instagram user name is, if any. */
export function accountOf(username: string): DailyAccount | null {
  const found = ACCOUNT_ORDER.find((key) => DAILY_ACCOUNTS[key].handle === username);
  return found ?? null;
}
