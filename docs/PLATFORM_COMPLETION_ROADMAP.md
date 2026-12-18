# Altekamel platform completion plan

This plan tracks the work required to turn the existing static Arabic RTL portal into a production-ready education platform. Work is staged in reviewable changes; production database changes and deployments are not performed implicitly.

## Phase 1 — Ownership and security baseline
- [x] Verify the configured owner account has the `owner` role.
- [x] Verify the Supabase project and GitHub repository currently connected to this portal.
- [x] Stage owner identity protection migration (non-production verification pending).
- [x] Add the server-side exam grading migration and student exam player (migration staged; non-production verification pending).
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


## 18 December 2026 — current implementation batch
- [x] Student exam interface: published exam list, question rendering, countdown, local draft recovery, and RPC-only submission.
- [x] Private subscription receipt upload flow staged against a new private Storage bucket migration; student-folder isolation and owner/admin read access are defined.
- [x] Admin subscription review now displays a short-lived signed receipt link.
- [x] Avatar picker now matches the existing JPEG/PNG/WEBP bucket allowlist.
- [x] PWA cache version bumped to refresh installed clients.
- [ ] Apply and test the owner, exam, and receipt migrations on a non-production Supabase branch before production rollout.
- [ ] Build subscription entitlements and enforce private video access after approval; approval status alone must not be treated as an entitlement.
- [ ] Replace client-editable lesson completion with a verified server-side progress workflow.
- [ ] Add lesson player, resume position, and signed URLs for private learning assets.
- [ ] Add support-ticket replies, notification campaigns, teacher assignment scoping, and owner audit trail.
- [ ] Run browser tests across student, guardian, teacher, admin, and owner accounts, including iOS install/update checks.
