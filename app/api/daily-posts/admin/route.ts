// 每日貼文解析 (Zola only): every post with drafts (GET), save one (POST), take one down for good (DELETE ?id=).
// The sync that runs after each IG posting time uses these with Zola's own signed-in session.
import { del } from "@vercel/blob";
import { dailyImages, isDailyId, parseDailyPostInput } from "@/lib/daily-post";
import { deleteDailyPost, listAllDailyPosts, saveDailyPost } from "@/lib/daily-post-store";
import { membershipErrorResponse, requireAdmin } from "@/lib/membership";

export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store" };

export async function GET() {
  try {
    await requireAdmin();
    const posts = await listAllDailyPosts();
    return Response.json({ posts }, { headers: noStore });
  } catch (error) {
    return membershipErrorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    let body: unknown;
    try { body = await request.json(); } catch { return Response.json({ error: "資料格式不正確，請重新整理後再試一次。" }, { status: 400, headers: noStore }); }
    const checked = parseDailyPostInput(body);
    if (!checked.ok) return Response.json({ error: checked.error }, { status: 400, headers: noStore });
    return Response.json({ post: await saveDailyPost(checked.post) }, { headers: noStore });
  } catch (error) {
    return membershipErrorResponse(error);
  }
}

export async function DELETE(request: Request) {
  try {
    await requireAdmin();
    const id = new URL(request.url).searchParams.get("id") ?? "";
    if (!isDailyId(id)) return Response.json({ error: "找不到這篇貼文。" }, { status: 400, headers: noStore });
    const removed = await deleteDailyPost(id);
    if (!removed) return Response.json({ error: "找不到這篇貼文。" }, { status: 404, headers: noStore });
    const images = dailyImages(removed);
    if (images.length && process.env.BLOB_READ_WRITE_TOKEN) await del(images).catch((error) => console.error("daily_image_delete_failed", error));
    return Response.json({ ok: true }, { headers: noStore });
  } catch (error) {
    return membershipErrorResponse(error);
  }
}
