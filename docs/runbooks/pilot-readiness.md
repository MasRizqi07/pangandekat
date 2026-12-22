# Pilot readiness · staging and synthetic checks

## Local verification

Use Node 24 as in CI, pnpm 12.8.1 and PostgreSQL 18. Install with a frozen lockfile. Run pnpm typecheck, pnpm test and pnpm build. The signing tests use disposable key pairs and simulated claims. No email or live provider is involved.

For the scale check, create a new empty local database named pd_pilot_test_ followed by digits on 127.0.0.1 port 55434. Set DATABASE_URL only in the test process, with ?schema=public. Set LOCAL_DEMO=yes and an ephemeral DEMO_KEY of at least 40 characters. Do not set AUTH_ISSUER. Run pnpm db:migrate then pnpm test:pilot, without db:seed. The test refuses occupied databases and leaves synthetic observations for inspection. It starts and stops its own API on port 3412. Use a fresh database for each run.

10 shops × 15 variants × 90 days minus 92 observations gives 13,408 rows. One pair is missing and one has only old observations. Two pages must contain 149 distinct latest observations. Each comparison must return eight complete shops, two partial shops and a lowest basket of Rp151,620. The client checks 20 warmups and 80 timed responses per endpoint including decoding and assertions. The p95 target of less than 700 ms applies to public reads. This is a short local workload, not a sustained capacity test.

## Clock and data separation

Use UTC for every Prisma connection. API startup and seeding verify a known timestamptz instant. Existing historical demo rows may predate this correction. Preserve the old dataset and compare raw timestamps to independently known observations before any repair. Never add a blanket seven-hour offset. Validate the selected connection pooler supports startup options before using it. Keep WIB formatting in the UI.

## Staging configuration

- Use separate approved services and a budget confirmed by the owner. Never point staging at the demo or production database. Use a restricted database role, review RLS and apply migrations via a separate authorized connection. Do not seed demo accounts. Check backups before any migration.
- API variables: DATABASE_URL, AUTH_ISSUER (exact HTTPS Supabase origin plus /auth/v1), PORT, NODE_ENV=production. Set BIND_PUBLIC=yes only behind an approved ingress. Omit LOCAL_DEMO and DEMO_KEY. Run node apps/api/dist/main.js from the repository root. Probe /api/v1/health/ready and /api/v1/health/live separately. Check logs for request ID, method, route template, status and latency.
- Web build variables: API_BASE_URL (HTTPS API origin only), NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (public client key only). Build from the monorepo with apps/web as the web project. Confirm no request targets localhost. Do not expose database URLs or privileged provider keys.
- Pilot login expects a pre-enrolled email, numeric OTP template and asymmetric JWKS. Disable public signups in the provider. Confirm a valid code works, an expired code fails, session expiry requires a new login, and logout removes the tab session. JWT verification is offline after key retrieval. Immediate invalidation of an already issued access token is not guaranteed.
- Verify separate user and merchant accounts, revocation, role claims, protected pages and logs. Confirm proxy forwarding and rate limits with distinct clients before admitting participants. Observe latency, errors and database connections. Test restore and rollback in isolation. No public launch until consent, source quality, operational monitoring and review are complete.

Rollback to the previous verified deployment only with a compatible database. If timestamp handling regresses, suspend price publishing and comparison until UTC verification passes. Preserve observations and audit trails.
