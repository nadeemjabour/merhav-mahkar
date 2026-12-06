export const resourceMetadataPath = '/.well-known/oauth-protected-resource/mcp';
export const oauthScope = 'email';
export const oauthRole = 'research_mcp_oauth';
export const uuidPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

function httpsOrigin(value) {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && url.href === url.origin + '/') return url.origin;
  } catch {}
  return null;
}

export function mcpConfig(env) {
  const origin = httpsOrigin(env.APP_URL);
  const supabase = httpsOrigin(env.SUPABASE_URL);
  if (!origin || !supabase) return null;
  const resource = origin + '/mcp';
  const clientId = env.MCP_OAUTH_CLIENT_ID;
  const redirect = env.MCP_OAUTH_REDIRECT_URI || '';
  const configured = uuidPattern.test(clientId || '') &&
    /^https:\/\/chatgpt\.com\/connector\/oauth\/[A-Za-z0-9_-]{1,200}$/.test(redirect) &&
    uuidPattern.test(env.RESEARCH_WORKSPACE_ID || '') &&
    Boolean(env.SUPABASE_PUBLISHABLE_KEY && env.MCP_DATABASE_URL);
  return {
    origin, supabase, resource, clientId, configured, redirect,
    issuer: supabase + '/auth/v1',
    metadataUrl: origin + resourceMetadataPath
  };
}

export function jsonPrivate(body, status = 200, headers = {}) {
  return Response.json(body, {
    status,
    headers: {'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers}
  });
}
