// Generated from routes/mcp-resource.mts by npm run compile.
import { primaryTarget, primaryOrigin, isPrimary } from '../server/primary-profile.mjs';
import { jsonPrivate, mcpConfig, oauthScope } from '../server/mcp-resource.mjs';
export function createMcpMetadataHandler(env = process.env) {
    return function handle(request) {
        const config = mcpConfig(env);
        if (!config || new URL(request.url).origin !== config.origin ||
            ((config.origin === primaryOrigin || primaryTarget(env)) && !isPrimary(env, config.origin))) {
            return jsonPrivate({ error: 'Not found' }, 404);
        }
        if (request.method !== 'GET')
            return jsonPrivate({ error: 'Method not allowed' }, 405, { Allow: 'GET' });
        return jsonPrivate({
            resource: config.resource,
            authorization_servers: [config.issuer],
            scopes_supported: [oauthScope],
            bearer_methods_supported: ['header'],
        });
    };
}
export default { fetch: createMcpMetadataHandler() };
