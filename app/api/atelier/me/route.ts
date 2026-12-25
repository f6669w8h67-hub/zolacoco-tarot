import { requireActiveMember, syncCurrentMember } from "@/lib/membership";
import { ensureAtelier } from "@/lib/atelier-schema";
import { memberOverview, memberAction } from "@/lib/atelier-member";
import { parseAction, reject, respond } from "@/lib/atelier-http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return respond(async () => {
    const member = await syncCurrentMember();
    await ensureAtelier();
    return memberOverview(member, new URL(request.url).searchParams.get("estate") === "1");
  });
}

export async function POST(request: Request) {
  return respond(async () => {
    const body = await parseAction(request);
    // Withdrawal remains available to the owner after expiry. New writes need VIP.
    const removing = body.action === "withdraw" || body.action === "optOut"
      || (body.action === "roomConsent" && body.roomConsent === false);
    const member = removing ? await syncCurrentMember() : await requireActiveMember();
    // Bound to this session. A tab left open during a user change must not post to the new account.
    if (body.memberId !== member.id) reject(409, "ACCOUNT_CHANGED");
    await ensureAtelier();
    await memberAction(member, body);
    return { ok: true };
  });
}
