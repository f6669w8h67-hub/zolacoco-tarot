import { neon } from "@neondatabase/serverless";
import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";

import {
  allowsMembershipPreview,
  hasMemberAccess,
  isClerkConfigured,
  isCoachingPage,
  isCoachingRoute,
  isMembershipServiceRoute,
  isPublicMembershipPage,
  isStudentPage,
  isStudentRoute,
} from "./lib/membership-access";
import { officialRedirect } from "./lib/official-site";
import { hasTrialAccess, isVisitorTrialPage } from "./lib/visitor-trial";

const configured = isClerkConfigured(process.env);

function unavailable(request: NextRequest, error: string) {
  const headers = { "Cache-Control": "no-store" };
  return /^\/(api|trpc)(\/|$)/.test(request.nextUrl.pathname)
    ? Response.json({ error }, { status: 503, headers })
    : new Response("會員服務暫時無法使用，請稍後再試或聯絡 Zola。", { status: 503, headers });
}

const handler = configured ? clerkMiddleware(async (clerkAuth, request) => {
  if (isPublicMembershipPage(request.nextUrl.pathname) || isMembershipServiceRoute(request.nextUrl.pathname)) return NextResponse.next();
  // /practice shows signed-out visitors its own short note; its data APIs still need a signed-in student.
  if (isStudentPage(request.nextUrl.pathname)) return NextResponse.next();
  // So does /journal (七日陪跑筆記); its notes come only from the coaching APIs below.
  if (isCoachingPage(request.nextUrl.pathname)) return NextResponse.next();

  const session = await clerkAuth();
  if (!session.userId) {
    // 免費體驗: signed-out visitors may look at the homepage, 靈擺 and 星骰 (never an API); the pages ask
    // them to register before playing.
    if (isVisitorTrialPage(request.nextUrl.pathname)) return NextResponse.next();
    if (/^\/(api|trpc)(\/|$)/.test(request.nextUrl.pathname)) {
      return Response.json({ error: "UNAUTHENTICATED" }, { status: 401 });
    }
    return session.redirectToSignIn({ returnBackUrl: request.url });
  }
  // Students need not hold VIP months: the practice page and APIs check the student on the server.
  if (isStudentRoute(request.nextUrl.pathname)) return NextResponse.next();
  // 陪跑中 members need not hold VIP months either: /journal and every coaching API check the person itself.
  if (isCoachingRoute(request.nextUrl.pathname)) return NextResponse.next();
  if (!process.env.DATABASE_URL) return unavailable(request, "MEMBERSHIP_NOT_CONFIGURED");

  let rows;
  try {
    const sql = neon(process.env.DATABASE_URL);
    rows = await sql`
      SELECT role, status, access_expires_at
      FROM members
      WHERE clerk_user_id = ${session.userId}
      LIMIT 1
    `;
  } catch (error) {
    console.error("[membership-proxy] member lookup failed", {
      pathname: request.nextUrl.pathname,
      error: error instanceof Error ? error.message : String(error),
    });
    return unavailable(request, "MEMBERSHIP_SERVICE_ERROR");
  }
  const member = rows[0] as { role?: string; status?: string; access_expires_at?: string | null } | undefined;
  const allowed = hasMemberAccess(member);
  if (allowed) return NextResponse.next();
  // 免費體驗: a registered account Zola has not activated yet may play on these three pages, including
  // one that has just signed up and has no member row yet (the page's first check creates it as pending).
  if ((!member || hasTrialAccess(member)) && isVisitorTrialPage(request.nextUrl.pathname)) return NextResponse.next();

  if (/^\/(api|trpc)(\/|$)/.test(request.nextUrl.pathname)) {
    return Response.json({ error: member?.status === "active" ? "MEMBERSHIP_EXPIRED" : member?.status?.toUpperCase() ?? "MEMBERSHIP_REQUIRED" }, { status: 403 });
  }
  return NextResponse.redirect(new URL("/account", request.url));
}, {
  // Signed-out visitors go to the site's own pearl /sign-in (with Clerk's redirect_url back to where they
  // were going), never Clerk's hosted Account Portal. Who may enter is decided above, unchanged.
  signInUrl: "/sign-in",
  signUpUrl: "/sign-up",
}) : null;

