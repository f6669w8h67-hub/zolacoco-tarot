import raw from "./public-ig-posts.json";

export type PostAccount = "main" | "relationship" | "teacher";
export type PublicPost = { id: string; account: PostAccount; title: string; publishedAt: string; url: string; caption: string; reading: string[]; code: string; complete: boolean };
export const POST_ACCOUNTS: Record<PostAccount, { label: string; handle: string }> = {
  main: {label:"心理測驗",handle:"@zolacoco_tarot"},
  relationship: {label:"感情專欄",handle:"@zolacoco_tarotse"},
  teacher: {label:"塔羅教學",handle:"@zolacoco_teacher"},
};
// This manifest contains only verified publicly published content, never private working notes.
const posts = raw as PublicPost[];
export function publishedPosts(now = new Date()) {
  return posts.filter(p => Date.parse(p.publishedAt) <= now.getTime())
    .sort((a,b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
}
export function publishedPost(id: string) {
  return publishedPosts().find(post => post.id === id);
}
export function postSummary(p: PublicPost) {
  const {id,account,title,publishedAt,complete} = p;
  return {id,account,title,publishedAt,complete};
}
