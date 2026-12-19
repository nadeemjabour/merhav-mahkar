'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { TOOLS, dispatchMcp } = require('../mcp-tasks.cjs');
const fingerprint = (data: unknown) => createHash('sha256').update(JSON.stringify(data)).digest('hex');
async function dispatch(canWrite: boolean, method: string, params?: object) {
  const request = new Request('https://example.invalid/mcp', {
    method: 'POST',
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
  const response = await dispatchMcp(
    request,
    { id: 'fixture', canWrite },
    { oauthScope: 'example', readState: assert.fail, writeState: assert.fail, saveRecord: assert.fail },
  );
  return (await response.json()).result;
}
test('all M04 tool schemas and order survive compilation', () => {
  assert.equal(TOOLS.length, 31);
  assert.equal(fingerprint(TOOLS), 'cea2c6a88c82f61d1e0c148e4a11b4ab9319307d65d4975fa91541a756582cbb');
});
test('read-only discovery and denial precede all state access', async () => {
  for (const canWrite of [false, true]) {
    const { tools } = await dispatch(canWrite, 'tools/list');
    const visible = TOOLS.filter(
      (t: import('../contracts/mcp.js').Tool & { securitySchemes: { scopes: string[] }[] }) =>
        canWrite || t.annotations.readOnlyHint,
    );
    assert.deepEqual(
      tools.map(
        (t: import('../contracts/mcp.js').Tool & { securitySchemes: { scopes: string[] }[] }) => t.name,
      ),
      visible.map(
        (t: import('../contracts/mcp.js').Tool & { securitySchemes: { scopes: string[] }[] }) => t.name,
      ),
    );
    assert.ok(
      tools.every(
        (t: import('../contracts/mcp.js').Tool & { securitySchemes: { scopes: string[] }[] }) =>
          t.securitySchemes[0].scopes[0] === 'example',
      ),
    );
  }
  for (const { name } of TOOLS.filter(
    (t: import('../contracts/mcp.js').Tool & { securitySchemes: { scopes: string[] }[] }) =>
      !t.annotations.readOnlyHint,
  )) {
    const denied = await dispatch(false, 'tools/call', { name, arguments: {} });
    assert.equal(denied.structuredContent.error_code, 'READ_ONLY', name);
  }
});

test('authentication controls stay intact and serialized browser functions still parse', async () => {
  const { authPage } = await import('../server/auth-page.mjs');
  const { authPage: before } = await import('../compat/platform/server/' + 'auth-page.mjs');
  const vm = require('node:vm');
  const markup = (page: string) => page
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<(section|dialog) id="entrance"[\s\S]*?<\/\1>/, '')
    .replace(/<div class="login-background"[\s\S]*?<\/div>/, '')
    .replace(/<body class="login-(?:photo|video)-page">/, '<body>')
    .replace(/<button type="button" class="intro-action"[\s\S]*?<\/button>/, '')
    .replace(/>\s+</g, '><');
  const scripts = (page: string) =>
    Array.from(page.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi), (m) => m[1]);
  for (const options of [
    {},
    { pending: true },
    { confirmed: true },
    { entrance: false },
    { googleOnly: true },
  ]) {
    const page = authPage(options),
      original = before(options);
    // The email/password toggle addresses this one submit button by ID.
    // Require that precise addition and keep every other control identical.
    const expected = markup(original).replace(
      '<button type="submit" class="action"><span data-copy="signIn">',
      '<button type="submit" class="action" id="login-submit"><span data-copy="signIn">',
    );
    assert.equal(markup(page), expected);
    assert.equal(scripts(page).length, scripts(original).length);
    for (const js of scripts(page)) new vm.Script(js);
  }
});
