import assert from 'node:assert/strict';
import test from 'node:test';
import {createHandler} from './api/workspace.mjs';

const origin = 'https://workspace.example';
const callback = 'https://chatgpt.com/connector/oauth/test-callback';
const id = 'a0123456789abcdef';
const actor = {id:'approved-person',email:'researcher@example.com'};
const clientId = 'f89c2a1b-43cc-4dcf-a70b-cf96efba6090';
const consent = '/oauth/consent?authorization_id=' + id;
const details = {
  authorization_id:id, client:{id:clientId}, user:{id:actor.id},
  redirect_uri:callback, scope:'email'
};
const env = {
  APP_URL:origin, SUPABASE_URL:'https://test.supabase.co', SUPABASE_PUBLISHABLE_KEY:'public-test',
  RESEARCH_WORKSPACE_ID:'10000000-0000-4000-8000-000000000000', MCP_OAUTH_CLIENT_ID:clientId,
  MCP_OAUTH_REDIRECT_URI:callback, MCP_DATABASE_URL:'postgresql://research_mcp_vercel:fixture@database.example/postgres'
};
const request = (pathname,options) => new Request(origin + pathname, options);
const browser = {cookie:'rw-access=browser-token'};

function fixture({role='viewer', setup={}, providerDetails, providerCallback}={}) {
  const calls = [];
  const handle = createHandler({
    env:{...env,...setup},
    loadWorker:()=>{throw Error('Consent must not load research data');},
    fetcher:async (url, options={})=>{
      calls.push({url, method:options.method || 'GET', body:options.body});
      const endpoint = new URL(url);
      if (endpoint.pathname === '/auth/v1/user') {
        assert.equal(options.headers.Authorization, 'Bearer browser-token');
        return Response.json(actor);
      }
      if (endpoint.pathname === '/auth/v1/token') {
        return Response.json({access_token:'browser-token',refresh_token:'refresh',expires_in:3600});
      }
      if (endpoint.pathname === '/rest/v1/workspace_members') {
        assert.equal(endpoint.searchParams.get('workspace_id'),'eq.' + env.RESEARCH_WORKSPACE_ID);
        assert.equal(endpoint.searchParams.get('user_id'),'eq.'+actor.id);
        assert.equal(options.headers.get('authorization'),'Bearer browser-token');
        return Response.json(role ? [{role}] : []);
      }
      if (endpoint.pathname === '/rest/v1/rpc/claim_workspace_access') return new Response(null,{status:204});
      if (endpoint.pathname === '/auth/v1/oauth/authorizations/' + id) {
        assert.equal(options.method,'GET');
        assert.equal(options.headers.Authorization,'Bearer browser-token');
        return Response.json(typeof providerDetails === 'function' ? providerDetails() : providerDetails ?? details);
      }
      if (endpoint.pathname === '/auth/v1/oauth/authorizations/' + id + '/consent') {
        assert.equal(options.method,'POST');
        assert.equal(options.headers.Authorization,'Bearer browser-token');
        const {action} = JSON.parse(options.body);
        const suffix = action === 'approve' ? '?code=issued-code&state=initial-state' : '?error=access_denied&state=initial-state';
        return Response.json({redirect_url:providerCallback ?? callback + suffix});
      }
      throw Error('Unexpected request: ' + url);
    }
  });
  return {handle,calls};
}

async function openConsent(handle) {
  const page = await handle(request(consent,{headers:browser}));
  assert.equal(page.status,200);
  assert.match(page.headers.get('Content-Security-Policy'),/form-action 'self' https:\/\/chatgpt\.com;/);
  const markup = await page.text();
  assert.match(markup,/אישור החיבור/);
  const nonce = markup.match(/name="nonce" value="([a-f0-9]{64})"/)?.[1];
  assert.ok(nonce);
  const cookie = page.headers.getSetCookie()[0];
  assert.match(cookie,/HttpOnly; SameSite=Lax; Secure/);
  assert.match(cookie,/Path=\/oauth\/consent/);
  return {cookie:cookie.split(';')[0],nonce};
}

