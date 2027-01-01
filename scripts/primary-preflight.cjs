// Generated from scripts/primary-preflight.cts by npm run compile.
"use strict";
// A checkout has no owner binding. Never publish it over the bound site
// unless the independent, server-only settings have been supplied.
const assert = require("node:assert/strict");
async function primaryPreflight(env) {
    const { isPrimary, primaryTarget, primaryOrigin: site } = await import('../server/primary-profile.mjs');
    if (!primaryTarget(env) && env.APP_URL?.replace(/\/$/, '') !== site && env.VERCEL_PROJECT_NAME !== 'merhav-mahkar')
        return;
    assert.ok(isPrimary(env, site));
    assert.ok(env.RW_PRIMARY_PROJECT_ID && env.RW_PRIMARY_PROJECT_ID === env.VERCEL_PROJECT_ID);
    assert.ok(!env.VERCEL_PROJECT_NAME || env.VERCEL_PROJECT_NAME === 'merhav-mahkar');
    assert.ok(env.VERCEL_ENV === 'production');
    // The managed assistant connections and private assignments both need reviewed
    // SQL. Until that is confirmed with v1, accept only the existing bound access.
    if (env.RW_PRIMARY_ASSISTANTS) {
        assert.ok(env.RW_PRIMARY_ASSISTANTS === 'v1' && ['bound', 'private-assignments'].includes(env.RW_PRIMARY_ACCESS || ''));
    }
    else
        assert.ok(!env.RW_PRIMARY_ACCESS || env.RW_PRIMARY_ACCESS === 'bound');
    assert.ok(env.RW_PRIMARY_WORKSPACE_SHA256 && /^[a-f0-9]{64}$/.test(env.RW_PRIMARY_WORKSPACE_SHA256));
    assert.ok(/^[a-f0-9]{64}$/.test(env.RW_PRIMARY_BINDING_SHA256 || ''));
    assert.ok(env.RW_PRIMARY_BINDING_SHA256 !== env.RW_PRIMARY_WORKSPACE_SHA256);
    if (env.RW_PRIMARY_EDITOR_SHA256) {
        assert.ok(/^[a-f0-9]{64}$/.test(env.RW_PRIMARY_EDITOR_SHA256));
        assert.ok(![env.RW_PRIMARY_BINDING_SHA256, env.RW_PRIMARY_WORKSPACE_SHA256].includes(env.RW_PRIMARY_EDITOR_SHA256));
    }
    assert.ok(env.SUPABASE_URL && /^https:\/\/[a-z0-9]+\.supabase\.co$/.test(env.SUPABASE_URL));
    const { mcpConsentConfig } = await import('../server/mcp-consent.mjs');
    const config = mcpConsentConfig(env, site);
    assert.ok(config?.configured && config.clients.length === 2);
    assert.ok(config.clients.some(c => c.name === 'ChatGPT' && c.callback.href === env.MCP_OAUTH_REDIRECT_URI));
    assert.ok(config.clients.some(c => c.name === 'Claude' && c.callback.href === 'https://claude.ai/api/mcp/auth_callback'));
    // Match the database target before sending any credentials. The live
    // restricted-role query and the owner check remain separate release checks.
    const address = new URL(env.MCP_DATABASE_URL);
    const ref = new URL(env.SUPABASE_URL).hostname.split('.')[0];
    const user = decodeURIComponent(address.username);
    const direct = address.hostname === 'db.' + ref + '.supabase.co' && user === 'research_mcp_vercel';
    // Sydney is current. Frankfurt is accepted ahead of the planned move (ADR-060).
    const pooled = /^aws-\d+-(?:ap-southeast-2|eu-central-1)\.pooler\.supabase\.com$/.test(address.hostname)
        && user === 'research_mcp_vercel.' + ref;
    assert.ok((direct || pooled) && [5432, 6543].includes(Number(address.port || 5432)));
    assert.ok(['postgres:', 'postgresql:'].includes(address.protocol) && address.pathname === '/postgres');
    assert.ok(address.password && env.MCP_DATABASE_CA);
    // Exercise the exact entries Vercel will load, including their re-exports.
    const entries = await Promise.all(['workspace', 'mcp-resource', 'mcp'].map(name => import('../api/' + name + '.mjs')));
    assert.ok(entries.every(entry => typeof entry.default?.fetch === 'function'));
    const { createHandler } = await import('../routes/workspace.mjs');
    const handle = createHandler({ env, fetcher: async () => { throw Error('Unexpected network request'); } });
    for (const path of ['/', '/auth/login']) {
        const result = await handle(new Request(site + path));
        const html = await result.text();
        assert.ok(result.status === 200 && html.includes('id="atlas-planet"') && !html.includes('class="demo-entry"') && html.includes('class="login-methods"'));
    }
    for (const path of ['/api/state', '/api/state-version']) {
        assert.equal((await handle(new Request(site + path))).status, 401);
    }
    assert.equal((await handle(new Request('https://example.invalid/'))).status, 404);
}
module.exports = primaryPreflight;
