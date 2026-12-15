-- Maven Work Desk — security hardening (2026-12-08 review)
--
-- Fixes three access-control gaps found in review (3 is described at
-- its own section below):
--
--   1. Deactivated staff kept full database access. Deactivating someone
--      only set profiles.is_active = false, and the only check for it was
--      in the browser. Their login session (or password) still worked
--      against the API, so they could read every client's details and all
--      work items, and a deactivated admin kept admin powers.
--
--   2. A reviewer could take over any work item. guard_work_item_update()
--      let a reviewer bypass the assignee rules when they were the
--      reviewer either before OR AFTER the change -- so one update setting
--      reviewer_id to themselves (plus, say, status = 'completed') passed.
--
-- Written to be safe to re-run. It deliberately does NOT replace
-- guard_work_item_update() itself, because the live version may have
-- drifted from the reconstruction in this repo; it adds a separate guard
-- trigger instead.
--
-- BEFORE RUNNING: take a backup (Database -> Backups), then run this in
-- the SQL editor. AFTER RUNNING: see the checks at the bottom of the file.


-- ------------------------------------------------------------------
-- 1a. Role lookups ignore deactivated accounts.
--     Every admin/reviewer check in RLS policies and SECURITY DEFINER
--     functions goes through current_user_role(), so a deactivated
--     admin or reviewer now gets NULL here and fails all those checks.
-- ------------------------------------------------------------------
create or replace function public.current_user_role()
returns text
language sql
security definer
stable
set search_path = public
as $$
  select role from public.profiles where id = auth.uid() and is_active;
$$;

create or replace function public.is_active_staff()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select coalesce((select is_active from public.profiles where id = auth.uid()), false);
$$;

revoke execute on function public.is_active_staff() from public, anon;
grant execute on function public.is_active_staff() to authenticated, service_role;


-- ------------------------------------------------------------------
-- 1b. A RESTRICTIVE policy on every RLS-protected table in public.
--     Restrictive policies are AND-ed with the existing (permissive)
--     ones, so nothing that works today for active staff changes -- an
--     inactive account simply sees no rows and can write none.
--     profiles is the one exception: a deactivated user may still read
--     their OWN row, so the app can tell them "your account has been
--     deactivated" instead of a confusing load error.
--     service_role (Edge Functions, dashboard) bypasses RLS as before.
-- ------------------------------------------------------------------
do $$
declare
  t record;
begin
  for t in
    select c.relname
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r' and c.relrowsecurity
  loop
    execute format('drop policy if exists active_staff_only on public.%I', t.relname);
    if t.relname = 'profiles' then
      execute 'create policy active_staff_only on public.profiles as restrictive for all to authenticated '
           || 'using (public.is_active_staff() or id = auth.uid()) with check (public.is_active_staff())';
    else
      execute format('create policy active_staff_only on public.%I as restrictive for all to authenticated '
                  || 'using (public.is_active_staff()) with check (public.is_active_staff())', t.relname);
    end if;
    raise notice 'active_staff_only added to %', t.relname;
  end loop;
end;
$$;


-- ------------------------------------------------------------------
-- 2. Reviewers can't make themselves the reviewer of someone else's work.
--    Only an admin may assign a reviewer; a reviewer's bypass in
--    guard_work_item_update() should only apply to work they were
--    ALREADY reviewing. This trigger blocks the self-assignment that
--    opened that bypass, without touching the existing guard function.
-- ------------------------------------------------------------------
create or replace function public.guard_reviewer_self_assign()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.reviewer_id is not distinct from old.reviewer_id then
    return new;
  end if;
  if public.current_user_role() = 'admin' then
    return new;
  end if;
  if new.reviewer_id = auth.uid() then
    raise exception 'Only an admin can make you the reviewer of this work.';
  end if;
  return new;
end;
$$;

drop trigger if exists work_items_guard_reviewer_self_assign on public.work_items;
create trigger work_items_guard_reviewer_self_assign
  before update on public.work_items
  for each row execute function public.guard_reviewer_self_assign();


-- ------------------------------------------------------------------
-- 3. Employees can't reopen reviewed work or rewrite its history.
--    guard_work_item_update() stops an assignee from moving work INTO a
--    reviewer status, but not OUT of one: an employee could take their
--    own completed or approved item back to in_progress, and could set
--    completed_at / ready_for_review_at / created_by to anything.
--    For anyone who isn't an admin or the item's existing reviewer:
--      * completed work can't change status at all (admins reopen it via
--        the audited override, as the app already intends);
--      * approved / ready-to-submit work can only go back to Waiting for
--        Client -- the one move the app offers from those states;
--      * the tracking timestamps are set here from the status change
--        itself, so whatever the client sends is ignored.
--    Runs after work_items_guard (triggers fire in name order).
-- ------------------------------------------------------------------
create or replace function public.guard_work_item_employee_history()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  role text := public.current_user_role();
begin
  -- Client Work only: Firm Work has its own, deliberately open workflow.
  if old.work_scope is distinct from 'client' then
    return new;
  end if;
  if role = 'admin' or (role = 'reviewer' and old.reviewer_id = auth.uid()) then
    return new;
  end if;

  if new.status is distinct from old.status then
    if old.status = 'completed' then
      raise exception 'Completed work can only be reopened by an admin.';
    end if;
    if old.status in ('approved', 'ready_to_submit') and new.status <> 'waiting_for_client' then
      raise exception 'Approved work can only be sent back to Waiting for Client by its assignee.';
    end if;
    new.ready_for_review_at := case when new.status = 'ready_for_review' then now() else null end;
    -- (Reaching 'completed' here only happens if the live guard lets an
    -- assignee complete no-review work; record the time server-side.)
    new.completed_at := case when new.status = 'completed' then now() else old.completed_at end;
  else
    new.ready_for_review_at := old.ready_for_review_at;
    new.completed_at := old.completed_at;
  end if;

  new.created_by := old.created_by;
  new.created_at := old.created_at;
  return new;
end;
$$;

drop trigger if exists work_items_guard_employee_history on public.work_items;
create trigger work_items_guard_employee_history
  before update on public.work_items
  for each row execute function public.guard_work_item_employee_history();


-- ------------------------------------------------------------------
-- AFTER RUNNING -- quick checks (read-only):
--
--   -- every RLS table should now list active_staff_only:
--   select tablename, policyname, permissive from pg_policies
--   where schemaname = 'public' and policyname = 'active_staff_only';
--
--   -- tables in public WITHOUT row level security (these are NOT covered
--   -- by the policy above; any listed here deserve a look):
--   select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
--   where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity;
--
-- Then test with a throwaway staff account: deactivate it on the Staff
-- page, and confirm signing in shows "Your account has been deactivated".
--
-- Not covered here (can't be done from SQL in this repo):
--   * Supabase dashboard -> Authentication -> Sign In / Providers:
--     make sure "Allow new users to sign up" is OFF. handle_new_user()
--     makes every new auth user an ACTIVE employee.
--   * SECURITY DEFINER functions bypass RLS. Those that gate on
--     current_user_role() (e.g. the client-credential functions) are
--     covered by 1a; any that only check auth.uid() are not. Their
--     source isn't in this repo -- review them in Database -> Functions.
-- ------------------------------------------------------------------
