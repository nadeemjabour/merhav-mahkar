// Generated from routes/mcp.mts by npm run compile.
import mcp from '../mcp-tasks.cjs';
import records from '../app/record-saving.cjs';
import { createMcpDatabase } from '../server/mcp-database.mjs';
import { isMcpScope, jsonPrivate, mcpConfig, oauthRole, oauthScope, uuidPattern, privateAccess, } from '../server/mcp-resource.mjs';
const protocols = ['2025-11-25', '2025-06-18', '2025-03-26', '2026-07-28'];
function tokenFrom(request, config) {
    const header = request.headers.get('Authorization') || '';
    if (header.length > 16000)
        return null;
    const token = /^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/i.exec(header)?.[1];
    if (!token)
        return null;
    try {
        // Claims here only reject unsuitable tokens. Supabase Auth verifies the
        // signature and identity on the original bearer before any data is read.
        const claims = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8'));
        const client = config.clients.find((entry) => entry.id === claims.client_id);
        const audiences = claims.aud;
        if (!client ||
            claims.iss !== config.issuer ||
            !Array.isArray(audiences) ||
            audiences[0] !== 'authenticated' ||
            audiences.length !== 2 ||
            audiences[1] !== config.resource ||
            !isMcpScope(claims.scope) ||
            claims.role !== oauthRole ||
            claims.is_anonymous !== false ||
            typeof claims.sub !== 'string' ||
            !uuidPattern.test(claims.sub) ||
            !Number.isSafeInteger(claims.exp) ||
            claims.exp <= Date.now() / 1000)
            return null;
        return { token, subject: claims.sub, client };
    }
    catch {
        return null;
    }
}
function needsAuthorization(config) {
    const challenge = 'Bearer resource_metadata="' + config.metadataUrl + '", scope="' + oauthScope + '"';
    return jsonPrivate({ error: 'Authentication required' }, 401, { 'WWW-Authenticate': challenge });
}
function stateStorage(database, workspaceId, userId) {
    return {
        async readState() {
            const object = await database.readState(workspaceId, userId);
            if (!uuidPattern.test(object?.etag || ''))
                throw Error('Workspace state is unavailable');
            const state = object.state;
            for (const field of ['papers', 'tasks', 'chapters', 'activity']) {
                if (!Array.isArray(state?.[field]))
                    throw Error('Workspace data is invalid');
            }
            return { s: state, etag: object.etag };
        },
        async writeState(state, etag) {
            state.rev = (state.rev || 0) + 1;
            if (!uuidPattern.test(etag || ''))
                throw Error('Workspace state version is invalid');
            const result = await database.writeState(workspaceId, userId, etag, state);
            if (!result) {
                const error = new Error('Another update saved first');
                error.code = 'STATE_CONFLICT';
                throw error;
            }
            if (!uuidPattern.test(result.etag || ''))
                throw Error('Workspace state save could not be confirmed');
            return state;
        },
    };
}
export function createVercelMcpHandler({ env = process.env, fetcher = fetch, database, } = {}) {
    return async function handle(request) {
        const config = mcpConfig(env);
        if (!config || new URL(request.url).origin !== config.origin)
            return jsonPrivate({ error: 'Not found' }, 404);
        const origin = request.headers.get('Origin');
        if (origin &&
            origin !== config.origin &&
            !config.clients.some((client) => origin === client.callback.origin)) {
            return jsonPrivate({ error: 'Origin not allowed' }, 403);
        }
        if (request.method !== 'POST')
            return jsonPrivate({ error: 'Use POST for MCP' }, 405, { Allow: 'POST' });
        if (!config.configured)
            return jsonPrivate({ error: 'MCP login is not configured' }, 503);
        const credential = tokenFrom(request, config);
        if (!credential)
            return needsAuthorization(config);
        if (origin && origin !== config.origin && origin !== credential.client.callback.origin) {
            return jsonPrivate({ error: 'Origin not allowed for this OAuth client' }, 403);
        }
        try {
            const verification = await fetcher(config.issuer + '/user', {
                cache: 'no-store',
                redirect: 'error',
                headers: {
                    apikey: env.SUPABASE_PUBLISHABLE_KEY,
                    Authorization: 'Bearer ' + credential.token,
                },
            });
            if ([400, 401, 403, 404].includes(verification.status))
                return needsAuthorization(config);
            if (!verification.ok)
                return jsonPrivate({ error: 'Authentication service temporarily unavailable' }, 503);
            const user = (await verification.json());
            if (user.id !== credential.subject || user.is_anonymous || !user.email_confirmed_at) {
                return needsAuthorization(config);
            }
            database ??= createMcpDatabase(env);
            const site = env.RESEARCH_WORKSPACE_ID;
            const access = privateAccess(await database.resolveWorkspace(site, user.id), site, user.id, true);
            if (!access)
                return jsonPrivate({ error: 'Workspace access required' }, 403);
            const { workspaceId, role } = access;
            const principal = { id: user.id, email: '', canWrite: role !== 'viewer' };
            return await mcp.dispatchMcp(request, principal, {
                ...stateStorage(database, workspaceId, user.id),
                saveRecord: records.saveRecord,
                protocols,
                oauthScope,
                workspaceOrigin: config.origin,
            });
        }
        catch {
            return jsonPrivate({ error: 'MCP service temporarily unavailable' }, 503);
        }
    };
}
export default { fetch: createVercelMcpHandler() };
