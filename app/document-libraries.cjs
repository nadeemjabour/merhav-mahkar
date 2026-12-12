// Generated from app/document-libraries.cts by npm run compile.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
// Expose the same committed browser bundles used by build.cjs to the local server.
// docx.js declares a bundle variable rather than a CommonJS export. Only this
// fixed repository file is evaluated; research content is never executable here.
const docxSource = fs.readFileSync(path.join(__dirname, '../vendor/docx.js'), 'utf8');
const docx = new Function('require', 'Buffer', docxSource + '\nreturn docx;')(require, Buffer);
const JSZip = require('../vendor/jszip.js');
module.exports = { docx, JSZip };
