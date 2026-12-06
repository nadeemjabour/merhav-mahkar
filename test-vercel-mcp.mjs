import assert from 'node:assert/strict';
import test from 'node:test';
import {randomUUID} from 'node:crypto';
import {createVercelMcpHandler} from './api/mcp.mjs';
import {createMcpMetadataHandler} from './api/mcp-resource.mjs';

const origin = 'https://research.example';
const resource = origin + '/mcp';
const supabase = 'https://auth.example';
const issuer = supabase + '/auth/v1';
const subject = randomUUID();
const workspace = randomUUID();
const clientId = randomUUID();
const env = {
  APP_URL:origin,SUPABASE_URL:supabase,SUPABASE_PUBLISHABLE_KEY:'test-only',
  RESEARCH_WORKSPACE_ID:workspace,MCP_OAUTH_CLIENT_ID:clientId,
  MCP_OAUTH_REDIRECT_URI:'https://chatgpt.com/connector/oauth/test-app',
  MCP_DATABASE_URL:'postgresql://research_mcp_vercel:test@db.example/postgres'
};

function fixtureToken(changes = {}) {
  const encode = data => Buffer.from(JSON.stringify(data)).toString('base64url');
  return encode({alg:'test'}) + '.' + encode({
    iss:issuer,aud:['authenticated',resource],client_id:clientId,scope:'email',
    role:'research_mcp_oauth',is_anonymous:false,sub:subject,exp:Math.floor(Date.now()/1000)+600,
    ...changes
  }) + '.testOnly';
}

function request(method, params = {}, options = {}) {
  const {token = fixtureToken(), headers, url = resource} = options;
  return new Request(url,{
    method:'POST',headers:{...(token ? {Authorization:'Bearer '+token} : {}),...headers},
    body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})
  });
}

function fixture(initialRole = 'viewer') {
  let role = initialRole;
  let etag = randomUUID();
  let state = {
    rev:2,papers:[{id:'paper-1',title:'Existing research',updated:'2026-11-01T00:00:00Z'}],
    tasks:[{id:'task-1',paperId:'paper-1',title:'Read articles',status:'לביצוע',due:''}],
    chapters:[],activity:[],notes:[{id:'n1',text:'Preserved note'}]
  };
  const calls = {verification:0,membership:0,read:0,write:0};
  const checkIdentity = (targetWorkspace, user) => {
    assert.equal(targetWorkspace,workspace);
    assert.equal(user,subject);
  };
  const database = {
    async membership(...ids) { checkIdentity(...ids); calls.membership++; return role; },
    async readState(...ids) {
      checkIdentity(...ids); calls.read++;
      return role ? {etag,state:structuredClone(state)} : null;
    },
    async writeState(targetWorkspace,user,expected,next) {
      checkIdentity(targetWorkspace,user);
      assert.equal(role,'editor');
      assert.equal(expected,etag);
      state = structuredClone(next);
      etag = randomUUID();
      calls.write++;
      return {etag};
    }
  };
  const verifiedToken = fixtureToken();
  const fetcher = async (url,options) => {
    calls.verification++;
    assert.equal(url,issuer + '/user');
    assert.equal(options.headers.apikey,'test-only');
    if (options.headers.Authorization !== 'Bearer '+verifiedToken) return Response.json({}, {status:401});
    return Response.json({id:subject,email_confirmed_at:'2026-11-01T00:00:00Z'});
  };
  const handler = createVercelMcpHandler({env,fetcher,database});
  const execute = async (name,args) => {
    const result = await handler(request('tools/call',{name,arguments:args},{token:verifiedToken}));
    assert.equal(result.status,200);
    return (await result.json()).result;
  };
  return {handler,verifiedToken,execute,calls,getState:()=>structuredClone(state),setRole:value=>{role=value;}};
}

