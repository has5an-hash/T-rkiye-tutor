# TutorFlow
## Language Teaching Operations Platform

TutorFlow is an independent, full-stack product concept for small remote language-teaching teams. It brings the day-to-day operating workflow of a tutoring business into one coherent workspace: enquiries, trial lessons, tutors, students, scheduling, lesson delivery, learning progress, packages, payments and reporting.

This project was initiated after reviewing the publicly available **Full-Stack Developer (Remote)** hiring brief published by Türkiye Tutor on Jobinja. It is an independent portfolio project, not an official Türkiye Tutor product and not affiliated with or endorsed by the company. No private company information was used. The workflow assumptions are documented and will remain configurable until validated with an actual operator.

**Project owner:** Hassan Mojtahedi

---

## Product direction

The goal is not to build another generic course catalogue or a static dashboard. TutorFlow is designed around the operational lifecycle of a small online language school:

1. Capture and qualify a prospective learner.
2. Schedule a trial lesson without tutor/calendar conflicts.
3. Convert the learner into a student and assign a tutor and learning plan.
4. Sell and track lesson packages and payment records.
5. Schedule recurring lessons across different time zones.
6. Record attendance, lesson notes and homework.
7. Give students a clear view of upcoming lessons, remaining credits and progress.
8. Give tutors a focused workspace for availability, classes and follow-up.
9. Give the owner a reliable view of workload, revenue, conversion and outstanding actions.

## Planned workspaces

| Workspace | Main responsibilities |
| --- | --- |
| Operations / Admin | Overview, leads, students, tutors, courses, packages, calendar, lessons, finance and reports |
| Tutor | Availability, assigned students, upcoming lessons, attendance, lesson notes and homework |
| Student | Upcoming lessons, package balance, homework, learning history and progress |
| Public enquiry | Language and level interest, goals, preferred schedule and trial-lesson request |

## Product principles

- **Small-team first:** practical workflows for a compact remote team; no unnecessary enterprise complexity.
- **Real backend:** persistent relational data, validated API boundaries, migrations and repeatable seed data.
- **Role-aware access:** each role sees and changes only the records it is permitted to access.
- **Time-zone aware scheduling:** tutor and student time zones are explicit; booking checks conflicts before confirmation.
- **Operational honesty:** payment records are not presented as live payment processing; meeting links are not presented as built-in video calls.
- **Privacy by default:** no real student data in the repository, no secrets in source control and no unnecessary collection of personal information.
- **Testable delivery:** lint, type checks, unit/integration tests, browser tests, dependency audits and documented setup.

## Initial language scope

The data model is language-neutral. Demo records will include Turkish, English, French and German, based on the public teaching roles previously listed by the company. Additional languages and custom proficiency scales must be configurable.

## Technology direction

The initial implementation is planned as a modular monolith:

- Next.js App Router, React (JavaScript prototype; TypeScript planned)
- PostgreSQL
- Parameterized PostgreSQL queries and incremental SQL migrations
- Server-side authorization and validated route handlers
- Responsive RTL-first interface with an English LTR option
- Docker Compose for repeatable local development
- GitHub Actions for automated quality checks

Exact dependency versions will be pinned in the lockfile. The production deployment target will be selected after the first working vertical slice and deployment constraints are verified.

## Status

<em>Discovery and implementation are in progress. Features are not considered complete until they are implemented, tested and documented. No production-readiness or security certification is claimed by this README.</em>

See:
- [Product specification](docs/PRODUCT-SPEC.md)
- [Architecture and security decisions](docs/ARCHITECTURE.md)
- [Development and QA status](docs/QUALITY-STATUS.md)

## Local development

The current local prototype includes admissions and a scheduling workspace. See [setup and quality status](docs/QUALITY-STATUS.md) for environment configuration, migrations, tests and limitations. Individual account sign-in, revocable database sessions and scoped tutor/student lesson portals are implemented in source. Create the initial administrator with the documented local bootstrap command. Do not deploy publicly until end-to-end testing and security review are complete.

## Public hiring brief reviewed

Türkiye Tutor — [Full-Stack Developer (Remote), Jobinja](https://jobinja.ir/companies/tuerkiye-tutor/jobs/tTy1/). The posting describes a foreign-language teaching business and emphasizes end-to-end frontend/backend delivery, strong GitHub/LinkedIn evidence, reliable delivery and responsiveness. It does not name a required framework or database. TutorFlow therefore demonstrates full-stack delivery rather than claiming to reproduce the company's internal system.
