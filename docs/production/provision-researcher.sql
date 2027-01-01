-- Install after the private workspace migration. Administrator only.
-- Never attach legacy data or accept a workspace ID from the researcher.
create function research_private.provision_researcher(
  p_site uuid, p_user uuid, p_role text, p_mcp boolean default false
) returns uuid language plpgsql security invoker set search_path='' as $$
declare
  w uuid;
begin
  if p_site is null or p_user is null or p_role is null
    or p_role not in ('editor','viewer','owner') or p_mcp is null
    or not exists (select 1 from public.research_workspaces where id=p_site)
  then raise exception 'Invalid site or enrollment parameters'; end if;
  perform 1 from auth.users where id=p_user and email_confirmed_at is not null
    and is_anonymous is false and deleted_at is null
    and (banned_until is null or banned_until<=clock_timestamp()) for update;
  if not found then raise exception 'Confirmed active account required'; end if;
  select workspace_id into w from research_private.assignments where user_id=p_user for update;
  if found then
    if not exists (
      select 1 from research_private.assignments a
      join public.workspace_members m using(workspace_id,user_id)
      where a.user_id=p_user and a.site_id=p_site and a.enabled and m.role=p_role
        and p_mcp=(exists(select 1 from research_mcp.allowed_workspaces x where x.workspace_id=w))
    ) then raise exception 'Assignment or permission mismatch'; end if;
    return w;
  end if;
  if exists(select 1 from public.workspace_members where user_id=p_user)
  then raise exception 'Review existing membership separately'; end if;
  w:=pg_catalog.gen_random_uuid();
  insert into public.research_workspaces(id,name) values(w,'Private workspace');
  perform research_private.enroll_empty(p_site,w,p_user,p_role,p_mcp);
  return w;
end $$;
revoke all on function research_private.provision_researcher(uuid,uuid,text,boolean)
  from public, anon, authenticated, service_role, research_mcp_oauth, research_mcp_backend;
