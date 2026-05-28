# Changelist: D1 Schema Migrations

## Summary

- Added initial D1 migration for DirectorAvatar MVP storage.
- Added npm scripts for local and remote D1 migration application.

## Files Changed

- `package.json`
- `PROJECT_STATUS.md`
- `migrations/0001_initial_schema.sql`
- `logs/2026-05-25-1505-d1-schema-migrations.md`

## Behavior Changed

- Project now defines D1 tables for documents, document chunks, rules, decisions, conversations, messages, team proposals, review items, and reports.
- Local migration can run with `npm.cmd run db:migrate:local`.
- Remote migration can run with `npm.cmd run db:migrate:remote` after real Cloudflare D1 database id is configured.
- Local table list can run with `npm.cmd run db:tables:local`.
- Project status now marks D1 schema as done and D1 route wiring as next.

## Tests/Checks Run

- Ran `npm.cmd run db:migrate:local`; 20 migration commands executed successfully.
- Ran `npm.cmd run db:tables:local`; confirmed expected local D1 tables.
- Ran `npm.cmd run check:worker`; Worker TypeScript check passed.
- Ran `npm.cmd run build:frontend`; Vite production build passed.
- Ran `npm.cmd run dry:worker`; Wrangler dry-run passed.

## Known Gaps

- Worker routes still use mock in-memory data.
- `wrangler.toml` still has placeholder D1 database id.
- No seed/import script yet.
