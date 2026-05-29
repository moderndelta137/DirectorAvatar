# Changelist: Cloudflare Deployment

## Summary

- Added Cloudflare Worker deployment workflow.
- Added deployment guide for Worker, D1, secrets, and production data import.
- Made GitHub Pages workflow manual-only to avoid using it as primary deploy.

## Files Changed

- `.github/workflows/deploy-cloudflare-worker.yml`
- `.github/workflows/deploy-github-pages.yml`
- `CLOUDFLARE_DEPLOYMENT.md`
- `package.json`
- `PROJECT_STATUS.md`
- `logs/2026-05-28-2040-cloudflare-deployment.md`

## Behavior Changed

- Pushes to `main` can deploy Worker + frontend assets to Cloudflare.
- Cloudflare workflow runs Worker type check, frontend build, remote D1 migrations, then Worker deploy.
- Added `npm run deploy:worker` for manual deploy after frontend build.
- GitHub Pages deploy no longer runs automatically on push.
- Deployment docs now define GitHub as code storage and Cloudflare Worker as primary app host.

## Tests/Checks Run

- Ran `npm.cmd run build:frontend`; Vite production build passed.
- Ran `npm.cmd run check:worker`; Worker TypeScript check passed.
- Ran `npm.cmd run dry:worker`; Wrangler dry-run passed.

## Known Gaps

- Real remote deploy still needs Cloudflare D1 creation and actual `database_id` in `wrangler.toml`.
- GitHub Actions needs `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` secrets.
- Official `data/` import remains manual for production safety.
