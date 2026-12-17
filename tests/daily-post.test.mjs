import assert from "node:assert/strict";
import test from "node:test";
import { loadTypescript } from "./helpers/load-typescript.mjs";

// 每日貼文解析 (Zola 2026-12-17): the three IG accounts' posts go up at their IG time, readings free, no account.
const daily = await loadTypescript("lib/daily-post.ts");
const access = await loadTypescript("lib/membership-access.ts");
const plain = (value) => JSON.parse(JSON.stringify(value));
const blob = (name) => `https://abc123.public.blob.vercel-storage.com/daily/DhCRSAhDbLt/${name}`;

const input = (over = {}) => ({
  id: "DhCRSAhDbLt", account: "main", kind: "quiz", title: "直覺選一張，看他最不敢讓妳知道的心事",
  publishAt: "2026-12-17T12:00:11+08:00", status: "scheduled",
  data: {
    slides: [blob("s1.webp"), blob("s2.webp")], caption: "有些話 🤫\n他想過很多次\n\n#心理測驗",
    sections: [{ label: "A", title: "", text: "第一段。\n\n第二段。" }, { label: "B", title: "", text: "B 的解析。" }],
    hook: "想知道更多，歡迎私訊告訴我。",
  },
  ...over,
});

test("a post with its pictures and reading goes in, at its IG time, with its Instagram address", () => {
  const checked = daily.parseDailyPostInput(input());
  assert.equal(checked.ok, true, checked.error);
  assert.equal(checked.post.publishAt, "2026-12-17T04:00:11.000Z");
  assert.equal(checked.post.data.igUrl, "https://www.instagram.com/p/DhCRSAhDbLt/");
  assert.equal(checked.post.data.video, false);
  assert.equal(daily.parseDailyPostInput(input({ kind: "reel" })).post.data.video, true, "a Reel's video stays on Instagram");
});

test("only the site's own stored pictures, never Instagram's expiring links", () => {
  const ig = "https://scontent-tpe1-1.cdninstagram.com/v/t51/abc.jpg?stp=1";
  assert.equal(daily.parseDailyPostInput(input({ data: { ...input().data, slides: [ig] } })).ok, false);
  assert.equal(daily.parseDailyPostInput(input({ data: { ...input().data, slides: [] } })).ok, false);
  assert.equal(daily.parseDailyPostInput(input({ data: { ...input().data, gift: { title: "清單", text: "", image: ig } } })).ok, false);
  assert.equal(daily.isInstagramImageUrl(ig), true, "the sync may hand the server an Instagram picture to fetch");
  assert.equal(daily.isInstagramImageUrl("https://scontent.xx.fbcdn.net/a.jpg"), true);
  for (const bad of ["http://scontent.cdninstagram.com/a.jpg", "https://evil.com/cdninstagram.com/a.jpg", "https://cdninstagram.com.evil.com/a.jpg", "https://a.cdninstagram.com:8443/a.jpg", "javascript:alert(1)"]) {
    assert.equal(daily.isInstagramImageUrl(bad), false, bad);
  }
});

test("a public post needs its reading on it; a draft may wait for one", () => {
  const empty = { ...input().data, sections: [] };
  assert.equal(daily.parseDailyPostInput(input({ data: empty })).ok, false);
  assert.equal(daily.parseDailyPostInput(input({ status: "draft", data: empty })).ok, true);
  assert.equal(daily.parseDailyPostInput(input({ data: { ...empty, gift: { title: "", text: "15 句不冷場清單", image: null } } })).post.data.gift.title, "贈品");
  assert.equal(daily.parseDailyPostInput(input({ data: { ...input().data, sections: [{ label: "A", text: "" }] } })).ok, false, "no empty part");
});

test("bad ids, accounts, kinds and times are turned away", () => {
  assert.equal(daily.parseDailyPostInput(input({ id: "../x" })).ok, false);
  assert.equal(daily.parseDailyPostInput(input({ account: "other" })).ok, false);
  assert.equal(daily.parseDailyPostInput(input({ kind: "ad" })).ok, false);
  assert.equal(daily.parseDailyPostInput(input({ publishAt: "soon" })).ok, false);
  assert.equal(daily.parseDailyPostInput(input({ title: "  " })).ok, false);
});

