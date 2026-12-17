# Quality status

- Initial admissions milestone: dependency installation, unit tests and production build passed in [CI run 50129243458](https://github.com/has5an-hash/T-rkiye-tutor/actions/runs/50129243458).
- Scheduling milestone: tutor/student directories, UTC bookings, PostgreSQL exclusion constraints, lesson status transitions, unit tests and concurrency integration tests implemented. New CI result pending.
- No end-to-end browser test, production deployment, dependency security audit or individual-user authorization has yet been verified.
- Current shared administrator authentication is for local demonstration only. Do not expose it on the public internet.
- Times are explicit UTC; localized time-zone display and tutor availability rules remain to be implemented.

## Local setup

Copy .env.example to .env.local, set ADMIN_PASSWORD (16+ characters) and SESSION_SECRET (32+ random characters), then run docker compose up -d, npm install, npm test and npm run dev. Use fictional data only.

For an existing local database volume, apply the new migration once (it is safe to rerun):

```sh
docker compose exec -T db psql -U tutorflow -d tutorflow -v ON_ERROR_STOP=1 < db/002-scheduling.sql
```

Fresh volumes initialize both SQL files automatically. Never delete an existing volume merely to apply a migration.
