'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const {dispatchMcp}=require('./mcp-tasks.cjs');
const {saveRecord}=require('./app/record-saving.cjs');

const initial=()=>({
  rev:1,papers:[{id:'one',title:'Study one'},{id:'two',title:'Study two'}],
  chapters:[
    {id:'chapter',paperId:'one',title:'Intro',content:'initial',order:1},
    {id:'other',paperId:'two',title:'Other chapter',content:'untouched',order:1}
  ],
  files:[],activity:[],drafts:[],sources:[],analyses:[],tasks:[],notes:[],tools:[],requirements:[],
  opportunities:[],submissions:[]
});
const editor={id:'editor',email:'',canWrite:true};
const reader={id:'reader',email:'',canWrite:false};
const rpc=(method,params,headers={})=>new Request('https://example.test/mcp',{method:'POST',headers,
  body:JSON.stringify({id:1,jsonrpc:'2.0',method,params})});

function transport() {
  let saved=initial(),writes=0,reads=0,beforeWrite;
  const server={
    readState:async()=>{reads++;return {s:structuredClone(saved),etag:saved.rev};},
    writeState:async(state,expected)=>{
      if(beforeWrite){const update=beforeWrite;beforeWrite=null;update(saved);saved.rev++;}
      if(expected!==saved.rev) throw Object.assign(Error('concurrent revision'),{code:'STATE_CONFLICT'});
      saved=structuredClone(state);saved.rev++;writes++;return structuredClone(saved);
    },saveRecord,oauthScope:'email',workspaceOrigin:'https://example.test'
  };
  const invoke=(method,params,principal)=>dispatchMcp(rpc(method,params),principal,server);
  const call=async(name,args,principal=editor)=>{
    const r=await invoke('tools/call',{name,arguments:args},principal);
    assert.equal(r.status,200);
    const result=(await r.json()).result;
    return result.structuredContent;
  };
  return {invoke,call,state:()=>saved,writes:()=>writes,reads:()=>reads,onWrite:callback=>{beforeWrite=callback;}};
}
const chapter={research_project_id:'one',chapter_id:'chapter',expected_updated_at:null,content:'Updated chapter\nwith two lines.',idempotency_key:'chapter-request-01'};
const source={research_project_id:'one',title:'Read this study',idempotency_key:'source-request-01'};
const analysis={research_project_id:'one',title:'Plan',question:'Are scores related?',outcome:'score',predictor:'rating',outcome_scale:'ratio',predictor_scale:'ordinal',method:'spearman',idempotency_key:'analysis-request-01'};

