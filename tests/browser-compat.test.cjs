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
