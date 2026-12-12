'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

function run(dir, name, context) {
  const file = path.join(__dirname,'..',dir,name+'.js');
  return vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file});
}
function catalogs(dir, context) {
  context.window = context;
  const snapshots = [];
  const seed = context.MerhavMessages = {existing:['Keep','اختبار']};
  for (const file of ['studio-core-locales','studio-module-locales']) {
    run(dir,file,context);
    assert.equal(context.MerhavMessages,seed);
    for (const pair of Object.values(seed)) {
      assert.equal(pair.length,2);
      assert.ok(pair.every(value => typeof value === 'string'));
    }
    snapshots.push(JSON.stringify([context.MerhavCoreLocales,seed]));
  }
  return snapshots;
}
test('both classic catalogs preserve source keys, text, pair order and overrides', () => {
  const expected = catalogs('compat',vm.createContext({}));
  const actual = catalogs('app',vm.createContext({}));
  for (const i of [0,1]) assert.ok(actual[i] === expected[i], 'catalog changed at step '+i);
});

function visuals(dir) {
  const log = [];
  const media = {matches:true,addEventListener(type,fn){this.change=fn;}};
  const button = {setAttribute(key,value){log.push([key,value]);},addEventListener(type,fn){this.click=fn;}};
  const art = {toggleAttribute(key,value){log.push([key,value]);},querySelector:()=>button};
  const events = {};
  const focus = n => ({focus(){log.push(n);},getClientRects:()=>[1]});
  const first = focus('first'), last = focus('last');
  const toggle = {...first,getAttribute:()=>'true',setAttribute(){},lastElementChild:{}};
  const main = {};
  const rail = {after(){},setAttribute(){},removeAttribute(){},querySelectorAll:()=>[first,last],
    addEventListener(key,fn){events[key]=fn;}};
  const document = {documentElement:{lang:'he'},createElement:()=>({setAttribute(){},addEventListener(){}}),
    addEventListener(key,fn){events[key]=fn;},querySelector:s=>({
      'body > aside':rail,'#workspace-nav-toggle':toggle,'body > main':main,
      '.instrument-studio .instrument-art':art
    })[s]};
  const context = vm.createContext({document,MutationObserver:class {observe(){}},S:{chapters:[]},
    matchMedia:()=>media,uiText:String,esc:String});
  context.window = context;
  run(dir,'studio-visuals',context);
  events.DOMContentLoaded();
  assert.equal(main.inert,true);
  for (const shiftKey of [false,true]) {
    document.activeElement=shiftKey?first:last;
    events.keydown({key:'Tab',shiftKey,preventDefault(){log.push('tab');}});
  }
  assert.deepEqual(log.slice(-4),['tab','first','tab','last']);
  for (const lang of ['he','en','ar']) {
    document.documentElement.lang=lang;
    for (const chapters of [[],[{status:'הושלם'},{}]]) {
      context.S.chapters=chapters;
      log.push(context.studioPortfolioFigure());
    }
  }
  run(dir,'instrument-studio-art',context);
  log.push(context.instrumentStudioArt());
  context.root = {querySelector:()=>art};
  vm.runInContext('bindInstrumentStudioMotion(root)',context);
  button.click();
  media.change();
  return log;
}
test('portfolio markup, mobile Tab loop and reduced motion follow M04',()=>{
  assert.deepEqual(visuals('app'),visuals('compat'));
});

function canvasTrace(dir,voice) {
  const hash = require('node:crypto').createHash('sha256');
  let operations=0, frame;
  const record = (...args) => { operations++; hash.update(JSON.stringify(args)); };
  const gradient={addColorStop:(...args)=>record('stop',...args)};
  const ctx=new Proxy({},{
    get:(_,key)=>(...args)=>{record(key,...args); return gradient;},
    set:(_,key,value)=>{record(key,value);return true;}
  });
  const handlers = {};
  const context = vm.createContext({
    devicePixelRatio:3,requestAnimationFrame(fn){frame=fn;return 1;},cancelAnimationFrame(){frame=null;},
    matchMedia:()=>({matches:true}),addEventListener(){},removeEventListener(){}
  });
  context.window=context;
  const canvas=context.canvas={ownerDocument:{defaultView:context,hidden:false},dataset:{},
    getBoundingClientRect:()=>({width:325,height:224}),getContext:()=>ctx,
    addEventListener(name,fn){handlers[name]=fn;},removeEventListener(name){delete handlers[name];}};
  if (voice) {
    run(dir,'research-voice-sculpture',context);
    const scene=context.createResearchVoiceSculpture(canvas);
    frame(100);
    scene.setState('speaking');
    scene.setEnergy(.75);
    handlers.keydown({key:'ArrowRight',preventDefault(){}});
    frame(240);
    scene.destroy();
    assert.deepEqual(Object.keys(handlers),[]);
  } else {
    run(dir,'workspace-page-art',context);
    const scene=vm.runInContext('createWorkspacePageArt(canvas)',context);
    for (const key of ['plan','publish','timeline','conversation','storage','files','unknown']) scene.setScene(key);
    scene.setMotion(true);
    frame(100);
    frame(140);
    scene.destroy();
  }
  assert.equal(canvas.width,650);
  assert.ok(operations>100);
  return [operations,hash.digest('hex')];
}
for (const voice of [false,true]) test((voice?'voice':'page')+' canvas drawing order and controls match M04',()=>{
  assert.deepEqual(canvasTrace('app',voice),canvasTrace('compat',voice));
});

function library(dir) {
  const papers = [{id:'1',title:'بحث',partners:['A','B']},{id:'2',title:'מחקר',partners:'A,C'}];
  const context=vm.createContext({matchMedia:()=>({matches:true}),statuses:[],work:[],priority:[],
    S:{papers},schemas:{papers:[['title']]},articleOrder:()=>papers,uiLocale:()=> 'en',gallerySelectionIndex:()=>0,
    deskMotionEnabled:()=>false,deskReduced:{matches:true},progress:()=>({n:1,total:2,pct:50})});
  context.window=context;
  for (const fn of ['esc','uiText','deskMotionLabel','action','empty','deskPaperOrder','badge','late','workspaceIcon','deskProgressGlobe','next']) context[fn]=String;
  run(dir,'dashboard-orbit',context);
  const desk=vm.runInContext('deskLibrary',context);
  const results=[desk.render(),desk.selectedPaper().id];
  papers.length=0;
  results.push(desk.render());
  return results;
}
test('dashboard renders selected and empty research lists like M04',()=>{
  assert.deepEqual(library('app'),library('compat'));
});
