# Quality status

- Initial admissions milestone: dependency installation, unit tests and production build passed in [CI run 50129243458](https://github.com/has5an-hash/T-rkiye-tutor/actions/runs/50129243458).
- Scheduling milestone: tutor/student directories, UTC bookings, PostgreSQL exclusion constraints, lesson status transitions, concurrency tests. See current Actions runs for verification.
- Identity milestone: individual accounts, salted password hashes, revocable opaque sessions, per-email sign-in throttling, role-scoped lesson portals, database and unit tests implemented in source; CI verification pending.
- Chromium end-to-end test added for login, administrator scheduling, overlap rejection, account creation, student data isolation and logout; execution pending. Production deployment, complete dependency security audit and production security review remain unverified.
- Do not expose this development build publicly. Time-zone display, availability, course notes, packages and finance remain unfinished.

## Local setup

1. Copy .env.example to .env.local. Set DATABASE_URL, a unique ADMIN_EMAIL, and ADMIN_PASSWORD (12–256 characters).
2. Run docker compose up -d. Fresh volumes initialize all three SQL files automatically.
3. Run npm install and npm run db:create-admin. Remove ADMIN_PASSWORD from .env.local after account creation. The bootstrap command never overwrites an existing account.
4. Run npm test and npm run dev. Sign in at http://localhost:3000 with the administrator account.
5. Create teaching profiles in People & scheduling, then individual accounts in Account access. Use fictional data only.

For an existing local database volume, apply the incremental migrations (safe to rerun):

```sh
docker compose exec -T db psql -U tutorflow -d tutorflow -v ON_ERROR_STOP=1 < db/002-scheduling.sql
docker compose exec -T db psql -U tutorflow -d tutorflow -v ON_ERROR_STOP=1 < db/003-identity.sql
```

These shell redirections use a POSIX-compatible shell. On PowerShell, pipe each SQL file with Get-Content -Raw to the same docker compose exec command. Never delete existing data merely to apply a migration.