// Standalone documents contain no account data. Only these exact paths can
// reach these files. Member tools, RSC requests and APIs retain the existing gate.
const publicDocuments = new Map<string, string>([
  ["/", "/zola-tarot/page-home.html"],
  ["/tarot-teacher", "/zola-tarot/page-teacher.html"],
  ["/tarot-test", "/zola-tarot/page-tarot.html"],
  ["/tarot-test/feelings", "/zola-tarot/page-feelings.html"],
  ["/tarot-test/reunion", "/zola-tarot/page-reunion.html"],
  ["/tarot-test/dating", "/zola-tarot/page-dating.html"],
  ["/services", "/zola-tarot/page-services.html"],
  ["/tarot-test/silence", "/zola-tarot/page-silence.html"],
  ["/tarot-test/new-love", "/zola-tarot/page-new-love.html"],
  ["/tarot-test/guide/major", "/zola-tarot/page-guide-major.html"],
  ["/tarot-test/guide/wands", "/zola-tarot/page-guide-wands.html"],
  ["/tarot-test/guide/cups", "/zola-tarot/page-guide-cups.html"],
  ["/tarot-test/guide/swords", "/zola-tarot/page-guide-swords.html"],
  ["/tarot-test/guide/pentacles", "/zola-tarot/page-guide-pentacles.html"],
  ["/tarot-test/guide", "/zola-tarot/page-guide.html"],
  ["/tarot-test/notes/signs-of-interest", "/zola-tarot/page-signs-of-interest.html"],
  ["/tarot-test/notes/talk-about-dating", "/zola-tarot/page-talk-about-dating.html"],
  ["/tarot-test/notes/before-reunion", "/zola-tarot/page-before-reunion.html"],
  ["/tarot-test/notes", "/zola-tarot/page-notes.html"],
  ["/tarot-test/daily", "/zola-tarot/page-daily.html"],
]);

export default function proxy(request: NextRequest, event: NextFetchEvent) {
  // The old Vercel address: pages move to zolacoco.com (lib/official-site.ts); APIs stay.
  const official = officialRedirect(new URL(request.url), request.method);
  if (official) return NextResponse.redirect(official, 301);
  if (request.method === "GET" || request.method === "HEAD") {
    const { pathname, searchParams } = request.nextUrl;
    // Public readers should not need a Clerk handshake. The handlers filter out
    // drafts and future content. No admin, tracking or mutation route matches.
    if (/^\/quizzes(?:\/F?\d{10}|\/posts\/[A-Za-z0-9_-]{5,32})?\/?$/.test(pathname) ||
        /^\/api\/quizzes(?:\/posts)?\/?$/.test(pathname)) {
      return NextResponse.next();
    }
    if (pathname === "/robots.txt" || pathname === "/sitemap.xml" || pathname === "/zola-tarot/OFL.txt") {
      return NextResponse.next();
    }
    const documentPath = publicDocuments.get(pathname);
    const originalApp = pathname === "/" && (
      searchParams.has("member") || searchParams.has("tool") ||
      searchParams.has("_rsc") || request.headers.has("rsc") ||
      [...searchParams.keys()].some(key => key.startsWith("__clerk"))
    );
    if (documentPath && !originalApp) {
      const destination = new URL(documentPath, request.url);
      return NextResponse.rewrite(destination);
    }
  }
  if (!handler) {
    if (isPublicMembershipPage(request.nextUrl.pathname) || isStudentPage(request.nextUrl.pathname) || isCoachingPage(request.nextUrl.pathname)) return NextResponse.next();
    if (allowsMembershipPreview(process.env) && !isMembershipServiceRoute(request.nextUrl.pathname)) {
      return NextResponse.next();
    }
    return unavailable(request, "MEMBERSHIP_NOT_CONFIGURED");
  }
  return handler(request, event);
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
