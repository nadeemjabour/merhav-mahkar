// Generated from server/mcp-resource.mts by npm run compile.
export const resourceMetadataPath = '/.well-known/oauth-protected-resource/mcp';
export const oauthScope = 'email';
export const oauthRole = 'research_mcp_oauth';
export const uuidPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const claudeCallback = 'https://claude.ai/api/mcp/auth_callback';
export const chatgptCallbackPattern = /^https:\/\/chatgpt\.com\/connector\/oauth\/[A-Za-z0-9_-]{1,200}$/;
export function isMcpScope(scope) {
    if (scope === oauthScope)
        return true;
    if (typeof scope !== 'string')
        return false;
    // Claude requests a refresh token when Supabase advertises offline_access.
    const requested = scope.split(' ');
    if (requested.length === 2)
        return requested.includes(oauthScope) && requested.includes('offline_access');
    return (requested.length === 3 &&
        requested.includes('openid') &&
        requested.includes(oauthScope) &&
        requested.includes('offline_access'));
}
function httpsOrigin(value) {
    try {
        const url = new URL(value);
        if (url.protocol === 'https:' && url.href === url.origin + '/')
            return url.origin;
    }
    catch { }
    return null;
}
export function mcpConfig(env) {
    const origin = httpsOrigin(env.APP_URL);
    const supabase = httpsOrigin(env.SUPABASE_URL);
    if (!origin || !supabase)
        return null;
    const resource = origin + '/mcp';
    const clients = [];
    const chatgptId = (env.MCP_OAUTH_CLIENT_ID || '').toLowerCase();
    const chatgptCallback = env.MCP_OAUTH_REDIRECT_URI || '';
    if (uuidPattern.test(chatgptId) && chatgptCallbackPattern.test(chatgptCallback)) {
        clients.push({ id: chatgptId, name: 'ChatGPT', callback: new URL(chatgptCallback) });
    }
    const claudeId = (env.MCP_CLAUDE_OAUTH_CLIENT_ID || '').toLowerCase();
    if (uuidPattern.test(claudeId) && claudeId !== chatgptId) {
        clients.push({ id: claudeId, name: 'Claude', callback: new URL(claudeCallback) });
    }
    const configured = clients.length > 0 &&
        uuidPattern.test(env.RESEARCH_WORKSPACE_ID || '') &&
        Boolean(env.SUPABASE_PUBLISHABLE_KEY && env.MCP_DATABASE_URL);
    return {
        origin,
        resource,
        clients,
        configured,
        issuer: supabase + '/auth/v1',
        metadataUrl: origin + resourceMetadataPath,
    };
}
export function jsonPrivate(body, status = 200, headers = {}) {
    return Response.json(body, {
        status,
        headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers },
    });
}
// Both the browser RPC and the MCP backend must prove the same account and site.
// A missing, ambiguous or malformed result has no default workspace or role.
export function privateAccess(rows, site, user, requireMcp) {
    if (!Array.isArray(rows) || rows.length !== 1 || !user)
        return null;
    const row = rows[0];
    if (!row || row.user_id !== user ||
        typeof row.site_id !== 'string' || !uuidPattern.test(row.site_id) ||
        (site !== undefined && row.site_id !== site.toLowerCase()) ||
        typeof row.workspace_id !== 'string' || !uuidPattern.test(row.workspace_id) ||
        !['owner', 'editor', 'viewer'].includes(row.role) ||
        (requireMcp && row.mcp_enabled !== true))
        return null;
    return { workspaceId: row.workspace_id, role: row.role };
}
