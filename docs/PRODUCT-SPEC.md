# Product specification

TutorFlow addresses the operations of a small remote language-teaching business. These are proposed workflows, not verified internal requirements.

## First vertical slice
Admissions administrator creates enquiries, records language and CEFR level, advances enquiries through contact, trial and enrollment, and reviews the most recent pipeline. Data is persisted in PostgreSQL. Seed records are fictional.

## Next milestones
1. Tutor/student entities and role-specific sessions; scoped authorization.
2. Availability, timezone-aware bookings and transactional overlap protection.
3. Attendance, lesson notes, assignments and progress reports.
4. Lesson packages, auditable credit movements and payment records.
5. Bilingual interface, reminders, and end-to-end tests.

A trial stage is a workflow label, not an actual booked lesson, until milestone 2 is delivered.