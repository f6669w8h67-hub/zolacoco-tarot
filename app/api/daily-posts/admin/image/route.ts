// One 每日貼文 picture (Zola only), kept in the site's own Vercel Blob store; the answer is its public address.
// Either a file (form data {id, slot, file}) or, for the sync, the picture's address on Instagram's servers
// (JSON {id, slot, url}): the server fetches it once, so the site never depends on Instagram's expiring links.
// The files are public, so the bytes are checked to be a whole WebP, JPG or PNG of a sensible size.
import { put } from "@vercel/blob";
import { checkUploadedImage, sniffImage } from "@/lib/image-sniff";
import { IMAGE_SLOT, isDailyId, isInstagramImageUrl } from "@/lib/daily-post";
import { membershipErrorResponse, requireAdmin } from "@/lib/membership";

export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store" };
const TYPES = new Set(["image/webp", "image/jpeg", "image/png"]);
const MAX_BYTES = 6 * 1024 * 1024;
const bad = (error: string, status = 400) => Response.json({ error }, { status, headers: noStore });

type Picture = { bytes: Uint8Array<ArrayBuffer>; type: string };

async function fetchInstagramImage(url: string): Promise<Picture | string> {
  let response: Response;
  try {
    response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(15_000) });
  } catch {
    return "Instagram 的圖片抓不下來，請稍後再試。";
  }
  if (!response.ok) return `Instagram 的圖片抓不下來（${response.status}）。`;
  const type = (response.headers.get("content-type") ?? "").split(";")[0].trim();
  const length = Number(response.headers.get("content-length") ?? 0);
  if (length > MAX_BYTES) return "圖片太大了（上限 6 MB）。";
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.length > MAX_BYTES) return "圖片太大了（上限 6 MB）。";
  // the label Instagram gives is not trusted: the bytes say what the picture is (checked again below)
  return { bytes, type: sniffImage(bytes)?.type ?? type };
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    if (!process.env.BLOB_READ_WRITE_TOKEN) return bad("網站的圖片空間還沒建立，請先在 Vercel 建立 Blob 並接到這個專案。", 503);
    let id = "", slot = "", picture: Picture | string;
    if ((request.headers.get("content-type") ?? "").includes("application/json")) {
      let body: Record<string, unknown>;
      try { body = await request.json(); } catch { return bad("資料格式不正確。"); }
      id = String(body.id ?? ""); slot = String(body.slot ?? "");
      const url = String(body.url ?? "");
      if (!isDailyId(id) || !IMAGE_SLOT.test(slot)) return bad("貼文代號或圖片位置不正確。");
      if (!isInstagramImageUrl(url)) return bad("只收 Instagram 圖片伺服器上的網址。");
      picture = await fetchInstagramImage(url);
    } else {
      let form: FormData;
      try { form = await request.formData(); } catch { return bad("圖片沒有傳過來，請再試一次。"); }
      id = String(form.get("id") ?? ""); slot = String(form.get("slot") ?? "");
      const file = form.get("file");
      if (!isDailyId(id) || !IMAGE_SLOT.test(slot)) return bad("貼文代號或圖片位置不正確。");
      if (!(file instanceof File) || !TYPES.has(file.type)) return bad("只能上傳 WebP、JPG 或 PNG 圖片。");
      if (file.size > MAX_BYTES) return bad("圖片太大了（上限 6 MB）。");
      picture = { bytes: new Uint8Array(await file.arrayBuffer()), type: file.type };
    }
    if (typeof picture === "string") return bad(picture, 502);
    const checked = checkUploadedImage(picture.bytes, picture.type);
    if (!checked.ok) return bad(checked.error);
    const { image } = checked;
    const extension = image.type === "image/webp" ? "webp" : image.type === "image/png" ? "png" : "jpg";
    const blob = await put(`daily/${id}/${slot}.${extension}`, new Blob([picture.bytes], { type: image.type }), { access: "public", addRandomSuffix: true, contentType: image.type, cacheControlMaxAge: 60 * 60 * 24 * 365 });
    return Response.json({ url: blob.url, width: image.width, height: image.height }, { headers: noStore });
  } catch (error) {
    return membershipErrorResponse(error);
  }
}
