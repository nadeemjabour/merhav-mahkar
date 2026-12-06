-- An OAuth token identifies the researcher to the MCP service only. Its role has
-- no database grants and must not be granted to the PostgREST authenticator.
create role research_mcp_oauth nologin noinherit nosuperuser nocreatedb
 nocreaterole noreplication nobypassrls;
create role research_mcp_backend nologin noinherit nosuperuser nocreatedb
 nocreaterole noreplication nobypassrls;

create schema research_mcp;
revoke all on schema research_mcp from public;
grant usage on schema research_mcp to research_mcp_backend;

-- Deployment administrators opt in a workspace after verifying its identity.
-- The backend can use the functions below but cannot change this allowlist.
create table research_mcp.allowed_workspaces (
 workspace_id uuid primary key references public.research_workspaces(id) on delete cascade
);

create function research_mcp.membership(p_workspace uuid, p_user uuid)
returns text language sql stable security definer set search_path='' as $$
 select member.role::text
 from research_mcp.allowed_workspaces allowed
 join public.workspace_members member on member.workspace_id=allowed.workspace_id
 join auth.users account on account.id=member.user_id
 where allowed.workspace_id=p_workspace and member.user_id=p_user
  and member.role in ('viewer','editor','owner')
  and account.email_confirmed_at is not null and account.is_anonymous is false
  and account.deleted_at is null
  and (account.banned_until is null or account.banned_until<=pg_catalog.now());
$$;

create function research_mcp.read_state(p_workspace uuid, p_user uuid)
returns jsonb language sql stable security definer set search_path='' as $$
 select pg_catalog.jsonb_build_object('state',object.data,'etag',object.version)
 from public.workspace_runtime_objects object
 where object.workspace_id=p_workspace and object.key='state.json'
  and research_mcp.membership(p_workspace,p_user) is not null;
$$;

create function research_mcp.write_state(p_workspace uuid, p_user uuid,
 p_expected uuid, p_state jsonb)
returns jsonb language sql security definer set search_path='' as $$
 -- Lock the live authorization rows for the duration of the compare-and-swap.
 -- A simultaneous revocation and an update cannot both use a stale role.
 with permitted as materialized (
  select 1
  from research_mcp.allowed_workspaces allowed
  join public.workspace_members member on member.workspace_id=allowed.workspace_id
  join auth.users account on account.id=member.user_id
  where allowed.workspace_id=p_workspace and member.user_id=p_user
   and member.role in ('editor','owner')
   and account.email_confirmed_at is not null and account.is_anonymous is false
   and account.deleted_at is null
   and (account.banned_until is null or account.banned_until<=pg_catalog.now())
  for share of allowed, member
 )
 update public.workspace_runtime_objects object
 set data=p_state,version=pg_catalog.gen_random_uuid(),updated_at=pg_catalog.now()
 where object.workspace_id=p_workspace and object.key='state.json'
  and object.version=p_expected and pg_catalog.jsonb_typeof(p_state)='object'
  and exists (select 1 from permitted)
 returning pg_catalog.jsonb_build_object('etag',object.version);
$$;

revoke all on function research_mcp.membership(uuid,uuid),
 research_mcp.read_state(uuid,uuid), research_mcp.write_state(uuid,uuid,uuid,jsonb)
 from public, anon, authenticated, service_role, research_mcp_oauth;
grant execute on function research_mcp.membership(uuid,uuid),
 research_mcp.read_state(uuid,uuid), research_mcp.write_state(uuid,uuid,uuid,jsonb)
 to research_mcp_backend;