test('chapter updates persist in the selected editor and reject stale, foreign, moved or unpublished drafts',async()=>{
  const db=transport(),otherBefore=structuredClone(db.state().chapters[1]);
  const read=async()=> (await db.call('get_research_context',{research_project_id:'one',section:'chapters',chapter_id:'chapter'},reader)).chapters[0];
  assert.equal((await read()).updated_at,null);
  const noExpected={...chapter};delete noExpected.expected_updated_at;
  assert.equal((await db.call('update_research_draft',noExpected)).error_code,'VALIDATION_ERROR');
  assert.equal((await db.call('update_research_draft',{...chapter,chapter_id:'other'})).error_code,'CHAPTER_NOT_FOUND');
  const result=await db.call('update_research_draft',chapter);
  assert.equal(result.saved,true,JSON.stringify(result));
  assert.equal(result.updated,true);
  assert.equal(result.workspace_links.chapter,'https://example.test/#paper/one/chapters/chapter');
  assert.equal((await read()).content,chapter.content);
  const replay=await db.call('update_research_draft',chapter);
  assert.equal(replay.replayed,true);assert.equal(db.writes(),1);
  assert.equal((await db.call('update_research_draft',{...chapter,content:'different'})).error_code,'IDEMPOTENCY_CONFLICT');
  assert.equal((await db.call('update_research_draft',{...chapter,content:'stale',idempotency_key:'stale-chapter-01'})).error_code,'RECORD_CHANGED');
  const fresh={...chapter,expected_updated_at:(await read()).updated_at,idempotency_key:'fresh-chapter-01',content:'next'};
  db.state().drafts.push({key:'chapter-writing:one:chapter:someone',date:'2026-12-15',data:{content:'unsaved collaborator edit'}});
  assert.equal((await db.call('update_research_draft',fresh)).error_code,'PENDING_CHAPTER_DRAFT');
  assert.equal(db.state().drafts.length,1);
  assert.deepEqual(db.state().chapters[1],otherBefore);
  db.state().chapters[0].paperId='two';
  assert.equal((await db.call('update_research_draft',chapter)).error_code,'IDEMPOTENCY_RESULT_MISSING');
});
test('concurrent external chapter changes survive a storage retry even for unstamped legacy content',async()=>{
  const db=transport();
  db.onWrite(state=>{state.chapters[0].content='External edit';});
  assert.equal((await db.call('update_research_draft',chapter)).error_code,'RECORD_CHANGED');
  assert.equal(db.state().chapters[0].content,'External edit');assert.equal(db.writes(),0);
  db.onWrite(state=>{state.chapters[0].paperId='two';});
  assert.equal((await db.call('update_research_draft',chapter)).error_code,'CHAPTER_NOT_FOUND');
  assert.equal(db.writes(),0);
});
test('sources and analyses use confirmed receipts, respect study scope, and share the viewer/editor boundary',async()=>{
  const db=transport();
  const list=async(principal)=>(await (await db.invoke('tools/list',{},principal)).json()).result.tools;
  const writeNames=['create_research_source','update_research_source','create_research_analysis_plan','update_research_draft'];
  const viewerTools=await list(reader),editTools=await list(editor);
  for(const name of writeNames){
    assert(editTools.some(tool=>tool.name===name));
    assert(!viewerTools.some(tool=>tool.name===name));
    assert.equal((await db.call(name,{},reader)).error_code,'READ_ONLY');
  }
  assert.equal((await db.invoke('tools/call',{name:'list_research_sources',arguments:{research_project_id:'one'}},null)).status,403);
  assert.equal(db.reads(),0);assert.equal(db.writes(),0);
  const added=await db.call('create_research_source',source);
  assert.equal(added.saved,true,JSON.stringify(added));assert.equal(added.source.research_project_id,'one');
  assert.equal((await db.call('create_research_source',source)).replayed,true);
  const edit={...source,source_id:added.source.id,reading_status:'read',reading_notes:'Read in full',idempotency_key:'source-request-02'};
  assert.equal((await db.call('update_research_source',edit)).saved,true);
  assert.equal((await db.call('update_research_source',edit)).replayed,true);
  assert.equal((await db.call('get_research_source',{research_project_id:'one',source_id:added.source.id},reader)).source.reading_notes,'Read in full');
  assert.equal((await db.call('get_research_source',{research_project_id:'two',source_id:added.source.id},reader)).error_code,'SOURCE_NOT_FOUND');
  const planned=await db.call('create_research_analysis_plan',analysis);
  assert.equal(planned.saved,true,JSON.stringify(planned));
  assert.equal((await db.call('create_research_analysis_plan',analysis)).replayed,true);
  assert.equal((await db.call('create_research_analysis_plan',{...analysis,question:'Changed question'})).error_code,'IDEMPOTENCY_CONFLICT');
  assert.equal((await db.call('get_research_analysis',{research_project_id:'one',section:'plans'},reader)).plans.length,1);
  assert.equal((await db.call('get_research_analysis',{research_project_id:'two',section:'plans'},reader)).plans.length,0);
  assert.equal(db.writes(),3);
});
test('compiled worker advertises and executes the expanded operations against a fresh private test workspace',async()=>{
  execFileSync(process.execPath,['build.cjs'],{cwd:__dirname,stdio:'pipe'});
  const built=fs.readFileSync(require('node:path').join(__dirname,'dist/server/index.js')).toString('base64');
  const worker=(await import('data:text/javascript;base64,'+built)).default;
  let saved=initial(),etag=1;
  const BUCKET={
    get:async(key)=>{assert.equal(key,'state.json');return {etag:String(etag),json:async()=>structuredClone(saved)};},
    put:async(key,body,{onlyIf})=>{assert.equal(key,'state.json');assert.equal(onlyIf.etagMatches,String(etag));saved=JSON.parse(body);return {etag:String(++etag)};}
  };
  const env={BUCKET,MCP_OWNER_EMAIL:'test@example.com'};
  const headers={'oai-authenticated-user-id':'test-owner','oai-authenticated-user-email':'test@example.com'};
  const call=async(name,args)=>(await (await worker.fetch(rpc('tools/call',{name,arguments:args},headers),env)).json()).result.structuredContent;
  const {tools}=(await (await worker.fetch(rpc('tools/list',{},headers),env)).json()).result;
  for(const name of ['get_research_file_versions','create_research_source','update_research_draft','get_research_analysis'])assert(tools.some(tool=>tool.name===name));
  assert.equal((await call('create_research_source',source)).saved,true);
  assert.equal((await call('update_research_draft',chapter)).updated,true);
  assert.equal((await call('create_research_analysis_plan',analysis)).saved,true);
  assert.equal(saved.chapters[0].content,chapter.content);
  assert.equal(saved.sources.length,1);assert.equal(saved.analyses.length,1);
});