test("a post shows only once its time has come", () => {
  const now = new Date("2026-12-17T04:30:00Z");
  assert.equal(daily.isPublished({ status: "scheduled", publishAt: "2026-12-17T04:00:11Z" }, now), true);
  assert.equal(daily.isPublished({ status: "scheduled", publishAt: "2026-12-17T12:00:00Z" }, now), false, "tonight's post is not out yet");
  assert.equal(daily.isPublished({ status: "draft", publishAt: "2026-12-17T04:00:11Z" }, now), false);
});

test("posts are grouped by Taipei day: 今天, 昨天, then dated", () => {
  const now = new Date("2026-12-17T05:00:00Z");
  const post = (id, publishAt) => ({ id, account: "main", kind: "quiz", title: id, publishAt, cover: "", parts: 3 });
  const days = daily.groupByDay([post("a", "2026-12-17T04:00:00Z"), post("b", "2026-12-16T23:00:00Z"), post("c", "2026-12-16T13:00:00Z"), post("d", "2026-12-15T12:00:00Z")], now);
  assert.deepEqual(plain(days.map((day) => [day.label, day.posts.map((p) => p.id)])), [["今天", ["a", "b"]], ["昨天", ["c"]], ["12月15日 週二", ["d"]]]);
  assert.equal(daily.timeLabel("2026-12-17T12:00:00Z"), "20:00");
});

test("readings split into paragraphs; the description leaves out hashtags", () => {
  assert.deepEqual(plain(daily.paragraphs("一\n二\n\n三\r\n\r\n")), ["一\n二", "三"]);
  assert.equal(daily.captionLead("有些話 🤫\n他想過很多次\n\n#心理測驗 #曖昧"), "有些話 🤫 他想過很多次");
});

test("the section and its pictures are open to everyone; its admin calls check Zola themselves", () => {
  assert.equal(access.isPublicMembershipPage("/daily"), true);
  assert.equal(access.isPublicMembershipPage("/daily/DhCRSAhDbLt"), true);
  assert.equal(access.isMembershipServiceRoute("/api/daily-posts/admin"), true);
  assert.equal(access.isMembershipServiceRoute("/api/daily-posts/admin/image"), true);
});

test("an IG post's time comes from its shortcode", () => {
  assert.equal(daily.instagramPostTime("DhCRSAhDbLt").slice(0, 16), "2026-12-17T04:00");
  assert.equal(daily.instagramPostTime("short"), null);
});

test("the public embed page gives the owner, caption and every picture; anything odd gives null", () => {
  const media = (over = {}) => ({
    __typename: "GraphSidecar", shortcode: "DhCRSAhDbLt", is_video: false, display_url: "https://scontent-tpe1-1.cdninstagram.com/v/cover.jpg?x=1",
    owner: { username: "zolacoco_tarot" }, edge_media_to_caption: { edges: [{ node: { text: "有些話 🤫\n#心理測驗" } }] },
    edge_sidecar_to_children: { edges: [1, 2].map((n) => ({ node: { display_url: `https://scontent-tpe1-1.cdninstagram.com/v/${n}.jpg?x=1` } })) },
    ...over,
  });
  // contextJSON sits in the page as a JSON string inside JSON
  const page = (m) => `<script>{"contextJSON":${JSON.stringify(JSON.stringify({ context: {}, gql_data: { shortcode_media: m } }))}}</script>`;
  const parsed = plain(daily.parseInstagramEmbed(page(media()), "DhCRSAhDbLt"));
  assert.deepEqual(parsed, { owner: "zolacoco_tarot", caption: "有些話 🤫\n#心理測驗", isVideo: false, images: ["https://scontent-tpe1-1.cdninstagram.com/v/1.jpg?x=1", "https://scontent-tpe1-1.cdninstagram.com/v/2.jpg?x=1"] });
  const reel = plain(daily.parseInstagramEmbed(page(media({ is_video: true, edge_sidecar_to_children: undefined })), "DhCRSAhDbLt"));
  assert.deepEqual(reel.images, ["https://scontent-tpe1-1.cdninstagram.com/v/cover.jpg?x=1"], "a Reel gives its cover");
  assert.equal(reel.isVideo, true);
  assert.equal(daily.parseInstagramEmbed(page(media()), "OtherCode12"), null, "the page must be the post asked for");
  assert.equal(daily.parseInstagramEmbed(page(media({ display_url: "https://evil.example/x.jpg", edge_sidecar_to_children: undefined })), "DhCRSAhDbLt"), null);
  assert.equal(daily.parseInstagramEmbed("<html>login</html>", "DhCRSAhDbLt"), null);
  assert.equal(daily.accountOf("zolacoco_teacher"), "teacher");
  assert.equal(daily.accountOf("someone_else"), null);
});
