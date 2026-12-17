# Architecture and security decisions

Next.js App Router, React, parameterized PostgreSQL queries, SQL initialization/incremental migrations and server actions. TypeScript adoption remains planned.

## Identity and authorization

Individual accounts use unique normalized email addresses and salted scrypt password hashes. Random 256-bit opaque session tokens are sent in HttpOnly, SameSite=Strict cookies; production requires HTTPS. Only token hashes are persisted. Sessions expire after eight hours; logout deletes the database record, and inactive accounts cannot resolve sessions. The administrator role guards every existing administrative mutation and page. Tutor and student accounts are bound to a single profile by database constraints, and their portal queries filter by the authenticated profile, never a caller-supplied profile ID.

Per-email sign-in attempts are limited in a fixed 15-minute window. This is not a full abuse-prevention system: production requires edge/IP throttling, bounded cleanup of attempts and sessions, password reset and invitation flows, and security testing. The initial administrator is created through a local CLI bootstrap. No default administrator credentials are committed.

## Scheduling consistency

Tutor and student profiles each carry one language in this milestone. Composite foreign keys enforce matching languages. PostgreSQL GiST exclusion constraints prevent overlap for each participant even under concurrent inserts. Half-open intervals allow adjacent appointments. Cancelled lessons release their slot. Status transitions are atomic. Times are stored as instants and entered/displayed explicitly in UTC.

No live payment, conferencing or messaging integration exists yet.

## Learning reports

A report belongs to one lesson. Saving is allowed only for the assigned authenticated tutor after the lesson has ended and only for scheduled/completed states. The lesson row is locked during the report upsert and completion transaction. Student queries explicitly select student-visible fields; internal notes are never selected in the student data-access path. Admin and assigned tutor may view internal teaching notes. There is no grade or payment side effect at this stage.
