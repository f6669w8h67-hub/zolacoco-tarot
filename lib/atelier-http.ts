import { MembershipError } from "@/lib/membership";

export type Input = Record<string, unknown>;

export function reject(status = 400, reason = "INVALID_REQUEST"): never {
  throw new MembershipError(reason, status);
}

function json(data: unknown, status: number) {
  return Response.json(data, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      "Vary": "Cookie, Authorization",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function respond(task: () => Promise<unknown>) {
  try {
    return json(await task(), 200);
  } catch (error) {
    if (error instanceof MembershipError) return json({ error: error.message }, error.status);
    // Driver errors can include bound values. Never put them in the response or logs.
    return json({ error: "ATELIER_SERVICE_ERROR" }, 500);
  }
}

export async function parseAction(request: Request): Promise<Input> {
  const origin = request.headers.get("origin");
  const site = request.headers.get("sec-fetch-site");
  if ((origin !== null && origin !== new URL(request.url).origin) || (site && site !== "same-origin")) {
    reject(403, "FORBIDDEN");
  }
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") reject();
  const max = 24576;
  if (Number(request.headers.get("content-length")) > max) reject(413);
  const reader = request.body?.getReader();
  if (!reader) reject();
  const data = new Uint8Array(max);
  let length = 0;
  for (;;) {
    const part = await reader.read();
    if (part.done) break;
    if (length + part.value.length > max) {
      await reader.cancel();
      reject(413);
    }
    data.set(part.value, length);
    length += part.value.length;
  }
  const value: unknown = await new Response(data.subarray(0, length)).json().catch(() => null);
  if (!value || typeof value !== "object" || Array.isArray(value)) reject();
  return value as Input;
}

export function id(value: unknown) {
  if (typeof value !== "string" || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)) reject();
  return value;
}

export function field(value: unknown, max: number, optional = false) {
  if (optional && value === undefined) return "";
  if (typeof value !== "string") reject();
  const s = value.replace(/\r\n?/g, "\n").trim();
  if ((!optional && !s) || s.length > max || s.includes("\0")) reject();
  return s;
}

export function boolean(value: unknown) {
  if (typeof value !== "boolean") reject();
  return value;
}

export function found(rows: unknown[]) {
  if (!rows.length) reject(404, "NOT_FOUND");
}
