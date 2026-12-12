'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const vm = require('node:vm');

const x=[1,2,2,4,5,7], y=[2,1,4,4,8,6];
const cases=[
  ['meanSd',[1,null,'',undefined,'  ','3',Infinity,'a',NaN]], ['meanSd',[]], ['meanSd',[5]],
  ['quantile',x,0.25], ['quantile',[],0.5], ['regularizedBeta',0.13,1.5,2.7],
  ['twoTailedTP',0,8], ['twoTailedTP',Infinity,2], ['tCritical',12,0.01],
  ['pearson',x,y], ['pearson',[1],[1,2]], ['spearman',x,y], ['welch',x,y],
  ['welch',[1],y], ['mannWhitney',x,y], ['mannWhitney',[2,2],[2,2]],
  ['oneWayAnova',[{name:'א',values:x},{name:'ب',values:y},{name:'C',values:[5,1,7]}]],
  ['oneWayAnova',[]],['chiSquare',[[12,5],[7,10]]],['chiSquare',[[0]]],
  ['linearRegression',x,y], ['linearRegression',x,x], ['linearRegression',[1,1,1],[1,2,3]]
];
function result(engine,[name,...values]) {
  try {return {value:engine[name](...values)};}
  catch(error) {return {error:error.name,message:error.message};}
}
test('unchanged statistics, errors, ties and missing-value behavior in Node and the page', ()=>{
  const original=require('../compat/statistics-engine.cjs');
  const active=require('../app/statistics-engine.cjs');
  const script=require('../app/render-workspace.cjs')().split('<script>')[1];
  const begin=script.indexOf('const StatisticsEngine = (() => {');
  const end=script.indexOf('return module.exports;\n})();',begin);
  assert.ok(begin>=0 && end>begin);
  const browser=vm.runInNewContext(script.slice(begin,end)+'return module.exports;\n})(); StatisticsEngine;');
  const before=structuredClone(cases);
  for (const entry of cases) {
    const expected=result(original,entry);
    assert.deepStrictEqual(result(active,entry),expected,entry[0]);
    assert.deepStrictEqual(structuredClone(result(browser,entry)),expected,entry[0]);
  }
  assert.deepEqual(Object.keys(active).sort(),[...new Set(cases.map(row=>row[0]))].sort());
  assert.deepEqual(cases,before);
});
