// zolacoco.com is the site. Zola, 2026-12-14: 「我網站不要再是用 Vercel 點 app，我已經有專屬的網站是 zolacoco.com」.
//
// zolacoco.com runs the same site on Cloudflare, with the same Clerk accounts and the same database, so the
// old Vercel address sends every page visit there (301, same path and query). It keeps answering what is
// not a page:
//   /api/*        the daily membership-reminder cron runs on Vercel (vercel.json), and the public pages'
//                 visit counter posts to /api/quizzes/traffic here; a redirect would stop both.
//   static files  never reach the proxy (see its matcher), so older pages that load them keep working.
// Only the production address moves. Vercel's preview addresses stay as they are, for checking changes.
export const OFFICIAL_ORIGIN = "https://zolacoco.com";
export const OLD_HOST = "zolacoco-tarot.vercel.app";

/** Where a request to the old address should go instead, or null when it stays. */
export function officialRedirect(url: URL, method: string): string | null {
  if (url.hostname !== OLD_HOST) return null;
  if (method !== "GET" && method !== "HEAD") return null;
  if (/^\/(api|trpc)(\/|$)/.test(url.pathname)) return null;
  // Sign-in hand-offs and RSC markers belong to the old address's session; they mean nothing on zolacoco.com.
  const query = [...url.searchParams]
    .filter(([key]) => !key.startsWith("__clerk") && key !== "_rsc")
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join("&");
  return `${OFFICIAL_ORIGIN}${url.pathname}${query ? `?${query}` : ""}`;
}
