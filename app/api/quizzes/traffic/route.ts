import { countPublicEvent, parsePublicEvent } from "@/lib/public-traffic";

export const dynamic = "force-dynamic";

const origin = "https://zolacoco.com";
const maxBytes = 192;
function reply(status: number) {
  const headers: Record<string, string> = { "Cache-Control": "no-store", "Vary": "Origin" };
  if (status !== 403) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Methods"] = "POST";
    headers["Access-Control-Allow-Headers"] = "Content-Type";
  }
  return new Response(null, { status, headers });
}

export function OPTIONS(request: Request) {
  return reply(request.headers.get("origin") === origin &&
    request.headers.get("access-control-request-method") === "POST" ? 204 : 403);
}

// Only a tiny, ASCII-enumerated JSON object. Bound the stream even when no Content-Length was sent.
async function readEvent(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (text.length + value.byteLength > maxBytes) {
        await reader.cancel();
        return null;
      }
      text += String.fromCharCode(...value);
    }
    return parsePublicEvent(JSON.parse(text));
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

export async function POST(request: Request) {
  const h = request.headers;
  if (h.get("origin") !== origin || h.has("authorization") || h.has("cookie")) return reply(403);
  if (!/^text\/plain(?:\s*;\s*charset\s*=\s*"?utf-8"?)?$/i.test(h.get("content-type") ?? "")) return reply(415);
  if (Number(h.get("content-length")) > maxBytes) return reply(413);
  const event = await readEvent(request);
  if (!event) return reply(400);

  // The platform's own client address is only used for short-lived abuse control.
  const address = (h.get("x-real-ip") || h.get("x-vercel-forwarded-for") || "unknown").split(",")[0].trim().slice(0, 64);
  try {
    return reply(await countPublicEvent(event, address) ? 204 : 429);
  } catch {
    return reply(503);
  }
}
