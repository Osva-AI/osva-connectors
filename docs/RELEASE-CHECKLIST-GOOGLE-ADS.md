# Release checklist — `@osva-ai/connector-google-ads`

Publishing uses [npm-release-google-ads.yml](../.github/workflows/npm-release-google-ads.yml) (`workflow_dispatch` only).

**Managed OAuth STDIO (`0.1.2`):** `@osva-ai/connector-google-ads@0.1.2` published on npm — reconcile catalogue and install pins after verification.

## Engineering verification

- [ ] `main` CI green for release commit
- [ ] `pnpm format:check`
- [ ] `pnpm --filter @osva-ai/connector-google-ads lint` and `typecheck`
- [ ] `pnpm --filter @osva-ai/connector-google-ads test`
- [ ] `pnpm --filter @osva-ai/connector-google-ads build`
- [ ] `pnpm test:package-acceptance:google-ads`
- [ ] `pnpm verify:boundaries`
- [ ] `packages/google-ads/package.json` version matches `CONNECTOR_VERSION` in `src/constants.ts` (`0.1.2` current release)
- [ ] Clean `git status` and `git diff --check`

## Package contents

- [ ] `pnpm pack` includes `dist/`, `README.md`, `LICENSE` (no `test/` or secrets)
- [ ] `bin.osva-connector-google-ads` → `dist/stdio.js`
- [ ] `@osva-ai/connector-sdk@1.1.4` pin verified

## npm (operator)

- [ ] `@osva-ai` org publish access
- [ ] `npm view @osva-ai/connector-google-ads@0.1.0 version` → 404 before first publish
- [ ] **Bootstrap (one-time):** maintainer `npm publish --access public --provenance=false` if Trusted Publisher is not yet configured
- [ ] Configure npm **Trusted Publisher** (OIDC) for GitHub Actions after bootstrap
- [ ] Release workflow: `dry_run=true` first; real publish requires `dry_run=false` and `confirm_publish=true`

See [docs/releases/0.1.0-RELEASE-NOTES-google-ads.md](./releases/0.1.0-RELEASE-NOTES-google-ads.md).
