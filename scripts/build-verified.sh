#!/usr/bin/env bash
set -euo pipefail

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if [[ "${SITES_ENV_READY:-}" != "1" ]]; then
  exec "${script_dir}/sites-env.sh" -- "$0" "$@"
fi

# Workers Builds does not inherit runtime secrets. Do not publish a main build
# with a missing browser-side Clerk key, even if local keyless tests pass.
if [[ "${WORKERS_CI_BRANCH:-}" == "main" && ! "${NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY:-}" =~ ^pk_(test|live)_.+ ]]; then
  echo "Set NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY in the Cloudflare build environment before production." >&2
  exit 1
fi

command -v timeout >/dev/null || {
  echo "build-verified.sh requires GNU timeout." >&2
  exit 69
}

vinext="${SITES_PROJECT_ROOT}/node_modules/.bin/vinext"
if [[ ! -x "${vinext}" ]]; then
  echo "vinext is unavailable. Run npm run install:ci and wait for it to finish before building." >&2
  exit 69
fi

echo "Running bounded vinext build..."
timeout \
  --signal=TERM \
  --kill-after="${SITES_BUILD_KILL_AFTER:-10s}" \
  "${SITES_BUILD_TIMEOUT:-3m}" \
  "${vinext}" build

"${script_dir}/validate-artifact.sh"
