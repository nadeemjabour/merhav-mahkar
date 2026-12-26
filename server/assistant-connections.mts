import { mcpConfig, jsonPrivate, uuidPattern } from './mcp-resource.mjs';
import type { SupabaseBucket } from './supabase-bucket.mjs';

export interface ConnectionResult {
  ok?: boolean;
  etag?: string;
  approved?: boolean;
  limited?: boolean;
  project?: string | null;
  state?: 'connect' | 'connecting' | 'connected' | 'reconnect';
  granted?: boolean;
  verifiedAt?: string | null;
  expiresAt?: string | null;
  preferred?: boolean;
  review?: { id: string; changes: object } | null;
}
export type ConnectionEvent = 'status' | 'open' | 'prefer' | 'disconnect' | 'access' | 'verified'
  | 'commit' | 'review' | 'approve' | 'reject';
export type ConnectionQuery = (workspace: string, user: string, client: string,
  op: ConnectionEvent, arg: object) => Promise<ConnectionResult | null>;

export async function manageConnections(request: Request, env: NodeJS.ProcessEnv, workspace: string,
  user: string, query: ConnectionQuery, auth: SupabaseBucket) {
  const settings = mcpConfig(env);
  const unavailable = () => jsonPrivate({error:'connection_unavailable'},503);
  const invalid = () => jsonPrivate({error:'invalid_request'},400);
  if (!settings?.configured || settings.clients.length !== 2) return unavailable();
  const url = new URL(request.url);
  if (url.origin !== settings.origin || url.search || request.method !== 'POST'
    || request.headers.get('origin') !== url.origin
    || !/^application\/json(?:;|$)/i.test(request.headers.get('content-type') || '')) return invalid();
  let data;
  try {
    const text = await request.text();
    if (text.length > 1024) return invalid();
    data = JSON.parse(text);
    if (!data || typeof data.action !== 'string' || !['status','open','disconnect','prefer','approve','reject'].includes(data.action))
      return invalid();
  } catch { return invalid(); }
  const action = data.action;
  if (action !== 'status') {
    const client = settings.clients.find(c => c.name === data.provider);
    if (!client) return invalid();
    const arg: {project?: string|null; id?: string} = {};
    if (action === 'open') {
      if (data.project !== null && (typeof data.project !== 'string' ||
        !/^[a-zA-Z0-9_-]{1,128}$/.test(data.project))) return invalid();
      arg.project = data.project;
    } else if (action === 'disconnect' && data.confirm !== true) return invalid();
    else if (action === 'approve' || action === 'reject') {
      if (typeof data.id !== 'string' || !uuidPattern.test(data.id)) return invalid();
      arg.id = data.id;
    }
    const result = await query(workspace,user,client.id,action,arg);
    if (!result?.ok) return jsonPrivate({error:'stale_selection'},409);
    if (action === 'disconnect') {
      // Block locally first. Never restore access on a failed or delayed upstream revoke.
      const response = await auth.request('/auth/v1/user/oauth/grants?client_id='+client.id,
        {method:'DELETE',signal:AbortSignal.timeout(8000)});
      if (!response.ok) return jsonPrivate({error:'revocation_pending'},502);
    }
    console.info('assistant_management',client.name,action);
  }
  const rows = await Promise.all(settings.clients.map(async client => {
    try {
      const status = await query(workspace,user,client.id,'status',{});
      if (status?.state && ['connect','connecting','reconnect','connected'].includes(status.state)
        && (status.state !== 'connected' || (status.granted && status.verifiedAt &&
          Date.parse(status.expiresAt || '') > Date.now()))) {
        return {provider:client.name,state:status.state,preferred:status.preferred===true,
          granted:status.granted===true,verifiedAt:status.verifiedAt,expiresAt:status.expiresAt,
          review:status.review ?? null};
      }
    } catch { /* Don't reveal database errors. */ }
    return {provider:client.name,state:'failed'};
  }));
  return jsonPrivate({connections:rows});
}
