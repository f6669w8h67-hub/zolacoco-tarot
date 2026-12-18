import { publishedPosts, postSummary } from "@/lib/public-ig-posts";
export const dynamic = "force-dynamic";
export async function GET() {
  return Response.json({posts: publishedPosts().map(postSummary)}, {
    headers: {"Cache-Control":"public, max-age=60","Access-Control-Allow-Origin":"https://zolacoco.com","Vary":"Origin"}
  });
}
