import { isPrimary } from './primary-profile.mjs';
import { createHash, randomBytes } from 'node:crypto';

const site = 'https://merhav-mahkar-nadeem-test.vercel.app';
const providerOrigin = 'https://yfbtzjdpnmsiazrvdsqx.supabase.co';

const project = 'prj_zcSVbwcYM7TAQV5fTt7P9DNysXjE';
const bindingName = '__Host-rw-email-link';
const path = '/auth/email-link';
const hash = (s: string) => createHash('sha256').update(s).digest('base64url');
const fail = (error: string, status: number) => Response.json({ error }, { status });
const redirect = (location: string) => new Response(null, {
  status: 303, headers: { Location: location, 'Referrer-Policy': 'no-referrer' },
});
const invalid = () => redirect('/auth/login?auth=link-invalid');
const boundPattern = /^[\w-]{43}\.[\w-]{43}$/;
const cookie = (value = '') => bindingName + '=' + value +
  '; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=' + (value ? 900 : 0);

// A fresh password reset owns the provider's root-path callback from now on.
export function clearEmailLink(cookies: Map<string, string>, setCookies: string[]) {
  if (cookies.has(bindingName)) setCookies.push(cookie());
}

export function onTestSite(env: NodeJS.ProcessEnv, origin: string) {
  return origin === site && env.APP_URL?.replace(/\/$/, '') === site &&
    env.SUPABASE_URL === providerOrigin &&
    (!env.VERCEL_PROJECT_ID || env.VERCEL_PROJECT_ID === project);
}

export function isEmailLink(url: URL, method: string, cookies: Map<string, string>) {
  if (url.pathname === path) return true;
  // Some Supabase projects restrict redirect_to to their site URL. Do not
  // intercept recovery, Google or signup callbacks with no pending link.
  return method === 'GET' && cookies.has(bindingName) &&
    ['/', '/auth/confirmed'].includes(url.pathname) &&
    ['code', 'error', 'error_code'].some(k => url.searchParams.has(k));
}

interface Session { id: string; access_token: string; refresh_token: string; expires_in: number }
interface Context {
  env: NodeJS.ProcessEnv;
  request: Request; url: URL; key: string; fetcher: typeof fetch;
  cookies: Map<string, string>; setCookies: string[];
  setSession: (session: Session) => void; resume: () => string;
}

export async function signInByEmail(ctx: Context) {
  const {request, url, key, fetcher, cookies, setCookies} = ctx;
  if (!onTestSite(ctx.env, url.origin) && !isPrimary(ctx.env, url.origin)) return fail('service', 404);
  const site = url.origin;
  const issuer = ctx.env.SUPABASE_URL + '/auth/v1';
  const binding = cookies.get(bindingName) || '';
  const provider = (route: string, body: object) => fetcher(issuer + '/' + route, {
    method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' },
    body: JSON.stringify(body), cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(12000),
  }).catch(() => null);

  if (request.method === 'POST') {
    if (url.pathname !== path || url.search || request.headers.get('origin') !== site)
      return fail('origin', 403);
    if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') || ''))
      return fail('retry', 415);
    if (Number(request.headers.get('content-length')) > 2048) return fail('tooLarge', 413);
    const raw = await request.text();
    if (Buffer.byteLength(raw) > 2048) return fail('tooLarge', 413);
    let input;
    try { input = JSON.parse(raw); } catch { return fail('invalidEmail', 400); }
    const email = typeof input?.email === 'string' ? input.email.trim().toLowerCase() : '';
    if (email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
      return fail('invalidEmail', 400);

    const verifier = randomBytes(32).toString('base64url');
    const response = await provider('otp?redirect_to=' + encodeURIComponent(site + path), {
      email, create_user: false, code_challenge: hash(verifier), code_challenge_method: 's256',
    });
    if (!response || response.status >= 500 || response.status === 401)
      return fail('linkService', 503);
    const detail = response.ok ? null : await response.json().catch(() => null);
    // Only expose project-wide throttling. A suppressed resend never erases a
    // previously usable link. Keep address-specific responses indistinguishable.
    const reason = detail?.error_code || detail?.code || response.headers.get('x-sb-error-code');
    if (response.status === 429 && reason === 'over_email_send_rate_limit') return fail('linkRate', 429);
    if (['email_provider_disabled', 'captcha_failed', 'unexpected_failure'].includes(reason) ||
        [404,405].includes(response.status)) return fail('linkService', 503);
    const next = response.status === 429 && boundPattern.test(binding)
      ? binding : verifier + '.' + hash(verifier + ':' + email);
    setCookies.push(cookie(next));
    return Response.json({ message: 'linkSent' });
  }

  if (request.method !== 'GET') return fail('retry', 405);
  const codes = url.searchParams.getAll('code');
  if (!boundPattern.test(binding) || codes.length !== 1 || !/^[\w-]{16,256}$/.test(codes[0]) ||
      url.searchParams.has('error') || url.searchParams.has('error_code')) return invalid();
  const [verifier, emailHash] = binding.split('.');
  const response = await provider('token?grant_type=pkce', { auth_code: codes[0], code_verifier: verifier });
  if (!response?.ok) return invalid();
  const result = await response.json().catch(() => null);
  const user = result?.user;
  if (!user?.id || user.is_anonymous || !user.email_confirmed_at || typeof user.email !== 'string' ||
      hash(verifier + ':' + user.email.trim().toLowerCase()) !== emailHash ||
      typeof result.access_token !== 'string' || !result.access_token ||
      typeof result.refresh_token !== 'string' || !result.refresh_token) return invalid();
  // Accept only the server-to-server response from this exact issuer. Bearers
  // from a browser, a password reset or a different project are never inputs.
  try {
    const claims = JSON.parse(Buffer.from(result.access_token.split('.')[1], 'base64url').toString());
    if (claims.iss !== issuer || claims.sub !== user.id || claims.is_anonymous ||
        !Number.isFinite(claims.exp) || claims.exp * 1000 <= Date.now() || !Array.isArray(claims.amr) ||
        !claims.amr.some((entry: { method?: string }) => ['magiclink','otp'].includes(entry?.method || '')) ||
        claims.amr.some((entry: { method?: string }) => entry?.method === 'recovery')) return invalid();
  } catch { return invalid(); }
  setCookies.push(cookie());
  ctx.setSession({ id: user.id, access_token: result.access_token, refresh_token: result.refresh_token,
    expires_in: Number.isInteger(result.expires_in) && result.expires_in > 0 ? Math.min(3600, result.expires_in) : 3600 });
  return redirect(ctx.resume());
}
