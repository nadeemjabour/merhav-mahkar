import { randomBytes, timingSafeEqual } from 'node:crypto';
import { escapeHtml } from './auth-page.mjs';
import { chatgptCallbackPattern, isMcpScope, mcpConfig } from './mcp-resource.mjs';

const consentPath = '/oauth/consent';
const loginCookie = 'rw-mcp-login';
const noncePattern = /^[a-f0-9]{64}$/;
const roles = new Set(['viewer', 'editor', 'owner']);

export const validAuthorizationId = (id: unknown): id is string =>
  typeof id === 'string' && /^[A-Za-z0-9_-]{16,128}$/.test(id);

export function mcpConsentConfig(env: NodeJS.ProcessEnv, origin: string) {
  const config = mcpConfig(env);
  if (!config?.configured || config.origin !== origin) return null;
  // An additional ChatGPT connection can share the registered client. Only
  // consent needs a second callback. Token validation keeps one client ID.
  const extra = env.MCP_OAUTH_ADDITIONAL_REDIRECT_URI;
  const chat = config.clients.find((client) => client.name === 'ChatGPT');
  if (chat && extra && extra !== chat.callback.href && chatgptCallbackPattern.test(extra)) {
    config.clients.push({ ...chat, callback: new URL(extra) });
  }
  return config;
}

const continuation = (id: string) => consentPath + '?authorization_id=' + encodeURIComponent(id);
const nonceCookie = (id: string) => 'rw-mcp-consent-' + id;
const setCookie = (
  headers: string[],
  name: string,
  value: string,
  cookiePath: string,
  secure: string,
  age: number,
) =>
  headers.push(
    name +
      '=' +
      encodeURIComponent(value) +
      '; Path=' +
      cookiePath +
      '; HttpOnly; SameSite=Lax' +
      secure +
      '; Max-Age=' +
      age,
  );

export function startConsentLogin(id: string, setCookies: string[], secure: string) {
  setCookie(setCookies, loginCookie, id, '/', secure, 600);
  return redirect('/auth/login');
}

export function takeConsentContinuation(cookies: Map<string, string>, setCookies: string[], secure: string) {
  const id = cookies.get(loginCookie);
  if (id !== undefined) setCookie(setCookies, loginCookie, '', '/', secure, 0);
  return validAuthorizationId(id) ? continuation(id) : '/';
}

const redirect = (location: string) => new Response(null, { status: 303, headers: { Location: location } });

function consentPage(
  {
    heading,
    message,
    form = '',
    callbackOrigin,
  }: { heading: string; message: string; form?: string; callbackOrigin?: string },
  status = 200,
) {
  // Chromium and WebKit apply form-action to the redirect after the form POST.
  const formAction = callbackOrigin ? "'self' " + callbackOrigin : "'none'";
  return new Response(
    `<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(heading)}</title>
<style>
body{font-family:system-ui,sans-serif;margin:0;min-height:100vh;display:grid;place-items:center;background:#f1f5fa;color:#223650}
main{box-sizing:border-box;width:min(92vw,36rem);padding:clamp(1.3rem,5vw,2.5rem);border:1px solid #bdcde2;border-radius:1.25rem;background:#fff}
p{line-height:1.7}form{display:flex;flex-wrap:wrap;gap:.75rem;margin-top:1.5rem}button{font:inherit;font-weight:650;padding:.65rem 1.1rem;border-radius:.55rem;border:1px solid #4e6891;background:white;color:#223650;cursor:pointer}
button[value=approve]{background:#293e68;color:white}button:focus-visible,a:focus-visible{outline:3px solid #ae4f78;outline-offset:3px}
</style><main><h1>${escapeHtml(heading)}</h1><p>${escapeHtml(message)}</p>${form}</main></html>`,
    {
      status,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Security-Policy': `default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action ${formAction}; frame-ancestors 'none'`,
        'Referrer-Policy': 'no-referrer',
      },
    },
  );
}

export const consentUnavailable = (message: string, status: number) =>
  consentPage({ heading: 'החיבור למרחב המחקר לא הושלם', message }, status);

function validateCallback(value: unknown, expected: URL, action?: string | null) {
  if (typeof value !== 'string') return null;
  try {
    const result = new URL(value);
    if (
      result.origin !== expected.origin ||
      result.pathname !== expected.pathname ||
      result.username ||
      result.password ||
      result.hash
    )
      return null;
    const parameters = new Set(result.searchParams.keys());
    if (
      [...parameters].some(
        (key) =>
          !['code', 'state', 'error', 'error_description'].includes(key) ||
          result.searchParams.getAll(key).length !== 1,
      )
    )
      return null;
    if (action === 'approve' && (!result.searchParams.get('code') || parameters.has('error'))) return null;
    if (action === 'deny' && (result.searchParams.get('error') !== 'access_denied' || parameters.has('code')))
      return null;
    return result.href;
  } catch {
    return null;
  }
}

function confirmedNonce(cookie: string | undefined, subject: string, nonce: string | null) {
  if (!noncePattern.test(nonce || '') || !cookie || !cookie.startsWith(subject + ':')) return false;
  const stored = cookie.slice(subject.length + 1);
  return noncePattern.test(stored) && timingSafeEqual(Buffer.from(stored), Buffer.from(nonce!));
}

