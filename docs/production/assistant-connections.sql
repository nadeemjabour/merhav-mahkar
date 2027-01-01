-- Proposed primary-only schema. Not part of automatic migrations.
-- Run in a reviewed transaction only after checking auth and restricted role privileges.
-- No changes to existing memberships, grants, research objects or Auth records.
create table research_mcp.assistant_connections (
  workspace_id uuid not null, user_id uuid not null references auth.users(id) on delete cascade,
  client_id uuid not null references auth.oauth_clients(id) on delete cascade,
  project_id text, preferred boolean not null default false,
  started timestamptz, blocked timestamptz, verified timestamptz, valid_until timestamptz,
  verified_session uuid, window_start timestamptz, request_count integer not null default 0,
  review_id uuid, review jsonb, review_until timestamptz, approved boolean not null default false,
  primary key (workspace_id,user_id,client_id),
  foreign key (workspace_id,user_id) references public.workspace_members(workspace_id,user_id) on delete cascade
);
alter table research_mcp.assistant_connections enable row level security;
revoke all on research_mcp.assistant_connections from public,anon,authenticated,service_role,research_mcp_oauth,research_mcp_backend;
create unique index assistant_default on research_mcp.assistant_connections(workspace_id,user_id) where preferred;

-- Only the restricted application backend may perform these operations. Neither
-- session identifiers nor OAuth credentials are returned to an assistant or browser.
create function research_mcp.assistant_connection(w uuid, u uuid, c uuid, op text, arg jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  r research_mcp.assistant_connections%rowtype;
  grant_time timestamptz;
  now_at timestamptz := clock_timestamp();
  session_key uuid;
  valid boolean := false;
  role_name text;
  state text;
begin
  role_name := research_mcp.membership(w,u);
  if role_name is null or op is null or op not in
    ('status','open','prefer','disconnect','access','verified','commit','review','approve','reject') then
    return null;
  end if;
  if op <> 'status' then
    if op = 'prefer' then
      perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(w::text || u::text,0));
      update research_mcp.assistant_connections set preferred=false
       where workspace_id=w and user_id=u and preferred;
    end if;
    insert into research_mcp.assistant_connections(workspace_id,user_id,client_id) values(w,u,c)
      on conflict do nothing;
    select * into strict r from research_mcp.assistant_connections
      where workspace_id=w and user_id=u and client_id=c for update;
    if r.review_until <= now_at then
      update research_mcp.assistant_connections set review=null,review_id=null,approved=false,review_until=null
        where workspace_id=w and user_id=u and client_id=c;
      r.review_id := null;
    end if;
  else
    select * into r from research_mcp.assistant_connections
      where workspace_id=w and user_id=u and client_id=c;
  end if;
  select granted_at into grant_time from auth.oauth_consents
    where user_id=u and client_id=c and revoked_at is null
      and (r.blocked is null or granted_at > r.blocked) and 'email'=any(regexp_split_to_array(scopes,'[, ]+'));
  if op = 'open' then
    if arg->>'project' is not null and not exists (
      select 1 from public.workspace_runtime_objects o, lateral jsonb_array_elements(o.data->'papers') p
      where o.workspace_id=w and o.key='state.json' and p->>'id'=arg->>'project'
      and coalesce(p->>'sensitive','false')='false' and p->>'deletedAt' is null
      and p->>'archivedAt' is null and p->>'trashedAt' is null
    ) then return null; end if;
    update research_mcp.assistant_connections set project_id=arg->>'project',started=now_at
      where workspace_id=w and user_id=u and client_id=c;
  elsif op = 'prefer' then
    update research_mcp.assistant_connections set preferred=true
      where workspace_id=w and user_id=u and client_id=c;
  elsif op = 'disconnect' then
    update research_mcp.assistant_connections set project_id=null,verified=null,verified_session=null,
      started=null,blocked=now_at,valid_until=null,review=null,review_id=null,approved=false,review_until=null
      where workspace_id=w and user_id=u and client_id=c;
  elsif op in ('approve','reject') then
    if role_name='viewer' or grant_time is null or r.review_id is null or
      r.review_id is distinct from (arg->>'id')::uuid or r.review_until <= now_at
      or r.review->>'grant' is distinct from extract(epoch from grant_time)::text then return null; end if;
    update research_mcp.assistant_connections set approved=(op='approve'),
      review=case when op='approve' then review end,
      review_id=case when op='approve' then review_id end
      where workspace_id=w and user_id=u and client_id=c;
  elsif op = 'status' then
    valid := grant_time is not null and r.verified >= grant_time and exists (
      select 1 from auth.sessions where user_id=u and oauth_client_id=c and id=r.verified_session
      and (not_after is null or not_after>now_at) and created_at >= grant_time);
    state := case
      when valid and r.valid_until > now_at then 'connected'
      when r.started > now_at-interval '2 minutes' and (r.verified is null or r.started>r.verified) then 'connecting'
      when grant_time is not null then 'reconnect'
      else 'connect' end;
    return jsonb_build_object('state',state,'preferred',coalesce(r.preferred,false),
      'granted',grant_time is not null,'verifiedAt',case when valid then r.verified end,
      'expiresAt',case when valid then r.valid_until end,
      'review',case when role_name<>'viewer' and grant_time is not null and r.review_until>now_at
        and r.review->>'grant'=extract(epoch from grant_time)::text and r.approved is false
        then jsonb_build_object('id',r.review_id,'changes',r.review->'changes') end);
  else
    session_key := (arg->>'session')::uuid;
    if grant_time is null or session_key is null or not exists (
      select 1 from auth.sessions where user_id=u and oauth_client_id=c and id=session_key
        and (not_after is null or not_after>now_at) and created_at >= grant_time
    ) or coalesce(to_timestamp((arg->>'exp')::double precision),now_at)<=now_at then return null; end if;
    if op='commit' then
      -- The grant, session and connection must remain valid through the same
      -- transaction that locks the membership and performs the versioned save.
      perform 1 from auth.oauth_consents where user_id=u and client_id=c and revoked_at is null
        and granted_at=grant_time for share;
      if not found then return null; end if;
      perform 1 from auth.sessions where user_id=u and oauth_client_id=c and id=session_key
        and (not_after is null or not_after>clock_timestamp()) for share;
      if not found or role_name='viewer' then return null; end if;
      if arg ? 'changes' then
        if not r.approved or r.review_until is null or r.review_until<=clock_timestamp() or
          r.review is distinct from jsonb_build_object('changes',arg->'changes','etag',arg->>'etag',
            'grant',extract(epoch from grant_time)::text,'session',session_key) then return null; end if;
        update research_mcp.assistant_connections set review=null,review_until=null,review_id=null,approved=false
          where workspace_id=w and user_id=u and client_id=c;
      end if;
      return research_mcp.write_state(w,u,(arg->>'etag')::uuid,arg->'state');
    elsif op='access' then
      if r.window_start is null or r.window_start <= now_at-interval '1 minute' then
        r.window_start := now_at;
        r.request_count := 0;
      end if;
      if r.request_count>=90 then return jsonb_build_object('limited',true); end if;
      update research_mcp.assistant_connections set window_start=r.window_start,request_count=r.request_count+1
        where workspace_id=w and user_id=u and client_id=c;
    elsif op='verified' then
      update research_mcp.assistant_connections set verified=now_at, verified_session=session_key,
        valid_until=to_timestamp((arg->>'exp')::double precision),started=null
        where workspace_id=w and user_id=u and client_id=c;
    elsif op='review' then
      if role_name='viewer' or arg->>'etag' is null or jsonb_typeof(arg->'changes') is distinct from 'object'
        then return null; end if;
      arg := jsonb_build_object('changes',arg->'changes','etag',arg->>'etag','grant',extract(epoch from grant_time)::text,'session',session_key);
      if r.review_id is null or r.review is distinct from arg then
        update research_mcp.assistant_connections set review_id=pg_catalog.gen_random_uuid(),review=arg,
          review_until=now_at+interval '10 minutes',approved=false
          where workspace_id=w and user_id=u and client_id=c;
        return jsonb_build_object('approved',false);
      end if;
      return jsonb_build_object('approved',r.approved);
    end if;
    return jsonb_build_object('ok',true,'project',r.project_id);
  end if;
  return jsonb_build_object('ok',true);
end;
$$;
revoke all on function research_mcp.assistant_connection(uuid,uuid,uuid,text,jsonb)
  from public,anon,authenticated,service_role,research_mcp_oauth;
grant execute on function research_mcp.assistant_connection(uuid,uuid,uuid,text,jsonb) to research_mcp_backend;
