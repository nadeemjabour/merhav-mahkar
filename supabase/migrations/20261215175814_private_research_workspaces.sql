-- Apply as the migration owner, after reviewing the account and storage inventory.
-- No legacy workspace, email grant, or MCP allowlist entry creates a binding.
create schema research_private;
revoke all on schema research_private from public, anon, authenticated, service_role;
create table research_private.assignments (
 workspace_id uuid primary key references public.research_workspaces(id),
 user_id uuid not null unique references auth.users(id),
 site_id uuid not null,
 enabled boolean not null default true
);
alter table research_private.assignments enable row level security;
revoke all on research_private.assignments from public, anon, authenticated, service_role;
-- Revoke by setting enabled=false. An old workspace must never be recycled.
create function research_private.guard_assignment() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 if tg_op='DELETE' or (new.workspace_id,new.user_id,new.site_id)
      is distinct from (old.workspace_id,old.user_id,old.site_id) then
  raise exception 'A private workspace cannot be reassigned';
 end if;
 return new;
end $$;
revoke all on function research_private.guard_assignment() from public;
create trigger guard_assignment before update or delete on research_private.assignments
 for each row execute function research_private.guard_assignment();

-- The old email claim could recreate a membership which an administrator removed.
revoke execute on function public.claim_workspace_access() from public, anon, authenticated;
revoke insert, update, delete on public.workspace_members, public.research_workspaces from anon, authenticated;

create function research_private.access_for(p_user uuid)
returns table(user_id uuid,site_id uuid,workspace_id uuid,role text,mcp_enabled boolean)
language sql stable security invoker set search_path='' as $$
 select a.user_id,a.site_id,a.workspace_id,m.role::text,
  exists (select 1 from research_mcp.allowed_workspaces w where w.workspace_id=a.workspace_id)
 from research_private.assignments a
 join public.workspace_members m on m.user_id=a.user_id and m.workspace_id=a.workspace_id
 join auth.users u on u.id=a.user_id
 where a.user_id=p_user and a.enabled and m.role in ('viewer','editor','owner')
  and u.email_confirmed_at is not null and u.is_anonymous is false
  and u.deleted_at is null and (u.banned_until is null or u.banned_until<=pg_catalog.now());
$$;
revoke all on function research_private.access_for(uuid) from public, anon, authenticated, service_role;

-- Only this zero-argument helper is callable by a web session. It cannot list other accounts.
create function research_private.for_session()
returns table(user_id uuid,site_id uuid,workspace_id uuid,role text,mcp_enabled boolean)
language sql stable security definer set search_path='' as $$
 select * from research_private.access_for((select auth.uid()));
$$;
revoke all on function research_private.for_session() from public, anon, authenticated, service_role;
grant usage on schema research_private to authenticated;
grant execute on function research_private.for_session() to authenticated;
create function public.current_private_workspace(p_site uuid)
returns table(user_id uuid,site_id uuid,workspace_id uuid,role text,mcp_enabled boolean)
language sql stable security invoker set search_path='' as $$
 select * from research_private.for_session() where site_id=p_site or p_site is null;
$$;
revoke all on function public.current_private_workspace(uuid) from public, anon, authenticated, service_role;
grant execute on function public.current_private_workspace(uuid) to authenticated;

-- Intersect existing policies, including any legacy shared memberships, with the private binding.
alter table public.workspace_members enable row level security;
alter table public.research_workspaces enable row level security;
create policy private_member on public.workspace_members as restrictive for select to anon, authenticated
 using (user_id=(select auth.uid()) and workspace_id in (select workspace_id from research_private.for_session()));
create policy private_workspace on public.research_workspaces as restrictive for select to anon, authenticated
 using (id in (select workspace_id from research_private.for_session()));
-- The original editor_write policy also applied to SELECT. Keep member_read as
-- the only permissive read policy, and preserve the same three write checks.
drop policy editor_write on public.workspace_runtime_objects;
create policy editor_insert on public.workspace_runtime_objects for insert to authenticated
 with check (workspace_id in (select workspace_id from public.workspace_members
   where user_id=(select auth.uid()) and role in ('owner','editor')));
create policy editor_update on public.workspace_runtime_objects for update to authenticated
 using (workspace_id in (select workspace_id from public.workspace_members
   where user_id=(select auth.uid()) and role in ('owner','editor')));
create policy editor_delete on public.workspace_runtime_objects for delete to authenticated
 using (workspace_id in (select workspace_id from public.workspace_members
   where user_id=(select auth.uid()) and role in ('owner','editor')));

create policy private_read on public.workspace_runtime_objects as restrictive for select to authenticated
 using (workspace_id in (select workspace_id from research_private.for_session()));
create policy private_insert on public.workspace_runtime_objects as restrictive for insert to authenticated
 with check (workspace_id in (select workspace_id from research_private.for_session() where role in ('editor','owner')));
create policy private_update on public.workspace_runtime_objects as restrictive for update to authenticated
 using (workspace_id in (select workspace_id from research_private.for_session() where role in ('editor','owner')))
 with check (workspace_id in (select workspace_id from research_private.for_session() where role in ('editor','owner')));
create policy private_delete on public.workspace_runtime_objects as restrictive for delete to authenticated
 using (workspace_id in (select workspace_id from research_private.for_session() where role in ('editor','owner')));

-- The bucket must be private. Leave policies for unrelated buckets unchanged.
do $$ begin
 if not (select relrowsecurity from pg_catalog.pg_class where oid='storage.objects'::regclass) then
  raise exception 'Storage row level security is required';
 end if;
 if not exists (select 1 from storage.buckets where id='research-files' and public is false) then
  raise exception 'Make research-files private before enabling private workspaces';
 end if;
