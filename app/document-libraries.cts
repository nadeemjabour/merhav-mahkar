'use strict';

const fs: typeof import('node:fs') = require('node:fs');
const path: typeof import('node:path') = require('node:path');

// Expose the same committed browser bundles used by build.cjs to the local server.
// docx.js declares a bundle variable rather than a CommonJS export. Only this
// fixed repository file is evaluated; research content is never executable here.
const docxSource = fs.readFileSync(path.join(__dirname, '../vendor/docx.js'), 'utf8');
const docx: import('../contracts/documents.js').DocumentLibrary = new Function('require', 'Buffer', docxSource + '\nreturn docx;')(require, Buffer);
const JSZip: import('../contracts/documents.js').ZipLibrary = require('../vendor/jszip.js');

export = {docx, JSZip};
