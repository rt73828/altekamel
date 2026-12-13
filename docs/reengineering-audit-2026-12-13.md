# Altekamel Re-engineering Audit — 2026-12-13

## Scope and evidence

Audit target: `main` at `c6dbed4b7d3fb53666c9265114d6f325c7bf75d0`.
Supabase project: the connected Altekamel project.
This report records schema, RLS policies, triggers, SQL function definitions, front-end source, and GitHub Actions state inspected on 2026-12-13. It is not a penetration test and does not claim browser end-to-end verification.

## Current architecture

- Static multi-page Arabic RTL frontend hosted by GitHub Pages.
- Browser Supabase client in `supabase.js`; only a publishable key is present in the inspected file.
- `portal.js` contains routing, authentication, profile, student/guardian/teacher/admin pages, subscriptions, support submission, and notifications.
- `owner-login.js` overrides login so an Owner lands in the student experience while owner-only navigation links to administration.
- `admin-tools.js` adds owner/admin reporting and CSV export.
- `site-enhance.js`, `motion-3d.js`, `style.css`, and `theme.css` provide presentation enhancements.
- `sw.js` caches static assets.
- Supabase Postgres currently has 19 public tables inspected; all 19 have RLS enabled. Existing core tables include profiles, subjects, content_items, lesson_progress, exams/questions/attempts/answer keys, guardian_links, notifications, support_tickets, subscription plans/requests, assignments/submissions, forum tables, platform_settings, and video_view_events.

## Confirmed positive controls

- The current owner profile exists and has role `owner`.
- New auth profiles are assigned only student or guardian from signup metadata; signup metadata does not grant owner/admin.
- A role-protection trigger prevents a user from changing their own profile role unless the actor already has owner/admin.
- All inspected public tables have RLS enabled.
- The browser Supabase client uses a publishable key, not a service-role key.
- Guardian linking by code checks the authenticated caller is a guardian and creates a pending link requiring student approval.
- Static-site validation workflow succeeded on the inspected main commit.

## High-priority findings

### P0 — Exam attempts accept client-supplied grades
The current `exam_attempts` INSERT policy checks only that `student_id = auth.uid()`. The table accepts `score`, `total_points`, `answers`, and `submitted_at` in the same insert. A student may therefore submit a fabricated score unless another database constraint or server-side flow prevents it. Move attempt creation and grading to a trusted database function/Edge Function; revoke direct writes to grade fields and add tests before release.

### P0 — Student progress can be self-certified
The current `lesson_progress` UPDATE policy permits a student to update their own row, including `completed` and `completed_at`. Opening a lesson is not a trustworthy completion event. Enforce completion server-side using validated progress/quiz/video criteria and prevent direct client updates to completion fields.

### P1 — Staff scope is broader than the requested model
Several policies grant all teachers broad access to content, subjects, exams, all student profiles, progress, exam attempts, and support tickets. The requested model requires assigned subjects/students/tickets only. Add assignment relations and narrow policies before inviting additional staff.

### P1 — Support is only a ticket record, not a conversation system
The existing `support_tickets` table stores one initial message and status. There is no support-message/reply table in the inspected public schema. Teachers are included in the broad ticket read/update policies. Replies, internal notes, attachments, and owner-only routing are not yet implemented.

### P1 — Notifications are only per-user inbox rows
The existing `notifications` table stores one row per user with title/body/read timestamp. It has self SELECT/UPDATE policies but no INSERT policy for authenticated clients, and no campaign, recipient, template, delivery-job, or idempotency tables were found. A real campaign system requires trusted backend dispatch, audience snapshots, batching, deduplication, and delivery logs.

### P1 — Academic catalog is not yet normalized to the requested granularity
The existing `subjects` table has name, track, grade_level, description, cover, sort order, and publish flag. It does not have normalized academic year, education stage, section, curriculum version, or enrollment/teacher assignment relations. `content_items` can reference a subject but does not itself encode the requested full academic targeting model.

### P2 — Front-end orchestration is concentrated in one large file
`portal.js` contains most route rendering and data access. This increases regression risk and makes role-specific testing difficult. Split by feature only after baseline tests and shared auth/data modules are in place.

## Deployment state at audit time

- Static site validation workflow: success for main commit `c6dbed4b7d3fb53666c9265114d6f325c7bf75d0`.
- GitHub Pages build job: success.
- GitHub Pages deploy job: failure. The failure needs investigation before claiming the current main commit is deployed.
- No end-to-end browser test was run from this audit environment.

## Work started in this branch

- Created branch `redesign/phase-1-audit` from the audited main commit.
- Updated the login label to say `البريد الإلكتروني` instead of displaying the owner code. The owner login compatibility behavior is intentionally unchanged in this commit.
- Parsed `portal.js` with JavaScript's Function constructor after the edit.

## Safe implementation sequence

1. Fix and verify deployment pipeline and establish browser smoke tests.
2. Implement trusted exam-attempt submission/grading and server-verified lesson completion.
3. Introduce explicit staff assignment relations and least-privilege RLS.
4. Build support conversations and notification campaigns with backend dispatch and idempotency.
5. Normalize academic years/stages/grades/sections/curriculum and migrate existing records without destructive rewrites.
6. Split front-end modules, add loading/error states, accessibility/performance checks, and role-based end-to-end tests.
7. Only then add optional Web Push, SMS/email providers, payment processing, and advanced 3D effects.

## Safety boundary

No production database schema, RLS policy, user record, or existing content was modified during this audit. High-impact database changes should be introduced as reviewed migrations, tested against a non-production copy, backed up, and explicitly approved before production application.
