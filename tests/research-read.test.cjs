'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const {listProjects,taskRecord} = require('../app/research-read.cjs');
const {callReadTool} = require('../mcp-tasks.cjs');

function freeze(value) {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

test('read projections preserve legacy state, extra fields, source languages and API field names', () => {
  const state = freeze({rev:3,
    papers:[{id:'p',title:'מחקר · بحث · Research',code:'מחקר01',unknownLegacy:{nested:['original']}}],
    tasks:[{id:'t',paperId:'p',title:'משימה',description:' detail ',note:' old note ',done:' done ',remaining:' next ',
      due:'2026-12-25',priority:'גבוהה',status:'לביצוע',start:'2026-12-01',work:'טרם התחיל',owner:'Synthetic owner',
      chapterId:'c',dependency:'dependency',updated:'2026-01-01T00:00:00Z',legacyFlag:{keep:true}}],
    unknownCollection:[{keep:'unchanged'}]});
  const before = JSON.stringify(state);
  assert.deepEqual(listProjects(state),[{id:'p',name:'מחקר · بحث · Research',code:'מחקר01'}]);
  const expected = {
    id:'t',title:'משימה',research_project_id:'p',research_project_name:'מחקר · بحث · Research',due_date:'2026-12-25',
    priority:'גבוהה',status:'לביצוע',description:'Description: detail\nNotes: old note\nCompleted work: done\nRemaining work: next',
    start_date:'2026-12-01',work_status:'טרם התחיל',assigned_to:'Synthetic owner',chapter_id:'c',
    dependency_task_id:'dependency',updated_at:'2026-01-01T00:00:00Z'
  };
  assert.deepEqual(taskRecord(state.tasks[0],state),expected);
  assert.deepEqual(callReadTool(state,'get_research_task',{task_id:'t',research_project_id:'p'}).task,expected);
  assert.deepEqual(callReadTool(state,'list_research_projects',{}).projects,listProjects(state));
  assert.equal(JSON.stringify(state),before);
});

test('legacy empty values and missing project keep the original null/default semantics', () => {
  assert.deepEqual(listProjects({}),[]);
  assert.deepEqual(listProjects({papers:[{id:'p',title:'',code:''}]}),[{id:'p',name:'',code:null}]);
  assert.deepEqual(taskRecord({id:'t'},{}),{
    id:'t',title:'',research_project_id:null,research_project_name:null,due_date:null,priority:null,status:null,
    description:null,start_date:null,work_status:null,assigned_to:null,chapter_id:null,dependency_task_id:null,updated_at:null
  });
  assert.equal(taskRecord({id:'t',notes:'  ',note:'fallback'},{}).description,null);
  assert.equal(taskRecord({id:'t',notes:'',note:'fallback'},{}).description,'Notes: fallback');
  assert.equal(taskRecord({id:'t',paperId:'missing'},{}).research_project_name,null);
});

test('the existing read argument validator still rejects writes, bad arguments and a foreign selected study', () => {
  const state={papers:[{id:'one'},{id:'two'}],tasks:[{id:'task',paperId:'one'}]};
  assert.throws(()=>callReadTool(state,'get_research_task',{task_id:'task',research_project_id:'two'}),{code:'TASK_NOT_FOUND'});
  assert.throws(()=>callReadTool(state,'get_research_task',{task_id:7}),{code:'VALIDATION_ERROR'});
  assert.throws(()=>callReadTool(state,'list_research_projects',{unapproved:true}),{code:'VALIDATION_ERROR'});
  assert.throws(()=>callReadTool(state,'update_research_task',{}),/Unknown read-only tool/);
});
