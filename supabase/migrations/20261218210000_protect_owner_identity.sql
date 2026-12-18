-- Keep the platform owner as the highest authority.
-- This migration is intentionally committed to a review branch; it is not applied to production.
create or replace function public.prevent_profile_role_escalation()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $function$
begin
  -- No administrator or other account may edit the owner's profile.
  if old.role = 'owner' and auth.uid() is distinct from old.id then
    raise exception 'The platform owner account can only be changed by its owner';
  end if;

  -- The owner role is immutable through ordinary profile updates.
  -- Ownership transfer, if ever needed, must be a separate audited operation.
  if old.role = 'owner' and new.role is distinct from 'owner' then
    raise exception 'The platform owner role cannot be removed';
  end if;

  -- Only the current owner may grant the owner role.
  if new.role = 'owner'
     and old.role is distinct from 'owner'
     and not public.has_any_role(array['owner']::public.platform_role[]) then
    raise exception 'Only the current owner can grant the owner role';
  end if;

  -- Admins may manage ordinary staff/student roles; other users may not.
  if new.role is distinct from old.role
     and not public.has_any_role(array['owner','admin']::public.platform_role[]) then
    raise exception 'Only an owner or admin can change account roles';
  end if;

  return new;
end;
$function$;