export async function handleMcpConsent({
  request,
  id,
  config,
  user,
  role,
  token,
  auth,
  cookies,
  setCookies,
  secure,
}: {
  request: Request;
  id: string;
  config: NonNullable<ReturnType<typeof mcpConfig>>;
  user: { id: string };
  role: string;
  token: string;
  cookies: Map<string, string>;
  setCookies: string[];
  secure: string;
  auth: (
    endpoint: string,
    body: object | null,
    token: string,
  ) => Promise<{
    ok: boolean;
    data: {
      redirect_url?: string;
      client?: { id: string };
      authorization_id?: string;
      redirect_uri?: string;
      user?: { id: string };
      scope?: string;
    };
  }>;
}) {
  if (!roles.has(role)) return consentUnavailable('החיבור זמין רק לחוקרים שאושרו למרחב הזה.', 403);
  const decision = request.method === 'POST';
  if (!decision && request.method !== 'GET')
    return new Response(null, { status: 405, headers: { Allow: 'GET, POST' } });
  type Client = (typeof config.clients)[number];
  // Bind a form to its exact destination when one client has two registrations.
  const subject = (client: Client) =>
    config.clients.some((other) => other.id === client.id && other !== client)
      ? user.id + ':' + client.callback.href
      : user.id;
  let submittedClients: Client[] | undefined;
  let action;
  if (decision) {
    if (request.headers.get('content-type')?.split(';', 1)[0] !== 'application/x-www-form-urlencoded') {
      return consentUnavailable('פתחו שוב את בקשת החיבור מתוך העוזר.', 400);
    }
    const body = await request.text();
    if (body.length > 2048) return consentUnavailable('הבקשה גדולה מדי.', 413);
    const fields = new URLSearchParams(body);
    action = fields.get('action');
    submittedClients = config.clients.filter((client) =>
      confirmedNonce(cookies.get(nonceCookie(id)), subject(client), fields.get('nonce')),
    );
    if (
      !['approve', 'deny'].includes(action!) ||
      fields.getAll('action').length !== 1 ||
      fields.getAll('nonce').length !== 1 ||
      !submittedClients.length
    ) {
      return consentUnavailable('פתחו שוב את בקשת החיבור מתוך העוזר.', 403);
    }
  }

  const endpoint = 'oauth/authorizations/' + encodeURIComponent(id);
  const details = await auth(endpoint, null, token);
  if (!details.ok) return consentUnavailable('פתחו בקשת חיבור חדשה מתוך העוזר.', 400);
  const { data } = details;
  if (!decision && data.redirect_url && !data.client) {
    // GoTrue returns only a callback when it reuses previously granted consent.
    for (const client of config.clients) {
      const priorConsent = validateCallback(data.redirect_url, client.callback, 'approve');
      if (priorConsent) return redirect(priorConsent);
    }
  }
  const client = config.clients.find(
    (entry) => entry.id === data.client?.id && entry.callback.href === data.redirect_uri,
  );
  if (
    !client ||
    (submittedClients && !submittedClients.includes(client)) ||
    data.authorization_id !== id ||
    data.user?.id !== user.id ||
    !isMcpScope(data.scope)
  ) {
    return consentUnavailable('בקשת החיבור אינה תואמת להגדרות המרחב.', 403);
  }

  if (!decision) {
    const nonce = randomBytes(32).toString('hex');
    setCookie(setCookies, nonceCookie(id), subject(client) + ':' + nonce, consentPath, secure, 600);
    const message =
      role === 'viewer'
        ? client.name +
          ' מבקש גישת קריאה לפי הרשאת הצפייה שלך במרחב המחקר. הגישה כוללת מחקרים, משימות, פרקים, מקורות, הערות, כלי מחקר, הזדמנויות לפרסום, אבני דרך, פרטי גרסאות קבצים, תוכניות ניתוח ותוצאות שמורות.'
        : client.name +
          ' מבקש לקרוא, ליצור ולעדכן מחקרים ומשימות במרחב הזה לפי הרשאת העריכה שלך. החיבור מאפשר לכתוב ולערוך פרקים, מקורות, הערות, כלי מחקר והזדמנויות לפרסום במחקר הנבחר, לשמור תוכנית ניתוח ולקרוא תוצאות שמורות, אבני דרך ופרטי גרסאות קבצים.';
    const form = `<p>בסיום האישור תועברו אל <bdi>${escapeHtml(client.callback.hostname)}</bdi>.</p>
<form method="post" action="${escapeHtml(continuation(id))}">
<input type="hidden" name="nonce" value="${nonce}">
<button type="submit" name="action" value="approve">אישור החיבור</button>
<button type="submit" name="action" value="deny">ביטול</button></form>`;
    return consentPage({
      heading: 'חיבור ' + client.name + ' למרחב המחקר',
      message,
      form,
      callbackOrigin: client.callback.origin,
    });
  }

  const result = await auth(endpoint + '/consent', { action }, token);
  const callback = result.ok && validateCallback(result.data.redirect_url, client.callback, action);
  if (!callback) return consentUnavailable('פתחו בקשת חיבור חדשה מתוך העוזר.', 400);
  setCookie(setCookies, nonceCookie(id), '', consentPath, secure, 0);
  return redirect(callback);
}
