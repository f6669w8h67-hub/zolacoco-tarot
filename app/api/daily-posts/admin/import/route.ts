// 每日貼文解析 (Zola only): bring one IG post's pictures onto the site. POST {id} with the post's shortcode:
// the server reads the post's public embed page, keeps its own copy of every picture (Instagram's picture
// addresses expire), and answers with what the post is — whose, when, its text, and the stored pictures.
// The readings are added separately (POST /api/daily-posts/admin). Only Zola's three accounts are taken.
import { put } from "@vercel/blob";
import { checkUploadedImage, sniffImage } from "@/lib/image-sniff";
import { accountOf, instagramPostTime, isDailyId, parseInstagramEmbed } from "@/lib/daily-post";
import { membershipErrorResponse, requireAdmin } from "@/lib/membership";

export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store" };
const MAX_BYTES = 6 * 1024 * 1024;
const bad = (error: string, status = 400) => Response.json({ error }, { status, headers: noStore });
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

export async function POST(request: Request) {
  try {
    await requireAdmin();
    if (!process.env.BLOB_READ_WRITE_TOKEN) return bad("網站的圖片空間還沒建立，請先在 Vercel 建立 Blob 並接到這個專案。", 503);
    let body: Record<string, unknown>;
    try { body = await request.json(); } catch { return bad("資料格式不正確。"); }
    const id = String(body.id ?? "");
    if (!isDailyId(id)) return bad("貼文代號要是 IG 網址裡的那串英數字。");

    let html: string;
    try {
      const page = await fetch(`https://www.instagram.com/p/${id}/embed/captioned/`, { headers: { "User-Agent": UA, "Accept-Language": "zh-TW,zh;q=0.9" }, redirect: "follow", signal: AbortSignal.timeout(15_000) });
      if (!page.ok) return bad(`Instagram 沒有給這篇的公開資料（${page.status}）。`, 502);
      html = await page.text();
    } catch {
      return bad("連不到 Instagram，請稍後再試。", 502);
    }
    const embed = parseInstagramEmbed(html, id);
    if (!embed) return bad("讀不到這篇的圖片，可能是 Instagram 改了頁面，請改用上傳圖片。", 502);
    const account = accountOf(embed.owner);
    if (!account) return bad("這篇不是 Zola 三個帳號的貼文。");

    const slides: string[] = [];
    for (const [i, url] of embed.images.entries()) {
      let bytes: Uint8Array<ArrayBuffer>;
      try {
        const response = await fetch(url, { headers: { "User-Agent": UA }, redirect: "error", signal: AbortSignal.timeout(15_000) });
        if (!response.ok) return bad(`第 ${i + 1} 張圖抓不下來（${response.status}）。`, 502);
        bytes = new Uint8Array(await response.arrayBuffer());
      } catch {
        return bad(`第 ${i + 1} 張圖抓不下來，請稍後再試。`, 502);
      }
      if (bytes.length > MAX_BYTES) return bad(`第 ${i + 1} 張圖太大了。`);
      const type = sniffImage(bytes)?.type ?? "";
      const checked = checkUploadedImage(bytes, type);
      if (!checked.ok) return bad(`第 ${i + 1} 張：${checked.error}`);
      const extension = checked.image.type === "image/webp" ? "webp" : checked.image.type === "image/png" ? "png" : "jpg";
      const blob = await put(`daily/${id}/s${i + 1}.${extension}`, new Blob([bytes], { type: checked.image.type }), { access: "public", addRandomSuffix: true, contentType: checked.image.type, cacheControlMaxAge: 60 * 60 * 24 * 365 });
      slides.push(blob.url);
    }
    return Response.json({ id, account, publishAt: instagramPostTime(id), caption: embed.caption, video: embed.isVideo, slides }, { headers: noStore });
  } catch (error) {
    return membershipErrorResponse(error);
  }
}
