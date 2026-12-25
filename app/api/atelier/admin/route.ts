import { requireAdmin } from "@/lib/membership";
import { ensureAtelier } from "@/lib/atelier-schema";
import { adminOverview, adminAction } from "@/lib/atelier-admin";
import { parseAction, respond } from "@/lib/atelier-http";

export const dynamic = "force-dynamic";

export async function GET() {
  return respond(async () => {
    const admin = await requireAdmin();
    await ensureAtelier();
    return adminOverview(admin.id);
  });
}

export async function POST(request: Request) {
  return respond(async () => {
    const body = await parseAction(request);
    const admin = await requireAdmin();
    await ensureAtelier();
    await adminAction(admin.id, body);
    return { ok: true };
  });
}
