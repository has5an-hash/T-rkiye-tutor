# Architecture and security decisions

Next.js App Router, React, PostgreSQL via parameterized pg queries, SQL initialization and incremental migrations, server actions. The initial prototype uses JavaScript modules; TypeScript adoption remains planned.

Administrator authentication uses a configured password and HMAC-signed one-hour HttpOnly same-site cookie with authorization at mutation boundaries. This local-prototype scheme has no individual user accounts, throttling or session revocation. Do not expose it publicly until replaced and reviewed. Production cookies require HTTPS.

## Scheduling consistency

Tutor and student profiles each carry one language in this milestone. Composite foreign keys enforce that both match the booking language. PostgreSQL GiST exclusion constraints prevent overlap for each participant even under concurrent inserts. Half-open intervals allow adjacent appointments. Cancelled lessons release their slot; completed and no-show records preserve historical booking integrity. The status transition is atomic and only applies to a scheduled lesson.

Timestamps are stored as instants and entered/displayed explicitly in UTC. Local time-zone conversion, availability and recurring sessions remain future work.

No live payment, conferencing or messaging integration exists yet.
