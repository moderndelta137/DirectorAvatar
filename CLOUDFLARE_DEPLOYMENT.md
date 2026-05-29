# Cloudflare Deployment

Primary hosting target:

- GitHub stores code.
- Cloudflare Worker hosts frontend assets and API.
- Cloudflare D1 stores official data.
- Worker secrets store Gemini and Pinecone keys.

Current live Worker URL:

```text
https://director-avatar.steam-analyzer.workers.dev
```

## One-Time Cloudflare Setup

1. Log in with Wrangler:

```powershell
npx wrangler login
```

2. Create remote D1 database:

```powershell
npx wrangler d1 create director-avatar
```

3. Copy the returned `database_id` into `wrangler.toml`.

Replace:

```toml
database_id = "replace-with-cloudflare-d1-database-id"
```

Current production D1 binding:

```toml
binding = "director_avatar"
database_name = "director-avatar"
```

The Worker supports both `director_avatar` and legacy `DB` binding names.

4. Add production secrets:

```powershell
npx wrangler secret put GEMINI_API_KEY
npx wrangler secret put GEMINI_MODEL
npx wrangler secret put PINECONE_API_KEY
npx wrangler secret put PINECONE_INDEX_HOST
```

Use `gemini-3.5-flash` or preferred Gemini generation model for `GEMINI_MODEL`.

Known working recommendation:

```text
GEMINI_MODEL=gemini-2.5-flash
```

Pinecone index should use:

```text
Dimension: 768
Metric: cosine
Integrated embedding: off
```

The app embeds with Gemini Embedding 2 and uploads vectors to Pinecone. Do not enable Pinecone integrated embedding for the current implementation.

## First Remote Deploy

Run:

```powershell
npm.cmd install --cache .\.npm-cache
npm.cmd run build:frontend
npm.cmd run check:worker
npm.cmd run db:migrate:remote
npm.cmd run data:import:remote
npm.cmd run deploy:worker
```

Then open deployed Worker URL.

Shortcut:

```powershell
.\deploy-cloudflare.bat
```

The batch file:

- installs dependencies if missing
- checks Worker TypeScript
- builds frontend assets
- applies remote D1 migrations
- asks whether to import `data/` into remote D1
- deploys Worker + frontend assets

If the deployed page says `D1 database binding is unavailable`, check that:

- `wrangler.toml` D1 binding matches a binding supported by the Worker.
- The latest Worker code has been redeployed.
- `npm.cmd run dry:worker` shows a D1 binding in the output.

Current supported bindings:

```text
director_avatar
DB
```

## Update Official Documents

1. Replace files in `data/`.
2. Run:

```powershell
npm.cmd run data:import:remote
```

3. Open deployed app.
4. API -> Sync Changed D1 Data.

This updates:

- D1 official document records.
- D1 document chunks.
- Pinecone vectors after changed-data sync.

Rules are separate from documents. Updating documents does not delete approved rules.

For a small document edit, use `Sync Changed D1 Data`; it only re-embeds changed document chunks and changed approved rules. To rebuild from scratch, clear/recreate the Pinecone index and run `Sync Changed D1 Data`.

## GitHub Actions Deploy

Workflow:

```text
.github/workflows/deploy-cloudflare-worker.yml
```

Required GitHub repository secrets:

```text
CLOUDFLARE_API_TOKEN
CLOUDFLARE_ACCOUNT_ID
```

The workflow runs on push to `main` and:

- installs dependencies
- checks Worker TypeScript
- builds frontend assets
- applies remote D1 migrations
- deploys Worker + static assets

It does not import `data/` automatically. Importing official documents is a deliberate step to avoid accidental production data replacement.

## GitHub Pages

GitHub Pages workflow remains manual-only.

Use Cloudflare Worker deployment as primary.

GitHub Pages requires `VITE_API_BASE_URL` to call a deployed Worker. Since the Worker now hosts frontend assets directly, GitHub Pages is only a fallback.
