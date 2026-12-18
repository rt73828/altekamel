# Altekamel platform completion plan

This plan tracks the work required to turn the existing static Arabic RTL portal into a production-ready education platform. Work is staged in reviewable changes; production database changes and deployments are not performed implicitly.

## Phase 1 — Ownership and security baseline
- [x] Verify the configured owner account has the `owner` role.
- [x] Verify the Supabase project and GitHub repository currently connected to this portal.
- [ ] Protect the owner identity from admin-level modification (migration in this branch).
- [ ] Fix exam grading so students cannot submit their own score or total points.
- [ ] Make lesson completion server-verified rather than client-editable.
- [ ] Enable leaked-password protection and review callable SECURITY DEFINER functions.
- [ ] Add role-based authorization tests for owner, admin, staff, student, and guardian.

## Phase 2 — Owner and staff administration
- [ ] Owner dashboard with platform-wide metrics and audit trail.
- [ ] Create, suspend, and change staff roles with owner-only controls.
- [ ] Assign teachers to subjects, classes, and students; enforce assignments in RLS.
- [ ] Add account status, search, filters, and safe bulk actions.

## Phase 3 — Academic experience
- [ ] Normalize academic stages, years, systems, sections, subjects, and curriculum versions.
- [ ] Complete lesson, video, PDF, assignment, exam, and result workflows.
- [ ] Add student progress history and guardian views with consent-based linking.
- [ ] Add accessible responsive UI, loading states, and actionable error messages.

## Phase 4 — Operations
- [ ] Threaded support conversations, staff routing, and internal notes.
- [ ] Notification campaigns with recipient snapshots, deduplication, and delivery logs.
- [ ] Subscription entitlements and secure payment-provider integration.
- [ ] Storage access policies and upload validation for private learning materials.

## Phase 5 — Release readiness
- [ ] Repair and verify GitHub Pages deployment.
- [ ] Add automated smoke and end-to-end tests.
- [ ] Test migrations on a non-production Supabase branch and review data impact.
- [ ] Verify iOS/Android installability, metadata, performance, and accessibility.
- [ ] Apply reviewed production migrations and deploy only after explicit approval.

## Known baseline risks
The existing audit found client-submitted exam grades, client-editable lesson completion, broad teacher data access, support tickets without threaded replies, and notifications without campaign dispatch. Supabase also reports leaked-password protection disabled and several RLS/function/performance advisories. These are tracked above rather than being hidden by cosmetic UI changes.