end $$;
create policy private_files_anon on storage.objects as restrictive for all to anon
 using (bucket_id<>'research-files') with check (bucket_id<>'research-files');
create policy private_file_read on storage.objects as restrictive for select to authenticated
 using (bucket_id<>'research-files' or split_part(name,'/',1) in
   (select workspace_id::text from research_private.for_session()));
create policy private_file_insert on storage.objects as restrictive for insert to authenticated
 with check (bucket_id<>'research-files' or split_part(name,'/',1) in
   (select workspace_id::text from research_private.for_session() where role in ('owner','editor')));
create policy private_file_update on storage.objects as restrictive for update to authenticated
 using (bucket_id<>'research-files' or split_part(name,'/',1) in
   (select workspace_id::text from research_private.for_session() where role in ('owner','editor')))
 with check (bucket_id<>'research-files' or split_part(name,'/',1) in
   (select workspace_id::text from research_private.for_session() where role in ('owner','editor')));
create policy private_file_delete on storage.objects as restrictive for delete to authenticated
 using (bucket_id<>'research-files' or split_part(name,'/',1) in
   (select workspace_id::text from research_private.for_session() where role in ('owner','editor')));

create function research_mcp.resolve_workspace(p_site uuid,p_user uuid)
returns table(user_id uuid,site_id uuid,workspace_id uuid,role text,mcp_enabled boolean)
language sql stable security definer set search_path='' as $$
 select * from research_private.access_for(p_user) where site_id=p_site and mcp_enabled;
$$;
revoke all on function research_mcp.resolve_workspace(uuid,uuid)
 from public, anon, authenticated, service_role, research_mcp_oauth;
grant execute on function research_mcp.resolve_workspace(uuid,uuid) to research_mcp_backend;

-- Existing read_state calls membership for every read, independently of the HTTP check.
create or replace function research_mcp.membership(p_workspace uuid,p_user uuid)
returns text language sql stable security definer set search_path='' as $$
 select role from research_private.access_for(p_user) where workspace_id=p_workspace and mcp_enabled;
$$;

create or replace function research_mcp.write_state(p_workspace uuid, p_user uuid,
 p_expected uuid, p_state jsonb)
returns jsonb language sql security definer set search_path='' as $$
 -- Lock the live authorization rows for the duration of the compare-and-swap.
 -- A simultaneous revocation and an update cannot both use a stale role.
 with permitted as materialized (
  select 1
  from research_mcp.allowed_workspaces allowed
  join public.workspace_members member on member.workspace_id=allowed.workspace_id
  join auth.users account on account.id=member.user_id
  join research_private.assignments a on a.workspace_id=member.workspace_id and a.user_id=member.user_id
  where a.enabled and allowed.workspace_id=p_workspace and member.user_id=p_user
   and member.role in ('editor','owner')
   and account.email_confirmed_at is not null and account.is_anonymous is false
   and account.deleted_at is null
   and (account.banned_until is null or account.banned_until<=pg_catalog.now())
  for share of a, allowed, member, account
 )
 update public.workspace_runtime_objects object
 set data=p_state,version=pg_catalog.gen_random_uuid(),updated_at=pg_catalog.now()
 where object.workspace_id=p_workspace and object.key='state.json'
  and object.version=p_expected and pg_catalog.jsonb_typeof(p_state)='object'
  and exists (select 1 from permitted)
 returning pg_catalog.jsonb_build_object('etag',object.version);
$$;

-- An administrator first creates a new empty workspace using the site's import schema.
-- This helper deliberately refuses existing memberships, files, state and email grants.
create function research_private.enroll_empty(p_site uuid,p_workspace uuid,p_user uuid,
 p_role text,p_mcp boolean default false)
returns void language plpgsql security invoker set search_path='' as $$
begin
 if p_role is null or p_role not in ('viewer','editor','owner') or not exists (
   select 1 from auth.users u where u.id=p_user and u.email_confirmed_at is not null
   and u.is_anonymous is false and u.deleted_at is null
   and (u.banned_until is null or u.banned_until<=pg_catalog.now())
 ) then raise exception 'Verify the account and role before enrollment'; end if;
 perform 1 from public.research_workspaces where id=p_workspace for update;
 if not found or exists (select 1 from public.workspace_members where workspace_id=p_workspace)
   or exists (select 1 from public.workspace_access_grants where workspace_id=p_workspace)
   or exists (select 1 from public.workspace_runtime_objects where workspace_id=p_workspace)
   or exists (select 1 from research_mcp.allowed_workspaces where workspace_id=p_workspace)
   or exists (select 1 from storage.objects where bucket_id='research-files'
     and split_part(name,'/',1)=p_workspace::text)
 then raise exception 'A new empty workspace is required'; end if;
 insert into research_private.assignments(site_id,workspace_id,user_id) values(p_site,p_workspace,p_user);
 insert into public.workspace_members(workspace_id,user_id,role) values(p_workspace,p_user,p_role);
 insert into public.workspace_runtime_objects(workspace_id,key,data)
  values(p_workspace,'state.json','{"rev":0,"papers":[],"tasks":[],"chapters":[],"activity":[]}');
 if p_mcp is true then
  insert into research_mcp.allowed_workspaces(workspace_id) values(p_workspace);
 end if;
end $$;
revoke all on function research_private.enroll_empty(uuid,uuid,uuid,text,boolean)
 from public, anon, authenticated, service_role, research_mcp_oauth, research_mcp_backend;
