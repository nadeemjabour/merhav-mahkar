'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {TOOLS,dispatchMcp}=require('../mcp-tasks.cjs');
const fingerprint=data=>createHash('sha256').update(JSON.stringify(data)).digest('hex');
async function dispatch(canWrite,method,params) {
  const request=new Request('https://example.invalid/mcp',{method:'POST',body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})});
  const response=await dispatchMcp(request,{id:'fixture',canWrite},{oauthScope:'example',readState:assert.fail,writeState:assert.fail,saveRecord:assert.fail});
  return (await response.json()).result;
}
test('all M04 tool schemas and order survive compilation',()=>{
  assert.equal(TOOLS.length,31);
  assert.equal(fingerprint(TOOLS),'cea2c6a88c82f61d1e0c148e4a11b4ab9319307d65d4975fa91541a756582cbb');
});
test('read-only discovery and denial precede all state access',async()=>{
  for(const canWrite of [false,true]){
    const {tools}=await dispatch(canWrite,'tools/list');
    const visible=TOOLS.filter(t=>canWrite||t.annotations.readOnlyHint);
    assert.deepEqual(tools.map(t=>t.name),visible.map(t=>t.name));
    assert.ok(tools.every(t=>t.securitySchemes[0].scopes[0]==='example'));
  }
  for(const {name} of TOOLS.filter(t=>!t.annotations.readOnlyHint)){
    const denied=await dispatch(false,'tools/call',{name,arguments:{}});
    assert.equal(denied.structuredContent.error_code,'READ_ONLY',name);
  }
});
