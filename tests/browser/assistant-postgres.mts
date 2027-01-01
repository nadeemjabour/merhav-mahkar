// Loaded only by the disposable PostgreSQL runner. No external requests.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_TEST_MODULE!);

export async function exercise({production,webCall,tool,alice,bob,chatgpt,claude,id,edit,read}:any) {
  const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']});
  try {
    for (const user of [alice,bob]) {
      const project=user===alice?id:'same';
      const ctx=await browser.newContext({serviceWorkers:'block'});
      const page=await ctx.newPage();
      page.setDefaultTimeout(6500);
      const opened:string[]=[],errors:string[]=[];
      page.on('pageerror',(e:Error)=>errors.push(e.message));
      await ctx.route('**/*',async (route:any)=>{
        const req=route.request(),url=new URL(req.url());
        if(url.origin!==production){
          if(req.headers().referer || req.headers().authorization || req.postData()) errors.push('data leak');
          opened.push(url.href);
          return route.fulfill({contentType:'text/html',body:'<p>External navigation intercepted</p>'});
        }
        if(!['/','/api/state','/api/assistant-connections','/api/state-version'].includes(url.pathname)){
          if(req.method()!=='GET')errors.push(url.pathname);
          return route.fulfill({json:{messages:[],records:[],items:[],plans:[],interviews:[]}});
        }
        const body=req.postData()?req.postDataJSON():undefined;
        if(body?.action==='open') assert.equal(body.project,project);
        const res=await webCall(url.pathname,body,user,req.headers()['x-research-scope']);
        return route.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:await res.text()});
      });
      for(const c of [chatgpt,claude])assert.equal((await tool(user,c,'list')).status,200);
      await page.goto(production+'/');
      await page.waitForFunction("typeof S !== 'undefined' && S?.papers?.length");
      await page.evaluate("go('chat')");
      if(user===bob)assert.equal(await page.locator('#chat-study option').evaluateAll((opts:HTMLOptionElement[],value:string)=>opts.some(o=>o.value===value),id),false);
      await page.locator('#chat-study').selectOption(project);
      await page.waitForFunction('!chatLoading');
      await page.locator('.chat-study-assistant').click();
      for(const [name,client,dest] of [['ChatGPT',chatgpt,'https://chatgpt.com/'],['Claude',claude,'https://claude.ai/new']]){
        const card=page.locator('[data-provider="'+name+'"][data-state=connected]');
        const next=ctx.waitForEvent('page',{timeout:7000});
        await card.locator('[data-operation=open]').click();
        const child=await next;
        await child.waitForURL(dest);
        assert.equal(await child.evaluate('!!window.opener'),false);
        await child.close();
        const active=await tool(user,client,'get_active_research_project');
        assert.equal(active.project.id,project);
      }
      if(user===alice){
        const review=page.locator('[data-provider=Claude] .assistant-review');
        await review.locator('summary').click();
        assert((await review.innerText()).includes(edit.description));
        await review.locator('[data-operation=approve]').click();
        await review.waitFor({state:'detached'});
        assert.equal((await tool(alice,claude,'update_research_project',edit)).saved,true);
        assert.equal((await tool(alice,chatgpt,'get_research_project',read)).project.description,edit.description);
        await page.reload();
        await page.waitForFunction("typeof S !== 'undefined' && S?.papers?.length");
        assert.equal(await page.evaluate('S.papers.find(p=>p.id==='+JSON.stringify(id)+').abstract'),edit.description);
      }else{
        for(const c of [chatgpt,claude])assert.equal((await tool(bob,c,'get_research_project',read)).project,undefined);
      }
      assert.deepEqual(opened,['https://chatgpt.com/','https://claude.ai/new']);
      assert.deepEqual(errors,[]);
      await ctx.close();
    }
    console.log('PASS Chrome → web → PostgreSQL → MCP, two isolated users, both launches, approval and synchronized reload. Provider identity simulated.');
  } finally {await browser.close();}
}
