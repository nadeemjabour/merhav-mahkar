// Runs only on a new disposable PostgreSQL cluster with a private Unix socket.
// No project URLs, database credentials, real identities or hosted data are used.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { randomUUID,createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { ResearchState } from '../contracts/mcp.js';

interface Connection {
  connect(): Promise<void>;
  end(): Promise<void>;
  query<T>(text: string, values?: string[]): Promise<{ rows: T[] }>;
}
const { Client } = require('pg') as { Client: new (options: object) => Connection };

async function check(db: Connection) {
  const site = randomUUID();
  Object.assign(process.env,{RW_PRIMARY_PROJECT_ID:'prj_fixture',RW_PRIMARY_PROVIDER:'https://primary.example',
    RW_PRIMARY_WORKSPACE_SHA256:createHash('sha256').update(site).digest('hex')});
  const { mcpQueries } = await import('../server/mcp-database.mjs');
  const { createVercelMcpHandler } = await import('../routes/mcp.mjs');
  const { createHandler } = await import('../routes/workspace.mjs');
  const queries = mcpQueries(db);
  const sql = async (text: string, ...args: string[]) => (await db.query<Record<string, string>>(text, args)).rows;
  const denied = async (text: string, code = '42501') => {
    await sql('savepoint denied_case');
    await assert.rejects(sql(text), { code });
    await sql('rollback to savepoint denied_case');
  };
  await sql(`begin;
    create role anon;
    create role authenticated;
    create role service_role;
    create schema auth;
    create schema storage;
    create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,
      is_anonymous boolean default false,deleted_at timestamptz,banned_until timestamptz);
    create function auth.uid() returns uuid language sql stable as
      $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
    create table public.research_workspaces(id uuid primary key);
    create table public.workspace_members(workspace_id uuid,user_id uuid,role text,primary key(workspace_id,user_id));
    create table storage.buckets(id text primary key,public boolean);
    insert into storage.buckets values ('research-files',false);
    create table storage.objects(bucket_id text,name text);
    grant usage on schema auth,storage to anon,authenticated;
    grant all on storage.objects to authenticated,anon;
    grant select,insert,update,delete on public.workspace_members,public.research_workspaces to authenticated;
    alter table storage.objects enable row level security;
    -- Deliberately broad legacy policies to prove the new restrictions intersect them.
    create policy old_files on storage.objects for all to anon,authenticated using (true) with check (true);
    create policy old_members on public.workspace_members for select to authenticated using (true);
    create policy old_workspaces on public.research_workspaces for select to authenticated using (true);`);
  for (const name of ['20261126_runtime.sql', '20261206120000_mcp_access.sql',
    '20261215175814_private_research_workspaces.sql']) {
    if (name.endsWith('private_research_workspaces.sql')) {
      await sql('create policy old_runtime on public.workspace_runtime_objects for all to authenticated using (true) with check (true)');
    }
    await sql(readFileSync(join(__dirname,'../supabase/migrations',name),'utf8'));
  }
  const otherSite = randomUUID();
  const alice = randomUUID(), bob = randomUUID(), pending = randomUUID();
  const a = randomUUID(), b = randomUUID(), old = randomUUID();
  for (const user of [alice,bob,pending]) await sql('insert into auth.users(id,email_confirmed_at) values($1,now())',user);
  for (const [id, marker] of [[a,'ALPHA'],[b,'BRAVO'],[old,'LEGACY']]) {
    await sql('insert into public.research_workspaces values($1)', id);
    await sql('insert into research_mcp.allowed_workspaces values($1)',id);
    for (const user of [alice,bob,pending]) {
      await sql("insert into public.workspace_members values($1,$2,'editor')",id,user);
    }
    const state = { rev: 1, papers:[{id:'same',title:marker}], chapters:[], tasks:[], activity:[],
      qualitativeInterviews:[{id:'same',paperId:'same',sourceText:marker}] };
    for (const key of ['state.json','chats/same','safety/backup']) {
      await sql('insert into public.workspace_runtime_objects(workspace_id,key,data) values($1,$2,$3)',id,key,JSON.stringify(state));
    }
    await sql("insert into storage.objects values('research-files',$1)",id + '/same');
  }
  await sql('insert into research_private.assignments(workspace_id,user_id,site_id) values ($1,$2,$5),($3,$4,$5)',a,alice,b,bob,site);
  await denied("update research_private.assignments set site_id=gen_random_uuid()", 'P0001');
  await denied("delete from research_private.assignments", 'P0001');
  await denied("insert into research_private.assignments select '" + old + "',user_id,site_id,true from research_private.assignments limit 1",'23505');

  const asWeb = async (user: string) => {
    await sql('set local role authenticated');
    await sql("select set_config('request.jwt.claim.sub',$1,true)",user);
  };
  const asBackend = async () => { await sql('set local role research_mcp_backend'); };
  const admin = async () => { await sql('reset role'); };
  const webAccess = () => sql('select * from public.current_private_workspace($1)',site);
  await sql('set local role anon');
  assert.deepEqual(await sql('select * from storage.objects'),[]);
  await denied('select * from public.current_private_workspace(null)');
  await asWeb(pending);
  assert.deepEqual(await webAccess(),[]);
  assert.deepEqual(await sql('select * from public.workspace_runtime_objects'),[]);
  await denied('select public.claim_workspace_access()');
  await denied('select * from research_private.assignments');
  await denied("select research_private.enroll_empty(null,null,null,'owner',true)");
  await denied("select * from research_private.access_for(null)");
  await denied('select * from research_mcp.resolve_workspace(null,null)');
  await denied("update public.workspace_members set role='owner'");
  await asBackend();
  await denied('select * from public.workspace_runtime_objects');
  await denied('select * from research_private.assignments');
  assert.deepEqual(await queries.resolveWorkspace(site,pending),[]);
  await sql('set local role research_mcp_oauth');
  await denied('select * from public.workspace_runtime_objects');
  await denied('select * from research_mcp.resolve_workspace(null,null)');

  for (const [user,own,foreign] of [[alice,a,b],[bob,b,a]]) {
    await asWeb(user);
    assert.deepEqual((await webAccess()).map(row => row.workspace_id),[own]);
    assert.deepEqual(await sql('select * from public.current_private_workspace($1)',otherSite),[]);
    assert.deepEqual(await sql('select id from public.research_workspaces'),[{id:own}]);
    assert.deepEqual(await sql('select user_id from public.workspace_members'),[{user_id:user}]);
    assert.deepEqual((await sql('select workspace_id from public.workspace_runtime_objects')).map(x=>x.workspace_id),[own,own,own]);
    assert.deepEqual(await sql('select name from storage.objects'),[{name:own+'/same'}]);
    await denied("insert into storage.objects values ('research-files','" + foreign + "/other')");
    await denied("update storage.objects set name='" + foreign + "/other'");
    assert.deepEqual(await sql('delete from storage.objects where name=$1 returning name',foreign+'/same'),[]);
    await denied("select public.write_workspace_object('" + foreign + "','chats/new','{}')");
    assert.deepEqual(await sql('delete from public.workspace_runtime_objects where workspace_id=$1 returning key',foreign),[]);
    await sql("select public.write_workspace_object($1,'chats/same','{}')",own);
    await sql("insert into storage.objects values ('research-files',$1)", own + '/new');
    await sql('delete from storage.objects where name=$1',own+'/new');
    await asBackend();
    assert.deepEqual(await queries.resolveWorkspace(otherSite,user),[]);
    assert.deepEqual((await queries.resolveWorkspace(site,user) as {workspace_id:string}[]).map(r=>r.workspace_id),[own]);
    assert.equal(await queries.readState(foreign,user),null);
    assert.equal(await queries.readState(old,user),null);
    const state = await queries.readState(own,user);
    assert(state);
    assert.equal(await queries.writeState(own,user,randomUUID(),state.state),null);
    assert.equal(await queries.writeState(own,user === alice ? bob : alice,state.etag,state.state),null);
  }
  // Repeat the application checks with just the tracked runtime policies.
  await admin();
  await sql('drop policy old_runtime on public.workspace_runtime_objects');
  await asWeb(alice);
  await sql("select public.write_workspace_object($1,'chats/same','{}')",a);
  assert.equal((await sql('select * from public.workspace_runtime_objects')).length,3);
  // Exercise the real handlers and SQL on the same records. Only Auth and the HTTP
  // transport for PostgREST are simulated. The test database has no network listener.
  const origin = 'https://workspace.example', issuer = 'https://login.example/auth/v1';
  const chatgpt = randomUUID(), claude = randomUUID();
  const env = {
    APP_URL: origin, SUPABASE_URL:'https://login.example', SUPABASE_PUBLISHABLE_KEY:'fixture',
    RESEARCH_WORKSPACE_ID:site, MCP_OAUTH_CLIENT_ID:chatgpt, MCP_CLAUDE_OAUTH_CLIENT_ID:claude,
    MCP_OAUTH_REDIRECT_URI:'https://chatgpt.com/connector/oauth/fixture',
    MCP_DATABASE_URL:'postgresql://research_mcp_vercel:fixture@database.example/postgres',
  };
  const sessions = new Map<string,string>();
  const identity = async (input: Parameters<typeof fetch>[0], options?: RequestInit) => {
    assert.equal(input,issuer+'/user');
    const user = sessions.get(new Headers(options?.headers).get('authorization')!);
    return user ? Response.json({id:user,email_confirmed_at:'2026-01-01T00:00:00Z',is_anonymous:false})
      : Response.json({}, {status:401});
  };
  const mcp = createVercelMcpHandler({env, database:queries, fetcher:identity});
  const web = createHandler({env, fetcher: async (input, options) => {
    const url = new URL(String(input));
    if (url.pathname === '/auth/v1/user') return identity(input,options);
    if (url.pathname === '/rest/v1/rpc/current_private_workspace') {
      assert.deepEqual(JSON.parse(String(options?.body)),{p_site:site});
      return Response.json(await webAccess());
    }
    assert.equal(url.pathname,'/rest/v1/workspace_runtime_objects');
    assert.equal(url.searchParams.get('key'),'eq.state.json');
    return Response.json(await sql("select data,version from public.workspace_runtime_objects where workspace_id=$1 and key='state.json'",
      url.searchParams.get('workspace_id')!.slice(3)));
  }});
  const invoke = async (user: string, client: string, name: string, args = {}) => {
    await asBackend();
    const claims = {iss:issuer, aud:['authenticated',origin+'/mcp'],client_id:client,sub:user,
      scope:client === claude ? 'email offline_access' : 'openid email offline_access',
      role:'research_mcp_oauth',is_anonymous:false,exp:Math.floor(Date.now()/1000)+120};
    const auth = 'Bearer e30.'+Buffer.from(JSON.stringify(claims)).toString('base64url')+'.fixture';
    sessions.set(auth,user);
    return mcp(new Request(origin+'/mcp',{method:'POST', headers:{Authorization:auth,
      Origin:client === chatgpt ? 'https://chatgpt.com' : 'https://claude.ai'},
      body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}})}));
  };
  for (const [user,marker,other] of [[alice,'ALPHA','BRAVO'],[bob,'BRAVO','ALPHA']]) {
    for (const client of [chatgpt,claude]) {
      const listing = await invoke(user,client,'list_research_projects');
      assert.equal(listing.status,200);
      const projects = (await listing.json()).result.structuredContent.projects;
      assert.deepEqual(projects.map((p: {name:string})=>p.name),[marker]);
      const task = await invoke(user,client,'create_research_task',{
        research_project_id:'same',title:marker+' task',idempotency_key:'same-request-key',
      });
      assert.equal(task.status,200);
      const result = (await task.json()).result.structuredContent;
      assert.equal(result.task.title,marker+' task');
      assert.equal(Boolean(result.replayed),client === claude);
      assert.equal((await invoke(pending,client,'list_research_projects')).status,403);
    }
    await asWeb(user);
    sessions.set('Bearer browser',user);
    const state = await web(new Request(origin+'/api/state',{headers:{Cookie:'rw-access=browser'}}));
    assert.equal(state.status,200);
    const data = await state.json();
    assert.deepEqual(data.tasks.map((t: {title:string})=>t.title),[marker+' task']);
    assert(!JSON.stringify(data).includes(other) && !JSON.stringify(data).includes('LEGACY'));
  }
  await asBackend();
  const original = (await queries.readState(a,alice))!;
  assert(original);
  const noWrite = async () => {
    await asBackend();
    assert.equal(await queries.writeState(a,alice,original.etag,original.state as ResearchState),null);
  };
  await admin();
  await sql("update public.workspace_members set role='viewer' where user_id=$1 and workspace_id=$2",alice,a);
  await noWrite();
  await asWeb(alice);
  await denied("select public.write_workspace_object('"+a+"','chats/new','{}')");
  assert.deepEqual(await sql('delete from storage.objects returning name'),[]);
  await admin();
  await sql("update public.workspace_members set role='editor' where user_id=$1 and workspace_id=$2",alice,a);
  await sql('delete from research_mcp.allowed_workspaces where workspace_id=$1',a);
  await noWrite();
  assert.equal(await queries.readState(a,alice),null);
  await asWeb(alice);
  assert.equal((await webAccess()).length,1);
  await admin();
  await sql('insert into research_mcp.allowed_workspaces values($1)',a);
  for (const change of [
    'update research_private.assignments set enabled=false where user_id=$1',
    'delete from public.workspace_members where user_id=$1',
    'update auth.users set email_confirmed_at=null where id=$1',
    'update auth.users set is_anonymous=true where id=$1',
    'update auth.users set deleted_at=now() where id=$1',
    "update auth.users set banned_until=now()+interval '1 hour' where id=$1",
  ]) {
    await sql('savepoint revocation');
    await sql(change,alice);
    await asWeb(alice);
    assert.deepEqual(await webAccess(),[]);
    assert.deepEqual(await sql('select * from storage.objects'),[]);
    assert.deepEqual(await sql('select * from public.workspace_runtime_objects'),[]);
    await noWrite();
    assert.equal(await queries.readState(a,alice),null);
    for (const client of [chatgpt,claude]) {
      assert.equal((await invoke(alice,client,'list_research_projects')).status,403);
      assert.equal((await invoke(bob,client,'list_research_projects')).status,200);
    }
    await sql('rollback to savepoint revocation');
  }
  const fresh = randomUUID();
  await denied("select research_private.enroll_empty('"+site+"','"+old+"','"+pending+"','owner',true)",'P0001');
  await sql('insert into public.research_workspaces values($1)',fresh);
  await sql("select research_private.enroll_empty($1,$2,$3,'owner')",site,fresh,pending);
  await asWeb(pending);
  assert.deepEqual((await webAccess()).map(row=>row.workspace_id),[fresh]);
  assert.deepEqual(await sql("select data->'papers' as studies from public.workspace_runtime_objects"),[{studies:[]}]);
  await asBackend();
  assert.deepEqual(await queries.resolveWorkspace(site,pending),[]);
  // Production profile, both MCP clients and the connection panel use a real
  // disposable database. No credentials, HTTP traffic or hosted writes.
  await admin();
  await sql(`create table auth.oauth_clients(id uuid primary key);
    create table auth.oauth_consents(user_id uuid,client_id uuid,scopes text,granted_at timestamptz,revoked_at timestamptz,
      primary key(user_id,client_id));
    create table auth.sessions(id uuid primary key,user_id uuid,oauth_client_id uuid,created_at timestamptz,not_after timestamptz);`);
  await sql(readFileSync(join(__dirname,'../docs/production/assistant-connections.sql'),'utf8'));
  await sql("alter table public.research_workspaces add column name text not null default 'Existing'; alter table public.research_workspaces alter column name drop default");
  await sql(readFileSync(join(__dirname,'../docs/production/provision-researcher.sql'),'utf8'));
  await sql(readFileSync(join(__dirname,'../tests/browser/provision-researcher.sql'),'utf8'));
  const production = 'https://merhav-mahkar-wine.vercel.app';
  const prodEnv = {...env, APP_URL:production,SUPABASE_URL:'https://primary.example',VERCEL_ENV:'production',VERCEL_PROJECT_ID:'prj_fixture',
    RW_PRIMARY_ACCESS:'private-assignments',RW_PRIMARY_ASSISTANTS:'v1'};
  const prodQueries = mcpQueries(db,prodEnv);
  const sessionId = new Map<string,string>();
  for (const client of [chatgpt,claude]) {
    await sql('insert into auth.oauth_clients values ($1)',client);
    for (const u of [alice,bob]) {
      const id = randomUUID();
      sessionId.set(u+client,id);
      await sql('insert into auth.sessions values($1,$2,$3,clock_timestamp(),null)',id,u,client);
    }
  }
  await asWeb(alice);
  await denied('select * from research_mcp.assistant_connections');
  await denied("select research_mcp.assistant_connection(null,null,null,'status','{}')");
  await asBackend();
  await denied('select * from research_mcp.assistant_connections');
  const primaryMcp = createVercelMcpHandler({env:prodEnv,database:prodQueries,fetcher:(input,init)=>{assert.equal(input,prodEnv.SUPABASE_URL+'/auth/v1/user');return identity(issuer+'/user',init);}});
  async function tool(user:string,client:string,name:string,args:object={},life=240,sid=sessionId.get(user+client)) {
    await asBackend();
    const claims = {iss:prodEnv.SUPABASE_URL+'/auth/v1',aud:['authenticated',production+'/mcp'],client_id:client,sub:user,
      session_id:sid,scope:'email',role:'research_mcp_oauth',is_anonymous:false,exp:Math.floor(Date.now()/1000)+life};
    const bearer='Bearer e30.'+Buffer.from(JSON.stringify(claims)).toString('base64url')+'.fixture';
    sessions.set(bearer,user);
    const response=await primaryMcp(new Request(production+'/mcp',{method:'POST',headers:{Authorization:bearer,
      Origin:client===chatgpt?'https://chatgpt.com':'https://claude.ai'},body:JSON.stringify({jsonrpc:'2.0',id:1,
      method:name==='list'?'tools/list':'tools/call',params:{name,arguments:args}})}));
    const body=await response.json();
    return {status:response.status,...body.result?.structuredContent,tools:body.result?.tools};
  }
  // Reproduce the two distinct connections used by the web server.
  const webDb = {...prodQueries,
    resolveWorkspace:async (s:string,u:string)=>{await asBackend();return prodQueries.resolveWorkspace(s,u);},
    connection:async (...args:Parameters<typeof prodQueries.connection>)=>{await asBackend();return prodQueries.connection(...args);}};
  let browserUser=alice;
  const primaryWeb=createHandler({env:prodEnv,connectDatabase:()=>webDb,fetcher:async(input,options)=>{
    const url=new URL(String(input));
    assert.equal(url.origin,prodEnv.SUPABASE_URL);
    assert.equal(new Headers(options?.headers).get('Authorization'),'Bearer fixture');
    if (url.pathname==='/auth/v1/user')
      return Response.json({id:browserUser,email_confirmed_at:'2026-01-01',is_anonymous:false});
    if (url.pathname==='/auth/v1/user/oauth/grants') {
      assert.equal(options?.method,'DELETE');
      assert.equal(url.searchParams.get('client_id'),claude);
      await admin();
      await sql('update auth.oauth_consents set revoked_at=clock_timestamp() where user_id=$1 and client_id=$2',browserUser,claude);
      return new Response(null,{status:204});
    }
    await asWeb(browserUser);
    if (url.pathname.endsWith('/current_private_workspace')) return Response.json(await webAccess());
    if (url.pathname.endsWith('/write_workspace_object')) {
      const payload=JSON.parse(String(options!.body));
      const result=await sql("select public.write_workspace_object($1,'state.json',$2,$3,false) as val",
        payload.p_workspace,JSON.stringify(payload.p_data),payload.p_expected);
      return Response.json(result[0].val);
    }
    assert.equal(url.pathname,'/rest/v1/workspace_runtime_objects');
    return Response.json(await sql("select data,version from public.workspace_runtime_objects where key='state.json'"));
  }});
  const scope = (u:string)=>createHash('sha256').update((u===alice?a:b)+':'+u).digest('base64url');
  async function webCall(path:string,data?:object,user=alice,pageScope=scope(user),from=production) {
    browserUser=user;
    return primaryWeb(new Request(production+path,{method:data?'POST':'GET',headers:{
      Cookie:'rw-access=fixture',Origin:from,'X-Research-Scope':pageScope,'Content-Type':'application/json'},
      body:data ? JSON.stringify(data) : undefined}));
  }
  const panel='/api/assistant-connections';
  async function status(provider:string,action='status',data={},user=alice) {
    const resp=await webCall(panel,{action,provider,...data},user);
    assert.equal(resp.status,200);
    const json=await resp.json();
    assert(!JSON.stringify(json).includes('fixture'));
    return json.connections.find((x:{provider:string})=>x.provider===provider);
  }
  const first=await status('ChatGPT');
  assert.equal(first.state,'connect');
  assert.equal((await webCall(panel,{action:'status'},bob,scope(alice))).status,409);
  assert.equal((await webCall(panel,{action:'status'},alice,scope(alice),'https://other.invalid')).status,403);
  assert.equal((await webCall(panel,{action:'open',provider:'Claude',project:'missing'})).status,409);
  assert.equal((await status('ChatGPT','open',{project:'same'})).state,'connecting');
  assert.equal((await tool(alice,chatgpt,'list')).status,401);
  await admin();
  for (const client of [chatgpt,claude]) for (const u of [alice,bob])
    await sql("insert into auth.oauth_consents values($1,$2,'email offline_access',clock_timestamp()-interval '1 minute',null)",u,client);
  assert.equal((await status('Claude')).state,'reconnect');
  assert.equal((await tool(alice,claude,'list',{},240,sessionId.get(alice+chatgpt))).status,401);
  assert.equal((await tool(alice,chatgpt,'list')).tools.length,34);
  assert.equal((await status('ChatGPT')).state,'connected');
  assert.equal((await status('ChatGPT','prefer')).preferred,true);
  assert.equal((await status('Claude','prefer')).preferred,true);
  assert.equal((await status('ChatGPT')).preferred,false);
  assert.equal((await status('Claude','status',{},bob)).preferred,false);
  assert.equal((await tool(bob,chatgpt,'get_active_research_project')).selected,false);
  assert.equal((await tool(alice,chatgpt,'get_active_research_project')).project.name,'ALPHA');
  assert.equal((await tool(alice,claude,'get_active_research_project')).selected,false);
  const create={title:'Fixture study',idempotency_key:'prod-sync-fixture-01'};
  const stored=await tool(alice,chatgpt,'create_research_project',create);
  assert.equal(stored.saved,true,JSON.stringify(stored));
  assert.equal((await tool(alice,claude,'create_research_project',create)).replayed,true);
  assert.equal((await tool(alice,chatgpt,'create_research_project',{...create,idempotency_key:'prod-sync-fixture-02'})).saved,undefined);
  const id=stored.project.id;
  const read={research_project_id:id};
  const browserState=async()=> (await webCall('/api/state')).json();
  assert.equal((await browserState()).papers.filter((p:{id:string})=>p.id===id).length,1);
  assert.equal((await tool(bob,claude,'get_research_project',read)).project,undefined);
  await status('Claude','open',{project:id});
  const record=(await tool(alice,claude,'get_research_project',read)).project;
  const edit={...read,description:'Updated by Claude',expected_updated_at:record.updated_at,idempotency_key:'claude-change-01'};
  assert.equal((await tool(alice,claude,'update_research_project',edit)).error_code,'APPROVAL_REQUIRED');
  const review=(await status('Claude')).review;
  assert.equal(review.changes.arguments.description,edit.description);
  assert.equal((await webCall(panel,{action:'approve',provider:'Claude',id:review.id},bob)).status,409);
  if (process.env.PLAYWRIGHT_TEST_MODULE) {
    const suite = '../tests/browser/assistant-postgres.mts';
    await (await import(suite)).exercise({production,webCall,tool,alice,bob,chatgpt,claude,id,edit,read});
  } else {
    await status('Claude','approve',{id:review.id});
    assert.equal((await tool(alice,claude,'update_research_project',edit)).saved,true);
  }
  assert.equal((await tool(alice,claude,'update_research_project',edit)).replayed,true);
  assert.equal((await tool(alice,chatgpt,'get_research_project',read)).project.description,edit.description);
  const saved=(await browserState()).papers.find((p:{id:string})=>p.id===id);
  assert.equal(saved.abstract,edit.description);
  assert.equal((await tool(alice,claude,'list_research_activity',read)).results[0].origin,'Claude');
  assert.equal((await tool(alice,chatgpt,'search_research_workspace',{research_project_id:'same',query:'ALPHA'})).total,1);
  const note=await tool(alice,chatgpt,'create_research_note',{...read,title:'Source notes',content:'Isolated marker phrasing',idempotency_key:'note-indexed-1'});
  assert.equal(note.saved,true);
  const found=await tool(alice,claude,'search_research_workspace',{...read,query:'marker phrasing'});
  assert.equal(found.total,1);
  assert(!JSON.stringify(found.results).includes('marker phrasing'));
  const latest=(await tool(alice,claude,'get_research_project',read)).project;
  const pendingEdit={...edit,description:'Must not overwrite a newer version',expected_updated_at:latest.updated_at,
    idempotency_key:'parallel-change-1'};
  assert.equal((await tool(alice,claude,'update_research_project',pendingEdit)).error_code,'APPROVAL_REQUIRED');
  const pendingReview=(await status('Claude')).review;
  await status('Claude','approve',{id:pendingReview.id});
  const latestWeb=(await browserState()).papers.find((p:{id:string})=>p.id===id);
  const webSave=await webCall('/api/save-record',{kind:'papers',baseline:latestWeb,data:{...latestWeb,abstract:'Updated on the website'}});
  assert.equal(webSave.status,200);
  assert.equal((await tool(alice,claude,'update_research_project',pendingEdit)).saved,undefined);
  for (const c of [chatgpt,claude])
    assert.equal((await tool(alice,c,'get_research_project',read)).project.description,'Updated on the website');
  const stale=await tool(alice,claude,'update_research_project',{...edit,idempotency_key:'stale-change-1'});
  assert(!stale.saved);
  assert.equal((await tool(alice,claude,'list',{},-1)).status,401);
  await admin();
  await sql('update auth.sessions set not_after=clock_timestamp() where id=$1',sessionId.get(alice+claude)!);
  assert.equal((await tool(alice,claude,'list')).status,401);
  assert.equal((await status('Claude')).state,'reconnect');
  await admin();
  await sql('update auth.sessions set not_after=null where id=$1',sessionId.get(alice+claude)!);
  await admin();
  await sql("update research_mcp.assistant_connections set valid_until=clock_timestamp()-interval '2 seconds' where user_id=$1 and client_id=$2",alice,claude);
  assert.equal((await status('Claude')).state,'reconnect');
  assert.equal((await tool(alice,claude,'list')).status,200);
  assert.equal((await status('Claude')).state,'connected');
  assert.equal((await webCall(panel,{action:'disconnect',provider:'Claude'})).status,400);
  assert.equal((await status('Claude','disconnect',{confirm:true})).state,'connect');
  assert.equal((await tool(alice,claude,'list')).status,401);
  assert.equal((await tool(bob,claude,'list')).status,200);
  await admin();
  await sql('update research_mcp.assistant_connections set request_count=90,window_start=clock_timestamp() where user_id=$1 and client_id=$2',alice,chatgpt);
  assert.equal((await tool(alice,chatgpt,'list')).status,429);
  assert.equal((await tool(bob,chatgpt,'list')).status,200);
  console.log('PASS production handlers, consent and session gates, preference and active project isolation, web ↔ MCP, approval, retry, expiry, revocation, rate limit.');
  await sql('rollback');
}

async function run() {
  const folder = mkdtempSync(join(tmpdir(),'research-fixture-'));
  const data = join(folder,'db');
  let started = false;
  try {
    execFileSync('initdb',['-D',data,'--locale=C','-E','UTF8','-U','postgres','--auth-local=trust','--auth-host=reject']);
    execFileSync('pg_ctl',['-D',data,'-l',join(folder,'db.log'),'-o',"-c listen_addresses='' -k '" + folder + "' -p 5432",'-w','start']);
    started = true;
    const db = new Client({host:folder,port:5432,user:'postgres',database:'postgres',ssl:false});
    await db.connect();
    try { await check(db); }
    finally { await db.end(); }
  } finally {
    if (started) execFileSync('pg_ctl',['-D',data,'-m','fast','-w','stop']);
    rmSync(folder,{recursive:true,force:true});
  }
  console.log('PASS isolated PostgreSQL, web, ChatGPT and Claude private workspace checks with synthetic identities.');
}
run().catch(error => { console.error(error); process.exitCode = 1; });
