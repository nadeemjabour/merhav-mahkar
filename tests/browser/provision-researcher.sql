-- Only inside the disposable check-private-workspaces transaction.
do $$
declare
  site uuid:=gen_random_uuid();
  u uuid:=gen_random_uuid();
  v uuid:=gen_random_uuid();
  w uuid;
  z uuid;
begin
  if has_function_privilege('authenticated','research_private.provision_researcher(uuid,uuid,text,boolean)','EXECUTE')
    or has_function_privilege('research_mcp_backend','research_private.provision_researcher(uuid,uuid,text,boolean)','EXECUTE')
  then raise exception 'Unexpected provisioning permission'; end if;
  insert into public.research_workspaces(id,name) values(site,'Test site');
  insert into auth.users(id,email_confirmed_at) values(u,now()),(v,null);
  begin
    perform research_private.provision_researcher(site,v,'editor');
    raise exception using errcode='XX000',message='Unconfirmed enrollment';
  exception when raise_exception then null; end;
  update auth.users set email_confirmed_at=now() where id=v;
  w:=research_private.provision_researcher(site,u,'editor',true);
  z:=research_private.provision_researcher(site,v,'viewer');
  if w=z or w=site or z=site or w is distinct from research_private.provision_researcher(site,u,'editor',true)
    or not exists(select 1 from research_mcp.allowed_workspaces where workspace_id=w)
    or exists(select 1 from research_mcp.allowed_workspaces where workspace_id=z)
    or (select count(*) from public.workspace_runtime_objects where workspace_id in (w,z)
        and key='state.json' and data->'papers'='[]'::jsonb)<>2
  then raise exception 'Workspace provisioning invariant failed'; end if;
  begin
    perform research_private.provision_researcher(site,v,'owner',true);
    raise exception using errcode='XX000',message='Replay changed permissions';
  exception when raise_exception then null; end;
  update research_private.assignments set enabled=false where user_id=u;
  begin
    perform research_private.provision_researcher(site,u,'editor',true);
    raise exception using errcode='XX000',message='Disabled account restored';
  exception when raise_exception then null; end;
end $$;
