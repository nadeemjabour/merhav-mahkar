'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

function workspace(original = false) {
  let code = require('../app/render-workspace.cjs')().split('<script>')[1].split('</script>')[0];
  const stop = code.lastIndexOf('load().then(');
  assert.ok(stop > 0);
  code = code.slice(0,stop);
  if (original) {
    const root = path.resolve(__dirname,'..');
    for (const name of fs.readdirSync(path.join(root,'compat/views')).filter(n=>n.endsWith('.js'))) {
      const read = folder => fs.readFileSync(path.join(root,folder,'views',name),'utf8');
      assert.ok(code.includes(read('app')),name);
      code = code.replace(read('app'),()=>read('compat'));
    }
  }
  const node = {addEventListener(){},style:{},dataset:{},classList:{add(){},toggle(){}},append(){},setAttribute(){}};
  const ctx = vm.createContext({
    document:{documentElement:{lang:'he',dir:'rtl'},querySelector:()=>node,querySelectorAll:()=>[],
      createElement:()=>({...node}),addEventListener(){},head:node,body:node},
    window:{matchMedia:()=>({matches:false,addEventListener(){}})},
    crypto:require('node:crypto').webcrypto, location:{hash:''}, history:{replaceState(){}},
    localStorage:{getItem:()=>null},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},
    Intl,URL,FormData,fetch(){throw Error('No network expected');}
  });
  vm.runInContext(code,ctx);
  vm.runInContext(`
    S={papers:[{id:'p1',title:'Research · מחקר · بحث',code:'A'}, {id:'p2',title:'Other'}],
      chapters:[{id:'c',paperId:'p1',order:1,title:'Chapter',content:'Original',status:'הושלם'}],
      tasks:[{id:'t',paperId:'p1',title:'One',due:'2026-01-01',status:'לביצוע',dependency:'b'},
        {id:'b',paperId:'p1',title:'Blocker',status:'לביצוע'},
        {id:'foreign',paperId:'p2',title:'Outside',status:'הושלם'}],
      files:[{id:'f',name:'Private attachment',sensitive:true,paperId:'p1'}],
      sources:[{id:'s',title:'<Title>',paperIds:['p1'],authors:'Author'}],
      drafts:[],notes:[],analyses:[],tools:[],opportunities:[],submissions:[],activity:[],rev:42};
  `,ctx);
  return expression=>vm.runInContext(expression,ctx);
}

test('migration preserves task scope, prerequisite ranking, original research and activity classification', t=>{
  t.mock.timers.enable({apis:['Date'],now:Date.UTC(2026,11,12)});
  const old = workspace(true), active = workspace();
  const before=active('JSON.stringify(S)');
  for (const expr of [
    "importantActivity({message:'גיבוי הושלם'})", "importantActivity({message:'טיוטה'})",
    "JSON.stringify(schemas.opportunities)", "JSON.stringify(taskViewRows(S.tasks,'p1',taskViewState('p1')))",
    "JSON.stringify(orderTaskFocus(S.tasks.slice(0,2),S.tasks,today()))", 'dashboardWritingWorkbench()',
    "sourceCredit(S.sources[0])", "sourcePick(S.sources[0])", "tasks('p1')", 'dashboard()'
  ]) assert.equal(active(expr),old(expr),expr);
  assert.equal(active("importantActivity({message:'גיבוי הושלם'})"),'backup');
  assert.equal(active("importantActivity({message:'טיוטה'})"),'');
  assert.equal(active("orderTaskFocus(S.tasks.slice(0,2),S.tasks,today())[0].task.id"),'b');
  assert.doesNotMatch(active("tasks('p1')"),/Outside/);
  assert.doesNotMatch(active('dashboard()'),/Private attachment/);
  assert.equal(active('JSON.stringify(S)'),before);
});
