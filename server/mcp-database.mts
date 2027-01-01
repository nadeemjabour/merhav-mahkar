import type { ResearchState } from '../contracts/mcp.js';
import pg from 'pg';
import type { ConnectionQuery, ConnectionResult } from './assistant-connections.mjs';
import { assigned, primaryTarget, privateAssignments, isPrimary, primaryOrigin } from './primary-profile.mjs';

export function createMcpDatabase(env: NodeJS.ProcessEnv) {
  const url = new URL(env.MCP_DATABASE_URL!);
  const user = decodeURIComponent(url.username);
  if (
    !['postgres:', 'postgresql:'].includes(url.protocol) ||
    !url.hostname ||
    !url.password ||
    !/^research_mcp_vercel(?:\.[a-z0-9]+)?$/.test(user) ||
    url.pathname !== '/postgres'
  ) {
    throw Error('Expected a dedicated MCP database connection');
  }
  // Parse the connection fields explicitly so query parameters cannot downgrade TLS.
  const pool = new pg.Pool({
    user,
    password: decodeURIComponent(url.password),
    host: url.hostname,
    port: Number(url.port || 5432),
    database: 'postgres',
    ssl: { rejectUnauthorized: true, ...(env.MCP_DATABASE_CA ? { ca: env.MCP_DATABASE_CA } : {}) },
    max: 2,
    connectionTimeoutMillis: 5000,
    query_timeout: 10000,
    allowExitOnIdle: true,
  });
  pool.on('error', () => {});
  return mcpQueries(pool, env);
}

export function mcpQueries(pool: Pick<InstanceType<typeof pg.Pool>, 'query'>, env: NodeJS.ProcessEnv = {}) {
  const value = async <T,>(query: string, params: string[]): Promise<T | null> =>
    (await pool.query<{ value: T }>(query, params)).rows[0]?.value ?? null;
  const restricted = (workspace: string,user: string) => primaryTarget(env) &&
    !privateAssignments(env) && !assigned(env,workspace,user);
  const connection: ConnectionQuery = async (workspace,user,client,op,arg) => {
    if (!isPrimary(env,primaryOrigin) || restricted(workspace,user)) return null;
    return value<ConnectionResult>(
      'select research_mcp.assistant_connection($1::uuid,$2::uuid,$3::uuid,$4::text,$5::jsonb) as value',
      [workspace,user,client,op,JSON.stringify(arg)]);
  };
  return {
    connection,
    resolveWorkspace: async (siteId: string, userId: string) => {
      if (primaryTarget(env) && !privateAssignments(env)) {
        if (!assigned(env, siteId, userId)) return [];
        const role = await value<string>('select research_mcp.membership($1::uuid,$2::uuid) as value',
          [siteId, userId]);
        return role && ['owner','editor','viewer'].includes(role) ? [
          { site_id: siteId, workspace_id: siteId, user_id: userId, role, mcp_enabled: true },
        ] : [];
      }
      return (await pool.query('select * from research_mcp.resolve_workspace($1::uuid,$2::uuid)', [siteId, userId])).rows;
    },
    readState: (workspaceId: string, userId: string) =>
      restricted(workspaceId,userId) ? Promise.resolve(null) :
      value<{ etag: string; state: ResearchState }>(
        'select research_mcp.read_state($1::uuid,$2::uuid) as value',
        [workspaceId, userId],
      ),
    writeState: (workspaceId: string, userId: string, etag: string, state: ResearchState) =>
      restricted(workspaceId,userId) ? Promise.resolve(null) :
      value<{ etag: string }>(
        'select research_mcp.write_state($1::uuid,$2::uuid,$3::uuid,$4::jsonb) as value',
        [workspaceId, userId, etag, JSON.stringify(state)],
      ),
  };
}
