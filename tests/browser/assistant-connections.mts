// Local rendering of the production entry. All browser traffic is intercepted.
import assert from 'node:assert/strict';
import test from 'node:test';
import { randomUUID, createHash } from 'node:crypto';
import { createRequire } from 'node:module';
const { chromium }:typeof import('playwright')=createRequire(import.meta.url)(process.env.PLAYWRIGHT_TEST_MODULE || 'playwright');
const user=randomUUID(),workspace=randomUUID(),version=randomUUID();
const digest=(s:string)=>createHash('sha256').update(s).digest('hex');
const origin='https://merhav-mahkar-wine.vercel.app';
const env={
  RW_PRIMARY_ASSISTANTS:'v1',RW_PRIMARY_PROJECT_ID:'prj_fixture',VERCEL_PROJECT_ID:'prj_fixture',VERCEL_ENV:'production',
  RW_PRIMARY_PROVIDER:'https://synthetic.supabase.co',RW_PRIMARY_WORKSPACE_SHA256:digest(workspace),
  RW_PRIMARY_BINDING_SHA256:digest('workspace-owner-v1|'+workspace+'|'+user),APP_URL:origin,
  RESEARCH_WORKSPACE_ID:workspace,SUPABASE_URL:'https://synthetic.supabase.co',SUPABASE_PUBLISHABLE_KEY:'fixture',
  MCP_OAUTH_CLIENT_ID:randomUUID(),MCP_CLAUDE_OAUTH_CLIENT_ID:randomUUID(),
  MCP_OAUTH_REDIRECT_URI:'https://chatgpt.com/connector/oauth/fixture',MCP_DATABASE_URL:'fixture',
};
Object.assign(process.env,env);
const {createHandler}=await import('../../api/workspace.mjs');
const data={rev:2,papers:[{id:'study-private',title:'Private study',language:'עברית',status:'תכנון'}],
  tasks:[],chapters:[],activity:[],sources:[],notes:[],files:[],tools:[],opportunities:[],submissions:[],
  requirements:[],analyses:[],legacySnapshots:[],drafts:[]};
