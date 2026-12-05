const fs=require('node:fs'),assert=require('node:assert/strict');
const JSZip=require('./vendor/jszip.js');
class Bucket{constructor(){this.map=new Map();this.rev=0}async get(k){const x=this.map.get(k);return x?{etag:x.etag,size:x.data.length,json:async()=>JSON.parse(x.data),arrayBuffer:async()=>x.data,body:new Response(x.data).body}:null}async head(k){const x=this.map.get(k);return x?{etag:x.etag,size:x.data.length}:null}async put(k,data,opt){const x=this.map.get(k);if(opt?.onlyIf?.etagMatches&&x?.etag!==opt.onlyIf.etagMatches)return null;if(opt?.onlyIf?.etagDoesNotMatch==='*'&&x)return null;const buf=typeof data==='string'?Buffer.from(data):Buffer.from(data);const etag=String(++this.rev);this.map.set(k,{data:buf,etag});return {etag}}async delete(k){this.map.delete(k)}}
(async()=>{const worker=(await import('data:text/javascript;base64,'+fs.readFileSync('dist/server/index.js').toString('base64'))).default,env={BUCKET:new Bucket()};const request=async(path,b)=>{let r=await worker.fetch(new Request('https://example.test'+path,b===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}),env);if(r.status!==200)throw Error(await r.text());return r};
let s=await (await request('/api/state')).json();assert.equal(s.papers.length,0);
s=await (await request('/api/save-record',{kind:'papers',data:{id:'paper1',code:'P1',title:'בדיקת ענן'},baseline:{}})).json();assert.equal(s.chapters.length,9);
s=await (await request('/api/upload',{paperId:'paper1',name:'test.txt',data:Buffer.from('hello').toString('base64')})).json();const f=s.files[0];assert.equal(await (await request('/api/file/'+f.id)).text(),'hello');
s=await (await request('/api/workspace',{action:'delete-file',fileId:f.id})).json();assert.equal(s.files.length,0);assert.equal(s.deletedFiles[0].id,f.id);
s=await (await request('/api/workspace',{action:'restore-file',fileId:f.id})).json();assert.equal(s.files[0].id,f.id);assert.equal(await (await request('/api/file/'+f.id)).text(),'hello');
s=await (await request('/api/workspace',{action:'paper-order',ids:['paper1']})).json();assert.deepEqual(s.dashboard.paperOrder,['paper1']);
s=await (await request('/api/workspace',{action:'activity',day:'2026-11-10',message:'תכנון פגישה',paperId:'paper1'})).json();assert.equal(s.activity[0].date.slice(0,10),'2026-11-10');
const parent=s.chapters[0];s=await (await request('/api/save-record',{kind:'chapters',data:{id:'child1',paperId:'paper1',parentId:parent.id,title:'שאלת מחקר',content:'תוכן תת פרק',order:1},baseline:{}})).json();assert.equal(s.chapters.find(c=>c.id==='child1').parentId,parent.id);
const cyclic=await worker.fetch(new Request('https://example.test/api/save-record',{method:'POST',body:JSON.stringify({kind:'chapters',data:{...parent,parentId:'child1'},baseline:parent})}),env);assert.equal(cyclic.status,400);
const chat=await (await request('/api/chat',{paperId:'paper1',question:'מה חסר להשלמה?'})).json();assert.equal(chat.messages.length,2);
// Export order follows the tree even when subsection order starts at 1 under each parent.
const newSibling={id:'child2',paperId:'paper1',parentId:parent.id,title:'בדיקת סדר אחים',content:'תוכן הסעיף השני',order:2};
s=await (await request('/api/save-record',{kind:'chapters',data:newSibling,baseline:{}})).json();
s=await (await request('/api/save-record',{kind:'chapters',data:{id:'nested-child',paperId:'paper1',parentId:'child1',title:'בדיקת סדר מקונן',content:'תוכן הסעיף המקונן',order:1},baseline:{}})).json();
s=await (await request('/api/save-record',{kind:'chapters',data:{...newSibling,order:0},baseline:newSibling})).json();
const ex=await (await request('/api/export-writing',{paperId:'paper1',format:'docx'})).json();
assert(ex.file.size>1000);
const exportedWord=await JSZip.loadAsync(await (await request('/api/file/'+ex.file.id)).arrayBuffer());
const exportedXml=await exportedWord.file('word/document.xml').async('string');
const expectedOrder=[parent.title,newSibling.title,'שאלת מחקר','בדיקת סדר מקונן','מבוא'];
const actualOrder=Array.from(exportedXml.matchAll(/<w:t(?: [^>]*)?>(.*?)<\/w:t>/g),match=>match[1]).filter(title=>expectedOrder.includes(title));
assert.deepEqual(actualOrder,expectedOrder);
const backup=Buffer.from(await (await request('/api/backup')).arrayBuffer());const zip=await JSZip.loadAsync(backup);assert.equal(await zip.file('files/'+f.id).async('string'),'hello');
let restored=await worker.fetch(new Request('https://example.test/api/restore',{method:'POST',headers:{'Content-Type':'application/zip'},body:backup}),env);assert.equal(restored.status,200,await restored.clone().text());assert.equal(await (await request('/api/file/'+f.id)).text(),'hello');
// A paper ZIP must restore its chat and recycled files without replacing the workspace chat.
await request('/api/workspace',{action:'delete-file',fileId:f.id});
await request('/api/chat',{question:'מה תמונת המצב הכללית?'});
const scopedResponse=await request('/api/backup?paperId=paper1');
const scopedBytes=await scopedResponse.arrayBuffer();
const scopedZip=await JSZip.loadAsync(scopedBytes);
const manifest=JSON.parse(await scopedZip.file('backup.json').async('string'));
const snapshot=JSON.parse(await scopedZip.file('state.json').async('string'));
assert.equal(manifest.scope,'paper');
assert.equal(manifest.paperId,'paper1');
assert.deepEqual(snapshot.conversations.map(c=>c.paperId),['paper1']);
assert.ok(snapshot.deletedFiles.some(file=>file.id===f.id));
assert.equal(await scopedZip.file('files/'+f.id).async('string'),'hello');
const workspaceChat=await (await request('/api/chat',{question:'What should I work on next?',language:'en'})).json();
assert.doesNotMatch(workspaceChat.messages.at(-1).text,/[\u0590-\u05ff]/);
await request('/api/chat',{paperId:'paper1',question:'אילו מקורות יש?'});
const restoredPaper=await worker.fetch(new Request('https://example.test/api/restore',{
 method:'POST',headers:{'Content-Type':'application/zip'},body:scopedBytes
}),env);
assert.equal(restoredPaper.status,200,await restoredPaper.clone().text());
assert.deepEqual((await (await request('/api/chat?paperId=paper1')).json()).messages,chat.messages);
assert.deepEqual((await (await request('/api/chat')).json()).messages,workspaceChat.messages);
await request('/api/workspace',{action:'restore-file',fileId:f.id});
assert.equal(await (await request('/api/file/'+f.id)).text(),'hello');
const uploadOptions={paperId:'paper1',name:'responses.csv',returnFile:true};
const firstCsv=await (await request('/api/upload',{...uploadOptions,data:Buffer.from('score\n1').toString('base64')})).json();
const nextCsv=await (await request('/api/upload',{...uploadOptions,data:Buffer.from('score\n2').toString('base64')})).json();
assert.notEqual(firstCsv.file.id,nextCsv.file.id);
assert.deepEqual(nextCsv.state.files.find(file=>file.id===nextCsv.file.id),nextCsv.file);
assert.equal(await (await request('/api/file/'+nextCsv.file.id)).text(),'score\n2');
const folderOptions={...uploadOptions,relativePath:'surveys/responses.csv',folderId:crypto.randomUUID(),data:Buffer.from('score\n3').toString('base64')};
const uploadedFolderFile=await (await request('/api/upload',folderOptions)).json();
const retriedFolderFile=await (await request('/api/upload',folderOptions)).json();
assert.deepEqual(retriedFolderFile,uploadedFolderFile);
// Appending to an attachment is explicit. Simultaneous appends must keep both
// revisions, leave one current head, and never change a separate same-name upload.
const uploadCopy = (name, data, options = {}) => request('/api/upload', {
  ...uploadOptions, ...options, name, data:Buffer.from(data).toString('base64')
}).then(response => response.json());
const [revision2,revision3] = await Promise.all([
  uploadCopy('revision-a.csv','score\n20',{versionOf:firstCsv.file.id}),
  uploadCopy('revision-b.csv','score\n30',{versionOf:firstCsv.file.id})
]);
assert.deepEqual([revision2.file.versionNumber,revision3.file.versionNumber].sort(),[2,3]);
let versionState = await (await request('/api/state')).json();
let family = versionState.files.filter(file => file.versionGroupId === firstCsv.file.id);
assert.equal(family.length,3);
assert.equal(family.filter(file => file.latest).length,1);
const latest = family.find(file => file.latest);
assert.equal(latest.versionNumber,3);
assert.equal(latest.versionGroupName,'responses.csv');
assert.equal(await (await request('/api/file/'+firstCsv.file.id)).text(),'score\n1');
assert.equal(await (await request('/api/file/'+revision2.file.id)).text(),'score\n20');
assert.equal(await (await request('/api/file/'+revision3.file.id)).text(),'score\n30');
assert.equal(versionState.files.find(file => file.id === nextCsv.file.id).versionGroupId,undefined);
await request('/api/workspace',{action:'delete-file',fileId:latest.id});
await request('/api/reassign-file',{fileId:firstCsv.file.id,paperId:'',chapterId:'',category:'מקורות'});
versionState = await (await request('/api/state')).json();
family = [...versionState.files,...versionState.deletedFiles].filter(file => file.versionGroupId === firstCsv.file.id);
assert.equal(family.find(file => file.latest).versionNumber,2);
assert.ok(family.every(file => file.paperId === '' && file.category === 'מקורות'));
await request('/api/workspace',{action:'restore-file',fileId:latest.id});
versionState = await (await request('/api/state')).json();
assert.equal(versionState.files.find(file => file.id === latest.id).latest,true);
const internal = await uploadCopy('internal.txt','internal sample',{sensitive:true});
const internalVersion = await uploadCopy('internal-revision.txt','internal revision',{
  versionOf:internal.file.id,paperId:'',sensitive:false
});
assert.equal(internalVersion.file.paperId,'paper1');
assert.equal(internalVersion.file.sensitive,true);
console.log('PASS cloud: records, chapters, file recovery, scoped conversations, Word export, full and paper ZIP restore');
})().catch(e=>{console.error(e.message.slice(0,1200));process.exit(1)});
