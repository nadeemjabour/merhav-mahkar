'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {execFileSync} = require('node:child_process');

const root = path.resolve(__dirname,'..');
const compilerPackage = require.resolve('typescript/package.json');
const compiler = path.resolve(path.dirname(compilerPackage),require(compilerPackage).bin.tsc);

// Only these modules have a preserved implementation and a reviewed runtime path.
const modules = ['research-read','aurora-tokens','scalable-type'];
function compile(write = false) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(),'workspace-ts-'));
  try {
    execFileSync(process.execPath,[compiler,'-p','tsconfig.emit.json','--outDir',temp],
      {cwd:root,stdio:'inherit',windowsHide:true});
    for (const name of modules) {
      const file = 'app/' + name + '.cjs';
      const target = path.join(root,file);
      const generated = '// Generated from app/' + name + '.cts by npm run compile.\n' +
        fs.readFileSync(path.join(temp,file),'utf8');
      if (write) fs.writeFileSync(target,generated);
      else if (!fs.existsSync(target) || fs.readFileSync(target,'utf8').replace(/\r\n/g,'\n') !== generated) {
        throw Error(file + ' is missing or stale. Run npm run compile and review the changes.');
      }
    }
  } finally {
    fs.rmSync(temp,{recursive:true,force:true});
  }
}

if (require.main === module) compile(process.argv[2] === '--write');
module.exports = compile;