for (const [width,language] of [[390,'he'],[1440,'he'],[360,'ar'],[1280,'en']] as const)
test('assistant panel '+language+' at '+width+'px, isolated provider navigation and grant states',async t=>{
  const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']});
  t.after(()=>browser.close());
  const ctx=await browser.newContext({viewport:{width,height:850},serviceWorkers:'block',reducedMotion:'reduce'});
  const page=await ctx.newPage();
  page.setDefaultTimeout(4500);
  const errors:string[]=[],outbound:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  const membership={user_id:user,workspace_id:workspace,site_id:workspace,role:'editor',mcp_enabled:true};
  const states = new Map([[env.MCP_OAUTH_CLIENT_ID,'connect'],[env.MCP_CLAUDE_OAUTH_CLIENT_ID,'connect']]);
  let preferred='',revoked=0,fail=false;
  const handler=createHandler({env,connectDatabase:()=>({
    resolveWorkspace:async()=>[membership],readState:async()=>assert.fail(),writeState:async()=>assert.fail(),
    connection:async(w,u,c,op,arg)=>{
      assert.equal(w,workspace);assert.equal(u,user);
      if(fail)throw Error('outage');
      if(op==='open'){
        assert.deepEqual(arg,{project:'study-private'});
        if(states.get(c)==='connect') states.set(c,'connecting');
      }
      if(op==='prefer')preferred=c;
      if(op==='disconnect')states.set(c,'connect');
      const state=states.get(c) as 'connected'|'connect'|'connecting'|'reconnect';
      return {ok:true,state,preferred:preferred===c,granted:state==='connected'||state==='reconnect',
        verifiedAt:state==='connected'?new Date(123456789).toISOString():null,expiresAt:new Date(2147483647000).toISOString()};
    }
  }),fetcher:async(input,opts)=>{
    const url=new URL(String(input));
    assert.equal(url.origin,env.SUPABASE_URL);
    if(url.pathname==='/auth/v1/user')return Response.json({id:user,email:'user@example.invalid',email_confirmed_at:'2026-01-01'});
    if(url.pathname==='/auth/v1/user/oauth/grants'){
      assert.equal(opts?.method,'DELETE');revoked++;return new Response(null,{status:204});
    }
    if(url.pathname.endsWith('/workspace_members'))return Response.json([membership]);
    assert.equal(url.pathname,'/rest/v1/workspace_runtime_objects');
    return Response.json([{version,data}]);
  }});
  await ctx.route('**/*',async route=>{
    const req=route.request(),url=new URL(req.url());
    if(url.origin!==origin){
      outbound.push(url.href);
      if(req.headers().referer || req.headers().authorization || req.postData()) errors.push('private handoff');
      return route.fulfill({contentType:'text/html',body:'<p>Isolated provider</p>'});
    }
    if(!['/','/api/state','/api/assistant-connections','/api/state-version'].includes(url.pathname)){
      if(req.method()!=='GET') errors.push(url.pathname);
      return route.fulfill({json:{messages:[],records:[],items:[],plans:[],interviews:[]}});
    }
    const res=await handler(new Request(req.url(),{method:req.method(),headers:{...req.headers(),cookie:'rw-access=fixture'},body:req.postData()}));
    return route.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:await res.text()});
  });
  await page.goto(origin+'/');
  await page.waitForFunction("typeof S !== 'undefined' && S?.papers?.length");
  await page.evaluate("go('chat')");
  await page.locator('#chat-study').selectOption('study-private');
  await page.waitForFunction('!chatLoading');
  await page.evaluate(lang=>{
    document.documentElement.lang=lang;
    document.documentElement.dir=lang==='en'?'ltr':'rtl';
  },language);
  await page.locator('.chat-study-assistant').click();
  const panel=page.locator('.assistant-connections');
  const check=async()=>{await panel.locator('[data-check]').click();await page.locator('.assistant-connections[aria-busy=true]').waitFor({state:'detached'});};
  for (const [provider,id,setup,chat] of [
    ['ChatGPT',env.MCP_OAUTH_CLIENT_ID,'https://chatgpt.com/plugins','https://chatgpt.com/'],
    ['Claude',env.MCP_CLAUDE_OAUTH_CLIENT_ID,'https://claude.ai/customize/connectors','https://claude.ai/new'],
  ]) {
    const card=panel.locator('[data-provider="'+provider+'"]');
    const state=async(s:string)=>panel.locator('[data-provider="'+provider+'"][data-state="'+s+'"]').waitFor();
    await state('connect');
    assert.equal(await card.locator('.assistant-state').innerText(),{he:'חיבור',ar:'اتصال',en:'Connect'}[language]);
    assert(await card.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    const click=async(dest:string)=>{
      const newTab=ctx.waitForEvent('page',{timeout:5000});
      await card.locator('[data-operation=open]').click();
      const child=await newTab;await child.waitForURL(dest,{timeout:5000});
      assert.equal(await child.evaluate('!!window.opener'),false);
      await child.close();
    };
    await click(setup);await state('connecting');
    states.set(id,'connected');await check();await state('connected');
    // Hold a background read open while the researcher clicks the provider.
    const path='**/api/assistant-connections';
    let release!:()=>void, started!:()=>void;
    const pending=new Promise<void>(resolve=>{release=resolve;});
    const intercepted=new Promise<void>(resolve=>{started=resolve;});
    await page.route(path,async route=>{
      if(route.request().postDataJSON().action!=='status')return route.fallback();
      started();
      await pending;
      return route.fulfill({status:503,body:''});
    });
    await panel.locator('[data-check]').click();
    try {
      await Promise.race([intercepted,page.waitForTimeout(3000).then(()=>{throw Error('missing status request');})]);
      await click(chat);
    } finally {
      release();
      await page.unrouteAll({behavior:'wait'});
    }
    await state('connected');
    await card.locator('[data-operation=prefer]').click();
    await card.locator('[aria-pressed=true]').waitFor();
    assert.equal(preferred,id);
    states.set(id,'reconnect');await check();await state('reconnect');
    page.once('dialog',d=>d.accept());
    await card.locator('[data-operation=disconnect]').click();await state('connect');
  }
  assert.equal(revoked,2);
  assert.equal(outbound.length,4);
  fail=true;await check();
  await panel.locator('[data-state=failed]').first().waitFor();
  assert.equal(await panel.locator('[data-operation=open]:disabled').count(),2);
  assert(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  assert.deepEqual(errors,[]);
});
