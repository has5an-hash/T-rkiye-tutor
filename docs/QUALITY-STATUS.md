# Quality status

Implemented in source: admissions UI, database initialization, administrator login, create lead, stage transition, summary cards, domain unit tests.

Not yet verified: dependency installation, build, database integration, browser behavior, deployment and security audit. No lockfile yet. CI is configured to run install, domain tests and build; it is not evidence of passing checks until a run succeeds.

Local start: copy .env.example to .env.local, configure a strong ADMIN_PASSWORD and a random SESSION_SECRET (32+ characters), run docker compose up -d, npm install, npm test and npm run dev. Use only fictional data. The database initialization script runs on a new volume.