test('advertises its canonical resource and stays closed without production configuration',async () => {
  const metadataUrl = origin + '/.well-known/oauth-protected-resource/mcp';
  const metadata = await createMcpMetadataHandler(env)(new Request(metadataUrl));
  assert.deepEqual(await metadata.json(),{
    resource,authorization_servers:[issuer],scopes_supported:['email'],bearer_methods_supported:['header']
  });
  const disabled = createVercelMcpHandler({env:{...env,MCP_DATABASE_URL:''}});
  assert.equal((await disabled(request('initialize'))).status,503);
  const {handler,calls} = fixture();
  const unauthorized = await handler(request('initialize',{},{
    token:'',headers:{cookie:'rw-access=test','oai-authenticated-user-id':subject}
  }));
  assert.equal(unauthorized.status,401);
  assert.match(unauthorized.headers.get('www-authenticate'),/oauth-protected-resource\/mcp/);
  assert.equal(calls.verification,0);
});

test('requires a verified OAuth token for this client and gives access only to approved members',async () => {
  const {handler,verifiedToken,setRole,calls} = fixture(null);
  for (const changes of [
    {client_id:randomUUID()},{aud:['authenticated']},{iss:origin},{role:'authenticated'},
    {scope:'openid email'},{exp:1},{is_anonymous:true}
  ]) {
    assert.equal((await handler(request('tools/list',{}, {token:fixtureToken(changes)}))).status,401);
  }
  assert.equal(calls.verification,0);
  assert.equal((await handler(request('tools/list',{}, {token:verifiedToken+'altered'}))).status,401);
  assert.equal(calls.membership,0);
  assert.equal((await handler(request('tools/list',{}, {token:verifiedToken}))).status,403);
  setRole('editor');
  assert.equal((await handler(request('tools/list',{}, {
    token:verifiedToken,headers:{Origin:'https://other.example'}
  }))).status,403);
  assert.equal((await handler(request('tools/list',{}, {token:verifiedToken}))).status,200);
  setRole(null);
  assert.equal((await handler(request('tools/list',{}, {token:verifiedToken}))).status,403);
  assert.equal(calls.read,0);
  assert.equal(calls.write,0);
});

test('viewer can read and cannot invoke any write tools',async () => {
  const {handler,verifiedToken,execute,calls,getState} = fixture();
  const original = getState();
  const list = await handler(request('tools/list',{}, {token:verifiedToken}));
  const {tools} = (await list.json()).result;
  assert(tools.some(tool => tool.name === 'get_research_project'));
  assert(tools.every(tool => tool.annotations.readOnlyHint));
  const read = await execute('get_research_project',{research_project_id:'paper-1'});
  assert.equal(read.structuredContent.project.title,'Existing research');
  for (const tool of ['create_research_project','update_research_project','create_research_task','update_research_task']) {
    const denied = await execute(tool,{});
    assert.equal(denied.structuredContent.error_code,'READ_ONLY');
  }
  assert.equal(calls.read,1);
  assert.equal(calls.write,0);
  assert.deepEqual(getState(),original);
});

test('editor can create and update research and tasks, and a fresh read returns the changes',async () => {
  const {execute,calls,getState} = fixture('editor');
  const createArgs = {title:'Fixture research',idempotency_key:'fixture-create-01'};
  const created = (await execute('create_research_project',createArgs)).structuredContent;
  assert.equal(created.saved,true);
  assert.equal((await execute('create_research_project',createArgs)).structuredContent.replayed,true);
  const projectId = created.project.id;
  const update = await execute('update_research_project',{
    research_project_id:projectId,description:'Saved via ChatGPT test',idempotency_key:'fixture-edit-01'
  });
  assert.equal(update.structuredContent.saved,true);
  const read = await execute('get_research_project',{research_project_id:projectId});
  assert.equal(read.structuredContent.project.description,'Saved via ChatGPT test');
  const editTask = await execute('update_research_task',{
    task_id:'task-1',status:'completed',due_date:'2026-12-21',priority:'high',
    idempotency_key:'fixture-edit-task-01'
  });
  assert.equal(editTask.structuredContent.saved,true);
  const taskProject = await execute('get_research_project',{research_project_id:'paper-1'});
  assert.equal(taskProject.structuredContent.project.title,'Existing research');
  assert.equal(getState().tasks[0].status,'הושלם');
  assert.equal(getState().tasks[0].due,'2026-12-21');
  assert.equal(getState().tasks[0].priority,'גבוהה');
  assert.equal(calls.write,3);
  assert.deepEqual(getState().notes,[{id:'n1',text:'Preserved note'}]);
});
