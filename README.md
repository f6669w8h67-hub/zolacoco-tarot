# vinext-starter

A clean full-stack starter running on
[vinext](https://github.com/cloudflare/vinext), with optional Cloudflare D1 and
Drizzle support.

## Prerequisites

- Node.js `>=22.13.0`
- Linux with `flock`, `curl`, and GNU `timeout`

## Sites Lifecycle

The Sites lifecycle CLI runs the locked dependency install before returning this checkout. Edit the source under `app/`, then checkpoint when a coherent milestone is ready to inspect or share. The remote Sites builder runs `npm run build` against the pushed commit. Do not repeat install or build as a normal pre-checkpoint step.

## Cloudflare Workers

`wrangler.jsonc` defines the existing Worker, apex domain, static asset handling
and daily reminder. The Vite plugin writes the deployable configuration to
`dist/server/wrangler.json`. Wrangler follows `.wrangler/deploy/config.json` when run
from the repository root after the build. Do not deploy the raw TypeScript entry.

1. Use Linux, Node 24 and `npm ci`. Run `npm run check:cloudflare` from the repository
   root. It builds, type-checks, runs the tests with local fixtures and performs a
   dry run. It does not upload a version or modify live traffic.
2. For Workers Builds, use the same check command. Configure the Clerk publishable
   key as `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` in the build environment as well as
   at runtime. Keep all private keys and database credentials in runtime secrets.
   Use separate test bindings for previews. Never enable membership preview in production.
3. Keep automatic production builds disabled during verification. A staging check
   should cover sign-in, member access, prices and LINE application, plus anonymous
   reads of `/quizzes`, an older quiz, all IG feeds and `/api/quizzes/posts`.
   Use a test account and isolated database. Do not send real reminders.
4. For a reviewed production candidate, `npx wrangler versions upload` stages a
   version without promotion. Confirm the build, active version, existing trigger
   and bindings before routing traffic. Use `npx wrangler deploy` for future
   automatic releases only after approval. Keep the previous version available
   for rollback. The reminder handler skips runs without a configured secret.

`install:ci` is intentionally a single, non-retrying `npm ci`. It refuses a concurrent install for the same project, consumes a matching image-seeded npm cache with `--prefer-offline` while retaining registry fallback for a missing cache object, otherwise downloads and verifies the complete vinext tarball recorded in `package-lock.json`, limits npm to one socket, and terminates a stalled install. `build` applies a short timeout and then validates the Sites artifact. These helpers target Linux and use GNU `timeout`; they are not native macOS scripts.

Scripts that need writable project-scoped home, npm, XDG, and temporary paths use `scripts/sites-env.sh`. The `dev` and `start` scripts honor the caller's runtime environment and keep Wrangler logs inside the checkout. The generated `.sites-runtime/` directory is disposable and ignored by Git.

## Included Shape

- edit site code under `app/`
- `app/chatgpt-auth.ts` provides optional dispatch-owned ChatGPT sign-in helpers
- `.openai/hosting.json` declares optional Sites D1 and R2 bindings
- `vite.config.ts` simulates declared bindings for local development
- `db/index.ts` reads the D1 binding from the Cloudflare Worker environment
- `db/schema.ts` starts intentionally empty
- `examples/d1/` contains an optional D1 example surface
- `drizzle.config.ts` supports local migration generation when needed

## Workspace Auth Headers

OpenAI workspace sites can read the current user's email from
`oai-authenticated-user-email`.

SIWC-authenticated workspace sites may also receive
`oai-authenticated-user-full-name` when the user's SIWC profile has a non-empty
`name` claim. The full-name value is percent-encoded UTF-8 and is accompanied by
`oai-authenticated-user-full-name-encoding: percent-encoded-utf-8`.

Treat the full name as optional and fall back to email when it is absent:

```tsx
import { headers } from "next/headers";

export default async function Home() {
  const requestHeaders = await headers();
  const email = requestHeaders.get("oai-authenticated-user-email");
  const encodedFullName = requestHeaders.get("oai-authenticated-user-full-name");
  const fullName =
    encodedFullName &&
    requestHeaders.get("oai-authenticated-user-full-name-encoding") ===
      "percent-encoded-utf-8"
      ? decodeURIComponent(encodedFullName)
      : null;

  const displayName = fullName ?? email;
  // ...
}
```

## Optional Dispatch-Owned ChatGPT Sign-In

Import the ready-to-use helpers from `app/chatgpt-auth.ts` when the site needs
optional or required ChatGPT sign-in:

- Use `getChatGPTUser()` for optional signed-in UI.
- Use `requireChatGPTUser(returnTo)` for server-rendered pages that should send
  anonymous visitors through Sign in with ChatGPT.
- Use `chatGPTSignInPath(returnTo)` and `chatGPTSignOutPath(returnTo)` for
  browser links or actions.
- Pass a same-origin relative `returnTo` path for the destination after sign-in
  or sign-out. The helper validates and safely encodes it.
- Mark protected pages with `export const dynamic = "force-dynamic"` because
  they depend on per-request identity headers.

Dispatch owns `/signin-with-chatgpt`, `/signout-with-chatgpt`, `/callback`, the
OAuth cookies, and identity header injection. Do not implement app routes for
those reserved paths. Routes that do not import and call the helper remain
anonymous-compatible.

SIWC establishes identity only; it does not prove workspace membership. Use the
Sites hosting platform's access policy controls for workspace-wide restrictions,
or enforce explicit server-side membership or allowlist checks.

Use SIWC for account pages, user-specific dashboards, saved records, and write
actions tied to the current ChatGPT user. Leave public content anonymous.

## Diagnostic Commands

- `npm run install:ci`: perform the one bounded lockfile install
- `npm run dev`: start the Vite/Vinext development server
- `npm run build`: build and validate the deployable Sites artifact
- `npm run start`: start the built Vinext application
- `npm test`: build, validate, and verify the rendered development-preview metadata
- `npm run validate:artifact`: recheck an existing artifact's manifest and ESM `default.fetch` export
- `npm run db:generate`: generate Drizzle migrations after schema changes

Use build and validation commands for targeted diagnosis after a remote failure, not as part of the normal checkpoint path.

The timeout defaults can be overridden for a controlled canary with `SITES_INSTALL_TIMEOUT`, `SITES_INSTALL_KILL_AFTER`, `SITES_BUILD_TIMEOUT`, and `SITES_BUILD_KILL_AFTER`. A timeout fails the command; the helpers never retry an unchanged install or build.

## Learn More

- [vinext Documentation](https://github.com/cloudflare/vinext)
- [Drizzle D1 Guide](https://orm.drizzle.team/docs/get-started/d1-new)

### VIP access configuration

Production requires both `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and
`CLERK_SECRET_KEY`. Missing/partial configuration returns **503** for VIP pages
and APIs, rather than opening access. Database configuration/lookup failures also
return 503. Signed-out API requests return 401; ineligible members receive 403.
Ordinary members need `status = active` and a valid future `access_expires_at`;
admins retain access without an expiry.

Only `/account`, `/sign-in`, `/sign-up` (and their child paths) bypass subscription
checks. `/api/membership/me` and `/api/membership/admin` bypass the subscription
check only: their existing server identity/admin guards still apply. Static assets
continue to use the proxy matcher exclusions. Add any future public page explicitly
to `lib/membership-access.ts`; similar prefixes are not public.

Keyless local development/test environments keep the existing preview behavior.
For a built Vercel preview, explicitly set `MEMBERSHIP_PREVIEW=true` in the
**Preview** environment only (`VERCEL_ENV=preview`). This bypass applies only when
Clerk is unconfigured. `VERCEL_ENV=production` always disables it. Do not set a
production deployment's `NODE_ENV` to `development` or `test`.

Run `npm run test:membership` for isolated access regressions (real source with
Clerk/Neon adapters stubbed; no credentials or live database needed). `npm test`
also runs the existing build/rendered-preview verification. These tests do not
verify production secrets or demonstrate any past unauthorized access.