const submit = ({cookie,nonce}, action='approve', from=origin) => request(consent,{
  method:'POST', headers:{origin:from,cookie:browser.cookie+'; '+cookie},
  body:new URLSearchParams({action,nonce})
});
const consentWrites = calls => calls.filter(c=>c.url.endsWith('/consent') && c.method==='POST');

test('anonymous OAuth request returns to consent after normal login',async()=>{
  const {handle,calls} = fixture();
  const first = await handle(request(consent));
  assert.equal(first.status,303);
  assert.equal(first.headers.get('location'),'/auth/login');
  assert.equal(calls.length,0);
  const cookie = first.headers.getSetCookie()[0];
  assert.match(cookie,/HttpOnly; SameSite=Lax; Secure; Max-Age=600/);
  const login = await handle(request('/auth/login',{
    method:'POST',headers:{origin,cookie:cookie.split(';')[0]},
    body:JSON.stringify({email:actor.email,password:'test-password'})
  }));
  assert.deepEqual(await login.json(),{redirect:consent});
  assert.ok(login.headers.getSetCookie().some(value=>value.startsWith('rw-mcp-login=;') && value.includes('Max-Age=0')));
});

test('viewer sees consent and can explicitly approve it; no research mutation is made',async()=>{
  const {handle,calls} = fixture();
  const form = await openConsent(handle);
  assert.equal(consentWrites(calls).length,0);
  const approved = await handle(submit(form));
  assert.equal(approved.status,303);
  assert.equal(approved.headers.get('location'),callback+'?code=issued-code&state=initial-state');
  assert.deepEqual(consentWrites(calls).map(c=>JSON.parse(c.body)),[{action:'approve'}]);
  assert.ok(approved.headers.getSetCookie()[0].includes('Max-Age=0'));
});

test('editor can deny without receiving an authorization code',async()=>{
  const {handle,calls} = fixture({role:'editor'});
  const denied = await handle(submit(await openConsent(handle),'deny'));
  assert.equal(denied.status,303);
  assert.equal(denied.headers.get('location'),callback+'?error=access_denied&state=initial-state');
  assert.deepEqual(consentWrites(calls).map(c=>JSON.parse(c.body)),[{action:'deny'}]);
});

test('unapproved account cannot load details or approve a connection',async()=>{
  const {handle,calls} = fixture({role:null});
  assert.equal((await handle(request(consent,{headers:browser}))).status,403);
  assert.equal((await handle(submit({cookie:'other=1',nonce:'a'.repeat(64)}))).status,403);
  assert.ok(!calls.some(c=>c.url.includes('/oauth/authorizations/')));
});

test('foreign origin and a mismatched form nonce cannot approve a connection',async()=>{
  const {handle,calls} = fixture();
  const form = await openConsent(handle);
  assert.equal((await handle(submit(form,'approve','https://other.example'))).status,403);
  assert.equal((await handle(submit({...form,nonce:'0'.repeat(64)}))).status,403);
  assert.equal(consentWrites(calls).length,0);
});

test('invalid issuer details or changed client are rejected before the consent write',async()=>{
  for (const invalid of [
    {...details,client:{id:'another-client'}},
    {...details,redirect_uri:'https://other.example/redirect'},
    {...details,user:{id:'another-user'}},
    {...details,scope:'profile email'}
  ]) {
    let returned = details;
    const {handle,calls} = fixture({providerDetails:()=>returned});
    const form = await openConsent(handle);
    returned = invalid;
    assert.equal((await handle(submit(form))).status,403);
    assert.equal(consentWrites(calls).length,0);
  }
});

test('a prior provider approval is only redirected to the exact callback',async()=>{
  const allowed = fixture({providerDetails:{redirect_url:callback+'?code=issued-code&state=preserved'}});
  assert.equal((await allowed.handle(request(consent,{headers:browser}))).status,303);
  const foreign = fixture({providerDetails:{redirect_url:callback+'/other?code=issued-code'}});
  const result = await foreign.handle(request(consent,{headers:browser}));
  assert.equal(result.status,403);
  assert.equal(result.headers.get('location'),null);
});
