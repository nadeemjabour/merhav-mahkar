const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
for(const ext of ['js','ts']){
let s=fs.readFileSync('app/research-chat-ui.'+ext,'utf8');
if(ext==='ts')s=require('node:module').stripTypeScriptTypes(s);
s=s.slice(s.indexOf('function openChatAssistant'),s.indexOf('function researchChat()'));
for(const hostname of ['merhav-mahkar-wine.vercel.app','merhav-mahkar-nadeem-725f.vercel.app','other.invalid'])
for(const lang of ['he','en','ar'])
for(const id of ['legacy-paper-research-1','bad&id']){
const controls={},modal={querySelector:k=>controls[k]??={},querySelectorAll:()=>[],showModal(){},close(){}};
let last;
const ctx={URL,location:{hostname},document:{documentElement:{lang},getElementById:()=>modal},window:{open:u=>last=u},chatAssistantRequests:{readTasks:'tasks'},chatPaperLabel:()=> 'PRIVATE',uiText:x=>x,esc:x=>x,chatPaperId:id,S:{papers:[{id}]},view:'chat'};
vm.runInNewContext(s+';openChatAssistant()',ctx);
const btn=controls['[data-open-primary-gpt]'];
if(hostname==='other.invalid'||id.includes('&')){assert(!btn);continue;}
for(const value of ['tasks','PRIVATE&token=123']){
controls['[data-request-body]'].value=value;
btn.onclick();
const url=new URL(last),q=url.searchParams.get('q');
assert.equal(url.origin,'https://chatgpt.com');
assert(q.includes(id)&&q.includes(value==='tasks'?'list_research_tasks':'get_research_context')&&q.includes({he:'Hebrew',en:'English',ar:'Arabic'}[lang]));
assert(!q.includes('PRIVATE'));
}
last=null;ctx.chatPaperId='changed';btn.onclick();assert.equal(last,null);
}}
console.log('36 primary handoff cases passed');
