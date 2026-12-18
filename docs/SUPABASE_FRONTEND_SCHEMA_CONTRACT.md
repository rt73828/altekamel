# Frontend ↔ Supabase schema contract

Verified against the connected Supabase project's live `public` schema on 2026-12-18. This document describes the existing database; it does not create or alter tables.

## Client configuration
- `supabase.js` initializes Supabase JS v2 with the project's publishable key.
- The browser must only contain the publishable/anon key. Never place a service-role or secret key in this file.

## Profiles and signup
- `profiles`: `id, full_name, avatar_url, phone, role, track, grade_level, created_at, updated_at, governorate, education_stage, education_year, education_system, academic_section, guardian_contact_email, guardian_contact_phone, email, guardian_code`.
- New profiles are created by the database trigger `auth.users → public.handle_new_profile()`.
- Auth metadata contract:
  - `account_type`: `student` or `guardian` (the trigger maps guardian to guardian role; all other values become student).
  - `track`: `general_secondary` or `azhar_secondary` (Postgres enum `enrollment_track`).
  - `education_stage`: `primary_1..primary_6`, `preparatory_1..preparatory_3`, `secondary_1..secondary_3`, `university_1..university_4`.
  - `education_system`: `general` or `azhar`.
  - `academic_section`: `science`, `math`, or `literary` for general; `science` or `literary` for Azhar.
- Keep Arabic labels in the UI only. Persist the codes above because Postgres CHECK constraints enforce them.
- `education_year` and `grade_level` are display labels, not enum codes.

## Core frontend tables and verified columns
- `subjects`: `id, name, slug, track, grade_level, description, cover_url, sort_order, is_published, created_by, created_at`.
- `content_items`: `id, subject_id, kind, title, slug, body, description, asset_url, thumbnail_url, is_published, published_at, sort_order, created_by, created_at, updated_at`. `kind` is enum `content_kind`: `page, lesson, video, pdf, file, exam, assignment, announcement`.
- `lesson_progress`: `id, student_id, content_id, completed, completed_at, last_position_seconds, updated_at`.
- `guardian_links`: `id, guardian_id, student_id, relationship, status, created_at`; status values are `pending, approved, rejected`. The student relation FK is `guardian_links_student_id_fkey`.
- `subscription_plans`: `id, name, description, price_egp, duration_days, is_active, sort_order, created_at`.
- `subscription_requests`: `id, student_id, plan_id, payment_reference, receipt_path, status, admin_note, reviewed_by, reviewed_at, created_at`; status values are `pending, approved, rejected`.
- `exams`: `id, content_id, title, description, duration_minutes, pass_mark, is_published, created_by, created_at`.
- `exam_questions`: `id, exam_id, question, question_type, options, points, sort_order`; question types: `mcq, true_false, short_answer`.
- `exam_answer_keys`: `question_id, correct_answer` (staff-only access).
- `exam_attempts`: `id, exam_id, student_id, answers, score, total_points, submitted_at, created_at`.
- `support_tickets`: `id, user_id, category, subject, message, status, assigned_to, created_at, updated_at`; status values: `open, in_progress, resolved, closed`.
- `notifications`: `id, user_id, title, body, read_at, created_at`.

## Storage buckets
- `profile-avatars`: public bucket; accepts JPEG, PNG, WEBP; max 5 MiB.
- `learning-assets`: private bucket; accepts PDF, MP4, WEBM, JPEG, PNG, WEBP; max 100 MiB. Use signed URLs for browser playback/download. Do not treat either bucket as a Postgres table.

## Frontend rules
- Query only columns listed above; use verified foreign-key names for nested PostgREST relations.
- Do not expose `exam_answer_keys` to student clients.
- Do not write exam marks directly from a browser; use a reviewed server-side submission RPC.
- Do not allow a client to mark lesson completion without a server-verified progress workflow.
- Role checks in UI are navigation only; RLS is the actual authorization boundary.
