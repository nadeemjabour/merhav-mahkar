const fs = require('node:fs'), {execFileSync} = require('node:child_process');
const files=['workspace','mcp','mcp-resource'];
try {
 for(const name of files) fs.copyFileSync('release-input/'+name+'.source','api/'+name+'.mts',fs.constants.COPYFILE_EXCL);
 for(const script of ['scripts/check-primary-handoff.cjs','build-vercel.cjs']) execFileSync(process.execPath,[script],{stdio:'inherit'});
} finally {
 for(const name of files) fs.rmSync('api/'+name+'.mts',{force:true});
}
