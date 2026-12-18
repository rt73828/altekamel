# Platform audit — 18 December 2026

## Scope reviewed
- GitHub default branch `main`, including the portal, registration/login, admin tools, PWA manifest and service worker.
- Supabase public tables, selected table columns and constraints, RLS policies, public database functions, migrations and current security/performance/health checks.

## Confirmed findings

### High priority — exam score integrity
The `attempts own insert` policy allowed an authenticated student to insert any row whose `student_id` matched their own account. The table also accepts client-supplied `score` and `total_points`. This allows forged marks unless insertion is moved behind trusted server-side grading.

**Remediation in this branch:** remove direct student INSERT access and add `submit_exam_attempt(uuid,jsonb)`, which verifies the caller's student role, verifies the exam is published, rejects question IDs outside the exam, calculates MCQ/true-false marks from private answer keys, and leaves short-answer/missing-key attempts awaiting teacher review.

### High priority — progress integrity
The `progress own update` policy allows a student to update their own `completed` flag and completion timestamp directly. Completion must be moved to a server-verified workflow. Do not revoke all progress updates until the lesson player is migrated to a safe progress endpoint.

### High priority — role and owner protection
The current `prevent_profile_role_escalation` trigger permits owner/admin role changes. An admin can therefore attempt to grant the owner role through profile updates. PR #5 proposes an owner-only role grant and protection for the current owner. That migration remains unmerged and unapplied.

### Privacy review required
The profile SELECT policy grants owner/admin/editor/teacher access to every profile. This exposes personal profile fields to all teacher/editor accounts. A future policy must scope staff access to assigned classes/students, but the repository currently lacks a reliable teacher-to-student assignment relation to enforce that safely.

Support-ticket SELECT/UPDATE policies also grant all teachers access to all tickets. Restrict this to designated support staff or assigned tickets after the support workflow is defined.

### SECURITY DEFINER review
Five public SECURITY DEFINER functions are executable by authenticated users:
- `claim_guardian_link()`
- `has_any_role(platform_role[])`
- `link_guardian_with_code(text)`
- `record_video_view(uuid)`
- `request_guardian_link_by_contact(text)`

These are not all automatically vulnerabilities: several are intended RPC endpoints. Each needs a function-specific caller, input, enumeration, rate-limit and search_path review. Do not revoke them wholesale because guardian linking and video limits depend on them.

### Missing/unfinished user-facing workflows
- The exams page currently lists published exams; it does not implement the student exam-taking/submission flow.
- The lessons page is a simple published-content listing; it does not provide a complete lesson player/progress workflow.
- The README confirms that subscription requests only store a payment reference; receipt upload and server-side entitlement activation are not complete.
- Support tickets have no separate threaded-replies table/workflow in the current public schema.

## Additional feature recommendations
1. Student exam player with timer, autosave, submit confirmation, server grading and reviewed short answers.
2. Lesson player with safe progress tracking, bookmarks and resume position.
3. Teacher assignment/class scoping before exposing student data.
4. Parent dashboard with approved-child progress and exam summaries.
5. Receipt upload to a private Storage bucket and audited subscription activation.
6. Ticket replies, staff assignment, status history and notifications.
7. Owner audit log for role changes, content publication, exam grading and subscription decisions.
8. Accessibility, mobile navigation, empty/error/loading states and automated end-to-end tests.

## Verification status
- Supabase issue checks returned no critical findings; security warnings remain, including leaked-password protection disabled and authenticated access to SECURITY DEFINER functions.
- The existing owner-protection PR #5 has a successful static-check run and is mergeable, but remains a draft and has not been merged.
- The migration in this branch has not been applied to any database. It must be tested on a non-production Supabase branch with valid/invalid role, published/unpublished exam, unknown question ID, MCQ, true/false and short-answer cases before production rollout.
