-- Private storage for subscription payment receipts.
-- This migration must be tested on a non-production Supabase branch before rollout.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'subscription-receipts',
  'subscription-receipts',
  false,
  5242880,
  array['application/pdf','image/jpeg','image/png','image/webp']
)
on conflict (id) do update
set name = excluded.name,
    public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "students upload own subscription receipts" on storage.objects;
create policy "students upload own subscription receipts"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'subscription-receipts'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and (select public.has_any_role(array['student']::public.platform_role[]))
);

drop policy if exists "students and admins read subscription receipts" on storage.objects;
create policy "students and admins read subscription receipts"
on storage.objects for select to authenticated
using (
  bucket_id = 'subscription-receipts'
  and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or (select public.has_any_role(array['owner','admin']::public.platform_role[]))
  )
);
