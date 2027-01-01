// Generated from routes/workspace.mts by npm run compile.
import { primaryOrigin, primaryTarget, isPrimary, primaryMembership, privateAssignments, assistantsReady } from '../server/primary-profile.mjs';
import { manageConnections } from '../server/assistant-connections.mjs';
import { createMcpDatabase } from '../server/mcp-database.mjs';
import { randomBytes, createHash } from 'node:crypto';
import { privateAccess, uuidPattern } from '../server/mcp-resource.mjs';
import { SupabaseBucket } from '../server/supabase-bucket.mjs';
import { authPage, escapeHtml } from '../server/auth-page.mjs';
import { clearEmailLink, isEmailLink, onTestSite, signInByEmail } from '../server/email-link.mjs';
import { forgotPath, isRecoveryRoute, passwordRecovery } from '../server/password-recovery.mjs';
import { consentUnavailable, handleMcpConsent, mcpConsentConfig, startConsentLogin, takeConsentContinuation, validAuthorizationId, } from '../server/mcp-consent.mjs';
const json = (data, status = 200) => Response.json(data, { status });
// Only compare for equality. A role change also invalidates the browser's view.
function stateVersion(scope, role, etag) {
    if (typeof etag !== 'string' || !uuidPattern.test(etag))
        return null;
    return createHash('sha256').update(JSON.stringify(['state-version', scope, role, etag])).digest('base64url');
}
export function createHandler({ env = process.env, fetcher = fetch, loadWorker = () => import('../dist/server/workspace.mjs'), authorizeOnly = false, discoverWorkspace = false, connectDatabase = createMcpDatabase, } = {}) {
    let consentDatabase;
    return async function handle(request) {
        const url = new URL(request.url);
        // A Vercel document rewrite can pass the function destination as the request URL.
        // The workspace API uses POST for mutations. A browser document GET is the homepage.
        if (url.pathname === '/api/workspace' &&
            request.method === 'GET' &&
            (request.headers.get('accept') || '').includes('text/html')) {
            url.pathname = '/';
            request = new Request(url, request);
        }
        const path = url.pathname;
        const consent = path === '/oauth/consent';
        const connections = path === '/api/assistant-connections';
        const versionCheck = path === '/api/state-version';
        const expectedVersion = path === '/api/state' ? request.headers.get('X-Research-If-Version') : null;
        const backgroundRead = versionCheck || expectedVersion !== null;
        const primary = !authorizeOnly && isPrimary(env, url.origin);
        const testSite = !authorizeOnly && onTestSite(env, url.origin);
        const enhanced = primary || testSite;
        const opening = testSite && path === '/' && request.method === 'GET';
        const firstRead = testSite && path === '/api/state' && request.headers.get('X-Research-Startup') === '1';
        if (!authorizeOnly && (primaryTarget(env) || url.origin === primaryOrigin) && !primary) {
            // Never forward a query string, recovery material or authorization to an alias.
            return new Response(null, { status: 404, headers: { 'Cache-Control': 'private, no-store' } });
        }
        const cookies = new Map((request.headers.get('cookie') || '')
            .split(';')
            .map((s) => s.trim().split(/=(.*)/s))
            .filter((x) => x[0])
            .map(([k, v]) => [k, decodeURIComponent(v || '')]));
        const emailRoute = isEmailLink(url, request.method, cookies);
        const recoveryRoute = isRecoveryRoute(url, request, cookies);
        const setCookies = [];
        const secure = url.protocol === 'https:' ? '; Secure' : '';
        const setSession = (session) => {
            for (const [name, value, age] of [
                ['rw-access', session?.access_token, session?.expires_in || 3600],
                ['rw-refresh', session?.refresh_token, 2592000],
            ])
                setCookies.push(name +
                    '=' +
                    encodeURIComponent(value || '') +
                    '; Path=/; HttpOnly; SameSite=Lax' +
                    secure +
                    '; Max-Age=' +
                    (value ? age : 0));
        };
        const setOAuthCookie = (flow, verifier = '') => {
            setCookies.push('rw-oauth-' +
                flow +
                '=' +
                verifier +
                '; Path=/auth/callback; HttpOnly; SameSite=Lax' +
                secure +
                '; Max-Age=' +
                (verifier ? 600 : 0));
        };
        const finish = (r) => {
            const headers = new Headers(r.headers);
            headers.set('Cache-Control', 'private, no-store');
            headers.set('X-Content-Type-Options', 'nosniff');
            headers.set('Referrer-Policy', recoveryRoute || emailRoute ? 'no-referrer' : 'same-origin');
            headers.set('X-Frame-Options', 'DENY');
            for (const cookie of setCookies)
                headers.append('Set-Cookie', cookie);
            return new Response(r.body, { status: r.status, headers });
        };
        const googleOnly = env.GOOGLE_SIGN_IN_ONLY === 'true';
        const allowRecovery = !googleOnly && !authorizeOnly && url.protocol === 'https:' &&
            env.APP_URL?.replace(/\/$/, '') === url.origin;
        const allowEmailLink = allowRecovery && enhanced;
        const page = (options) => new Response(authPage({
            ...options, googleOnly, allowRecovery, allowEmailLink, calendarDesign: enhanced,
            atlasLogin: enhanced && allowEmailLink,
            showDemo: testSite,
        }), {
            headers: { 'Content-Type': 'text/html; charset=utf-8' },
        });
        try {
            if (connections && (!primary || !assistantsReady(env) || request.method !== 'POST'))
                return finish(json({ error: 'Not found' }, 404));
            if (opening && url.search === '?demo=1') {
                // An opaque, credential-free document. Only the public UI assets can load.
                const bundle = await import('../dist/server/startup.mjs');
                const boot = `<script>
          for (const key of ['localStorage','sessionStorage']) {
            const entries = new Map();
            Object.defineProperty(window,key,{value:{
              get length(){return entries.size},key:i=>Array.from(entries.keys())[i]??null,
              getItem:k=>entries.get(k)??null,setItem:(k,v)=>entries.set(k,String(v)),
              removeItem:k=>entries.delete(k),clear:()=>entries.clear()
            }});
          }
          document.addEventListener('click',event=>{
            if(event.target.closest?.('[data-workspace-logout]')){
              event.stopImmediatePropagation();location.replace('/auth/login');
            }
          },true);
          const demoState={rev:1,papers:[{id:'sample',title:'מחקר לדוגמה · סביבת בדיקה',code:'TEST',language:'עברית',status:'תכנון'}],
            chapters:[],tasks:[],notes:[],files:[],tools:[],sources:[],opportunities:[],submissions:[],activity:[],drafts:[],requirements:[],analyses:[],legacySnapshots:[]};
          window.fetch=async(input,init)=>{
            const path=new URL(typeof input==='string'?input:input.url,location.href).pathname;
            if((init?.method||'GET')==='GET' && path==='/api/state')return Response.json(demoState);
            return Response.json({error:'סביבת הדגמה לקריאה בלבד'},{status:403});
          };
        </script>`;
                const html = bundle.html.replace('__PAGE_SCOPE__', 'd'.repeat(43))
                    .replace('<script', () => boot + '<script')
                    .replace('<body>', () => `<style media="screen">${bundle.agendaStyle}</style><body data-calendar-design>`)
                    .replace('<!-- signed-in-account -->', '<span>סביבת הדגמה · קריאה בלבד</span>');
                const assets = url.origin + '/startup/';
                return finish(new Response(html, { headers: {
                        'Content-Type': 'text/html; charset=utf-8',
                        'Content-Security-Policy': `sandbox allow-scripts; default-src 'none'; script-src 'unsafe-inline' ${assets}; style-src 'unsafe-inline' ${assets}; img-src data: ${assets}; connect-src 'none'; form-action 'none'; base-uri 'none'`
                    } }));
            }
            if (opening && request.headers.has('Origin') && request.headers.get('Origin') !== url.origin)
                return finish(json({ error: 'מקור בקשה לא מורשה' }, 403));
            if (backgroundRead || firstRead) {
                if (!enhanced)
                    return finish(json({ error: 'Not found' }, 404));
                if (request.method !== 'GET')
                    return finish(new Response(null, { status: 405, headers: { Allow: 'GET' } }));
                if (url.search || (firstRead && backgroundRead) || (expectedVersion !== null && !/^[\w-]{43}$/.test(expectedVersion)))
                    return finish(json({ error: 'Invalid request' }, 400));
                const origin = request.headers.get('Origin');
                const source = request.headers.get('Sec-Fetch-Site');
                if ((origin !== null && origin !== url.origin) || (source !== null && source !== 'same-origin'))
                    return finish(json({ error: 'מקור בקשה לא מורשה' }, 403));
            }
            if (!['GET', 'HEAD', 'POST'].includes(request.method))
                return finish(json({ error: 'Method not allowed' }, 405));
            if (request.method === 'POST' && request.headers.get('origin') !== url.origin)
                return finish(json({ error: 'מקור בקשה לא מורשה' }, 403));
            if ((path === '/auth/login' || path === '/auth/signup') && request.method !== 'POST') {
                const outcome = url.searchParams.get('auth');
                const notice = allowEmailLink && outcome === 'link-invalid' ? 'linkInvalid' :
                    outcome === 'google-failed'
                        ? 'googleFailed'
                        : outcome === 'google-cancelled'
                            ? 'googleCancelled'
                            : '';
                return finish(page({ entrance: false, notice }));
            }
            const { SUPABASE_URL: base, SUPABASE_PUBLISHABLE_KEY: key, RESEARCH_WORKSPACE_ID: configuredWorkspace, } = env;
            if (!base || !key || (configuredWorkspace ? !uuidPattern.test(configuredWorkspace)
                : !(authorizeOnly && discoverWorkspace)))
                return finish(json({ error: 'חיבור המרחב עדיין לא הוגדר' }, 503));
            if (emailRoute) {
                if (!allowEmailLink)
                    return finish(json({ error: 'service' }, 404));
                return finish(await signInByEmail({
                    request, url, key, env, fetcher, cookies, setCookies, setSession,
                    resume: () => takeConsentContinuation(cookies, setCookies, secure),
                }));
            }
            if (recoveryRoute) {
                if (!allowRecovery)
                    return finish(json({ error: 'service' }, 403));
                const result = await passwordRecovery({
                    request, url, base, key, fetcher, cookies, setCookies, page,
                    clearSession: () => {
                        takeConsentContinuation(cookies, setCookies, secure);
                        setSession(null);
                    },
                });
                if (allowEmailLink && path === forgotPath && request.method === 'POST' && result.ok)
                    clearEmailLink(cookies, setCookies);
                return finish(result);
            }
            let consentConfig, consentId;
            if (consent) {
                consentConfig = mcpConsentConfig(env, url.origin);
                if (!consentConfig || !configuredWorkspace || authorizeOnly)
                    return finish(consentUnavailable('החיבור למרחב עדיין לא הוגדר.', 503));
                if (!['GET', 'POST'].includes(request.method))
                    return finish(new Response(null, { status: 405, headers: { Allow: 'GET, POST' } }));
                consentId = url.searchParams.get('authorization_id');
                if (!validAuthorizationId(consentId) || url.searchParams.getAll('authorization_id').length !== 1) {
                    return finish(consentUnavailable('פתחו בקשת חיבור חדשה מתוך העוזר.', 400));
                }
            }
            const auth = async (endpoint, body, token, signal) => {
                const r = await fetcher(base + '/auth/v1/' + endpoint, {
                    signal,
                    cache: 'no-store',
                    redirect: 'error',
                    method: body ? 'POST' : 'GET',
                    headers: {
                        apikey: key,
                        ...(token ? { Authorization: 'Bearer ' + token } : {}),
                        ...(body ? { 'Content-Type': 'application/json' } : {}),
                    },
                    ...(body ? { body: JSON.stringify(body) } : {}),
                });
                const data = (await r.json().catch(() => ({})));
                signal?.throwIfAborted();
                return { ok: r.ok, status: r.status, data };
            };
            if (path === '/auth/google') {
                if (request.method !== 'POST')
                    return finish(json({ error: 'Method not allowed' }, 405));
                const response = await fetcher(base + '/auth/v1/settings', { headers: { apikey: key } });
                const settings = (await response.json());
                if (!response.ok)
                    throw Error('Google configuration unavailable');
                if (!settings.external?.google)
                    return finish(json({ error: 'החיבור ל־Google ממתין להפעלה בידי בעל המרחב.' }, 409));
                const flow = randomBytes(16).toString('hex');
                const verifier = randomBytes(32).toString('base64url');
                const callback = new URL('/auth/callback', url.origin);
                callback.searchParams.set('flow', flow);
                const authorize = new URL(base + '/auth/v1/authorize');
                authorize.searchParams.set('provider', 'google');
                authorize.searchParams.set('redirect_to', callback.href);
                authorize.searchParams.set('code_challenge', createHash('sha256').update(verifier).digest('base64url'));
                authorize.searchParams.set('code_challenge_method', 's256');
                setOAuthCookie(flow, verifier);
                return finish(json({ redirect: authorize.href }));
            }
            if (path === '/auth/callback') {
                if (request.method !== 'GET')
                    return finish(json({ error: 'Method not allowed' }, 405));
                const flow = url.searchParams.get('flow') || '';
                const validFlow = /^[a-f0-9]{32}$/.test(flow);
                const verifier = validFlow ? cookies.get('rw-oauth-' + flow) || '' : '';
                if (validFlow)
                    setOAuthCookie(flow);
                const failure = (reason) => finish(new Response(null, { status: 303, headers: { Location: '/auth/login?auth=' + reason } }));
                const providerError = url.searchParams.get('error');
                if (providerError)
                    return failure(providerError === 'access_denied' ? 'google-cancelled' : 'google-failed');
                const code = url.searchParams.get('code') || '';
                if (!validFlow || !/^[A-Za-z0-9_-]{43,128}$/.test(verifier) || !code || code.length > 2048)
                    return failure('google-failed');
                const exchanged = await auth('token?grant_type=pkce', {
                    auth_code: code,
                    code_verifier: verifier,
                }).catch(() => null);
                if (!exchanged?.ok || !exchanged.data.access_token || !exchanged.data.refresh_token)
                    return failure('google-failed');
                setSession(exchanged.data);
                return finish(new Response(null, {
                    status: 303,
                    headers: { Location: takeConsentContinuation(cookies, setCookies, secure) },
                }));
            }
            if (path === '/auth/login' || path === '/auth/signup') {
                if (googleOnly)
                    return finish(json({ error: 'הכניסה למרחב זמינה באמצעות Google בלבד.' }, 403));
                const text = await request.text();
                if (text.length > 10000)
                    return finish(json({ error: 'הבקשה גדולה מדי' }, 413));
                const b = JSON.parse(text), email = String(b.email || '')
                    .trim()
                    .toLowerCase(), password = String(b.password || '');
                if (!email.includes('@') || password.length < 8)
                    return finish(json({ error: 'יש להזין דוא״ל וסיסמה באורך 8 תווים לפחות' }, 400));
                const signup = path === '/auth/signup';
                // Signup remains subject to Supabase email confirmation. Only a confirmed,
                // preapproved address may subsequently claim a workspace membership.
                const r = await auth(signup
                    ? 'signup?redirect_to=' + encodeURIComponent((env.APP_URL || url.origin) + '/auth/confirmed')
                    : 'token?grant_type=password', { email, password });
                if (!r.ok)
                    return finish(json({
                        error: r.status === 429
                            ? 'בוצעו ניסיונות רבים. נסו שוב בעוד מספר דקות.'
                            : signup
                                ? 'לא ניתן ליצור חשבון כרגע. בדקו את הכתובת והסיסמה.'
                                : 'הכניסה לא הצליחה. בדקו את הפרטים ואמתו את כתובת הדוא״ל.',
                    }, r.status === 429 ? 429 : 400));
                if (r.data.access_token) {
                    setSession(r.data);
                    return finish(json({ redirect: takeConsentContinuation(cookies, setCookies, secure) }));
                }
                return finish(json({ message: 'בדקו את הדוא״ל, אשרו את הכתובת, ואז חזרו לכאן לכניסה.' }));
            }
            if (path === '/auth/confirmed')
                return finish(page({ confirmed: true }));
            if (path === '/auth/logout') {
                if (request.method !== 'POST')
                    return finish(json({ error: 'Method not allowed' }, 405));
                if (cookies.get('rw-access'))
                    await auth('logout?scope=local', {}, cookies.get('rw-access'));
                takeConsentContinuation(cookies, setCookies, secure);
                setSession(null);
                return finish(json({ redirect: '/auth/login' }));
            }
            const startup = opening || firstRead;
            const privateMembership = async (accessToken, signal) => {
                const client = new SupabaseBucket({ url: base, key, token: accessToken, fetcher });
                const result = await client.request('/rest/v1/rpc/current_private_workspace', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ p_site: configuredWorkspace || null }), signal,
                });
                if (!result.ok)
                    return null;
                return result.json();
            };
            // Both checks independently authenticate this exact bearer. The RPC only
            // returns the caller's assignment. Never read storage until both match.
            let assignment;
            const identify = async (accessToken) => {
                if (!startup)
                    return auth('user', null, accessToken);
                const controller = new AbortController();
                const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(5000)]);
                const user = auth('user', null, accessToken, signal);
                assignment = privateMembership(accessToken, signal).catch(() => null);
                let verified = false;
                try {
                    const result = await user;
                    if (result.ok && result.data.id) {
                        verified = true;
                        return result;
                    }
                    // A provider outage is not proof a saved session was revoked.
                    if (![400, 401, 403].includes(result.status))
                        throw Error('Identity unavailable');
                    return result;
                }
                finally {
                    // A refreshed credential must get its own lookup, even for the same user.
                    if (!verified) {
                        controller.abort();
                        assignment = undefined;
                    }
                }
            };
            const unavailable = () => finish(opening ? page({ notice: 'retry' }) : json({ error: 'service' }, 503));
            let token = cookies.get('rw-access');
            let identity;
            try {
                identity = token ? await identify(token) : null;
                // A background version read must never rotate cookies in another tab's session.
                if (!backgroundRead && !identity?.ok && cookies.get('rw-refresh')) {
                    const refreshed = await auth('token?grant_type=refresh_token', {
                        refresh_token: cookies.get('rw-refresh'),
                    }, undefined, startup ? AbortSignal.timeout(8000) : undefined);
                    if (refreshed.ok && refreshed.data.access_token) {
                        setSession(refreshed.data);
                        token = refreshed.data.access_token;
                        identity = await identify(token);
                    }
                    else if (startup && ![400, 401, 403].includes(refreshed.status)) {
                        return unavailable();
                    }
                    else
                        setSession(null);
                }
            }
            catch (error) {
                if (startup)
                    return unavailable();
                throw error;
            }
            if (!identity?.ok) {
                if (consent)
                    return finish(request.method === 'GET'
                        ? startConsentLogin(consentId, setCookies, secure)
                        : consentUnavailable('התחברו למרחב המחקר והתחילו את החיבור מחדש מתוך העוזר.', 401));
                return finish(path === '/' ? page() : json({ error: 'יש להתחבר למרחב המחקר מחדש' }, 401));
            }
            const userId = identity.data.id;
            // The local SQLite store is a single person's folder, even on a shared device.
            if (authorizeOnly && (!userId || userId !== env.RESEARCH_LOCAL_USER_ID))
                return finish(path === '/' ? page({ pending: true, email: identity.data.email })
                    : json({ error: 'אין לחשבון זה הרשאה למרחב' }, 403));
            let rows;
            if (primary && !privateAssignments(env)) {
                const client = new SupabaseBucket({ url: base, key, token: token, fetcher });
                rows = await primaryMembership(client, env, configuredWorkspace, identity.data);
            }
            else {
                rows = await (assignment ?? privateMembership(token));
            }
            if (primary && (consent || connections)) {
                const web = privateAccess(rows, configuredWorkspace, userId, privateAssignments(env));
                if (web) {
                    consentDatabase ??= connectDatabase(env);
                    const allowed = await consentDatabase.resolveWorkspace(configuredWorkspace, userId);
                    const verified = privateAccess(allowed, configuredWorkspace, userId, true);
                    rows = verified?.role === web.role && verified.workspaceId === web.workspaceId ? allowed : [];
                }
                else
                    rows = [];
            }
            if (!Array.isArray(rows) || rows.length > 1)
                return finish(json({ error: 'בדיקת ההרשאה נכשלה' }, 503));
            const access = privateAccess(rows, configuredWorkspace || undefined, userId, consent);
            if (consent) {
                return finish(await handleMcpConsent({
                    request,
                    id: consentId,
                    config: consentConfig,
                    user: identity.data,
                    role: access?.role ?? '',
                    token: token,
                    auth,
                    cookies,
                    setCookies,
                    secure,
                }));
            }
            if (!access)
                return finish(path === '/'
                    ? page({ pending: true, email: identity.data.email })
                    : json({ error: 'אין לחשבון זה הרשאה למרחב' }, 403));
            if (!connections && request.method === 'POST' && access.role === 'viewer')
                return finish(json({ error: 'לחשבון זה הרשאת צפייה בלבד' }, 403));
            // Migration endpoints and the old Sites-specific MCP are not public APIs.
            if (path === '/mcp' || path.startsWith('/api/migration/'))
                return finish(json({ error: 'Not found' }, 404));
            const workspace = access.workspaceId;
            const writingDraftScope = createHash('sha256').update(workspace + ':' + userId).digest('base64url');
            const pageScope = request.headers.get('X-Research-Scope');
            const requireScope = backgroundRead || firstRead || pageScope !== null || request.method === 'POST';
            if (!authorizeOnly && requireScope && pageScope !== writingDraftScope) {
                const response = json({ error: 'החשבון השתנה. יש לפתוח את המרחב מחדש.' }, 409);
                response.headers.set('X-Research-Account-Changed', '1');
                return finish(response);
            }
            if (connections) {
                if (!consentDatabase)
                    return unavailable();
                return finish(await manageConnections(request, env, workspace, userId, consentDatabase.connection, new SupabaseBucket({ url: base, key, token: token, fetcher })));
            }
            // Scope the attribution to this workspace and keep it separate from the writing draft key.
            const approvalAccount = createHash('sha256')
                .update(JSON.stringify(['q0-approval', workspace, identity.data.id])).digest('base64url');
            if (path === '/api/health' || authorizeOnly) {
                const response = json({ ok: true, storage: 'Supabase', private: true });
                if (authorizeOnly && (path === '/' || path === '/api/workspace' || path === '/api/qualitative-interviews' || path === '/api/qualitative-coding' || path === '/api/qualitative-categories' || path === '/api/qualitative-themes' || path === '/api/qualitative-reports'))
                    response.headers.set('X-Q0-Account-Ref', approvalAccount);
                if (authorizeOnly && path === '/')
                    response.headers.set('X-Writing-Draft-Scope', writingDraftScope);
                return finish(response);
            }
            const bucket = new SupabaseBucket({ url: base, key, token: token, workspace, fetcher });
            if (versionCheck) {
                // This path must never fall through to the full state loader, even on failure.
                const etag = await bucket.workspaceStateVersion().catch(() => null);
                const version = stateVersion(writingDraftScope, access.role, etag);
                return finish(version ? json({ version }) : json({ error: 'version_unavailable' }, 503));
            }
            // Prevent a failed initialization from silently presenting an empty workspace.
            const initialState = path === '/' ? undefined : await bucket.get('state.json', firstRead ? AbortSignal.timeout(25000) : undefined);
            const stateReady = path === '/' ? await bucket.hasWorkspaceState(opening ? AbortSignal.timeout(5000) : undefined) : Boolean(initialState);
            if (!stateReady)
                return finish(json({ error: 'נתוני המרחב טרם הוכנו. אין צורך להעלות את הקבצים מחדש.' }, 503));
            const snapshotVersion = enhanced && path === '/api/state' && request.method === 'GET' && pageScope
                ? stateVersion(writingDraftScope, access.role, initialState?.etag) : null;
            // Another save or role change between the two reads invalidates the probe.
            if (expectedVersion !== null && snapshotVersion !== expectedVersion)
                return finish(json({ error: 'version_changed' }, 412));
            // The small test template does not evaluate the Worker and its export
            // libraries on the critical path to the first byte of the document.
            const bundle = opening ? await import('../dist/server/startup.mjs') : await loadWorker();
            if ('html' in bundle && !bundle.html.includes('__PAGE_SCOPE__'))
                return finish(json({ error: 'service' }, 503));
            let response = 'html' in bundle
                ? new Response(bundle.html.replace('__PAGE_SCOPE__', writingDraftScope), {
                    headers: { 'Content-Type': 'text/html; charset=utf-8' },
                })
                : await bundle.default.fetch(request, {
                    BUCKET: bucket,
                    OPENAI_API_KEY: env.OPENAI_API_KEY,
                    INITIAL_WORKSPACE_STATE: initialState ?? undefined,
                    INCLUDE_INTERVIEW_COUNTS: firstRead || (testSite && expectedVersion !== null &&
                        request.headers.get('X-Research-Progress') === '1'),
                    Q0_ACCOUNT_REF: approvalAccount,
                });
            if (snapshotVersion && response.ok)
                response.headers.set('X-Research-State-Version', snapshotVersion);
            if (path === '/' && response.ok) {
                const account = `<details class="studio-account" data-private-workspace${primary && assistantsReady(env) ? ' data-assistant-connections' : ''} data-writing-draft-scope="${writingDraftScope}" data-q0-account="${approvalAccount}"><summary data-ui-aria="החשבון שלי" aria-label="החשבון שלי"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg></summary><div><bdi>${escapeHtml(identity.data.email)}</bdi><button type="button" data-ui-text="יציאה" data-workspace-logout onclick="signOut()">יציאה</button></div></details>`;
                let html = (await response.text()).replace('<!-- signed-in-account -->', () => account);
                if (enhanced && 'agendaStyle' in bundle && typeof bundle.agendaStyle === 'string') {
                    html = html.replace('<body>', () => `<style id="agenda-studio" media="screen">${bundle.agendaStyle}</style><body data-calendar-design>`);
                }
                response = new Response(html, { headers: response.headers });
            }
            return finish(response);
        }
        catch (error) {
            console.error('Workspace request failed:', error.name);
            return finish(json({ error: 'הבקשה לא הושלמה. הנתונים השמורים לא נמחקו; נסו שוב.' }, 500));
        }
    };
}
export default { fetch: createHandler() };
