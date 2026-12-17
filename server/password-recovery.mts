import { createHash, randomBytes } from 'node:crypto';

export const forgotPath = '/auth/forgot-password';
export const resetPath = '/auth/reset-password';
const bindingCookie = '__Host-rw-recovery';
const codeCookie = '__Host-rw-reset';
const validCode = /^[a-zA-Z0-9_-]{16,256}$/;
const digest = (value: string) => createHash('sha256').update(value).digest('base64url');
const cookie = (name: string, value = '', seconds = 0) =>
  name + '=' + value + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=' + seconds;
const fail = (error: string, status = 400) => Response.json({ error }, { status });
const invalid = () => fail('recoveryInvalid');

export type RecoveryView = 'request' | 'reset' | 'invalid';
interface RecoveryOptions {
  request: Request;
  url: URL;
  base: string;
  key: string;
  fetcher: typeof fetch;
  cookies: Map<string, string>;
  setCookies: string[];
  page: (options: { recovery: RecoveryView; flow?: string; entrance: false }) => Response;
  clearSession: () => void;
}

// Supabase can fall back to the project's Site URL when a deeper redirect is not allowed.
export function isRecoveryRoute(url: URL, request: Request, cookies: Map<string, string>) {
  return url.pathname === forgotPath || url.pathname === resetPath ||
    (request.method === 'GET' && ['/', '/auth/confirmed'].includes(url.pathname) &&
      (url.searchParams.has('code') ||
        (cookies.has(bindingCookie) && (url.searchParams.has('error_code') || url.searchParams.has('error')))));
}

// Only inspect the fresh server-to-server response from the configured Auth issuer.
// Never accept session tokens or user identities from form fields or sign-in cookies.
function isRecoverySession(token: string, id: string) {
  try {
    const claims = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString());
    return claims.sub === id && claims.exp * 1000 > Date.now() &&
      Array.isArray(claims.amr) && claims.amr.some((item: { method?: string }) => item?.method === 'recovery');
  } catch {
    return false;
  }
}

export async function passwordRecovery(options: RecoveryOptions): Promise<Response> {
  const { request, url, base, key, fetcher, cookies, setCookies, page } = options;
  const start = url.pathname === forgotPath;
  const binding = cookies.get(bindingCookie) || '';
  const bound = /^[A-Za-z0-9_-]{43}\.[A-Za-z0-9_-]{43}$/.test(binding);
  const code = cookies.get(codeCookie) || '';
  // Prevent an old form in another tab from submitting against a newer pair of cookies.
  const flow = digest('form:' + binding + ':' + code);
  if (request.method !== 'POST') {
    if (start) return page({ recovery: 'request', entrance: false });
    if (url.search) {
      const issued = url.searchParams.getAll('code');
      const valid = bound && issued.length === 1 && validCode.test(issued[0]) &&
        !url.searchParams.has('error') && !url.searchParams.has('error_code');
      // No provider exchange on a GET. Remove even an invalid code from the address bar.
      setCookies.push(valid ? cookie(codeCookie, issued[0], 300) : cookie(codeCookie));
      return new Response(null, { status: 303, headers: { Location: resetPath } });
    }
    return bound && validCode.test(code)
      ? page({ recovery: 'reset', flow, entrance: false })
      : page({ recovery: 'invalid', entrance: false });
  }
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') || ''))
    return fail('retry', 415);
  const raw = await request.text();
  if (raw.length > 4096) return fail('tooLarge', 413);
  let body;
  try { body = JSON.parse(raw); } catch { return fail('retry'); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return fail('retry');

  async function provider(path: string, data: object, token?: string) {
    return fetcher(base + '/auth/v1/' + path, {
      method: path === 'user' ? 'PUT' : 'POST',
      headers: {
        apikey: key, 'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      },
      body: JSON.stringify(data), redirect: 'error', cache: 'no-store',
    });
  }
  if (start) {
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail('invalidEmail');
    const verifier = randomBytes(32).toString('base64url');
    const redirect = encodeURIComponent(url.origin + resetPath);
    const result = await provider('recover?redirect_to=' + redirect, {
      email, code_challenge: digest(verifier), code_challenge_method: 's256',
    }).catch(() => null);
    if (!result || result.status >= 500 || [401,403].includes(result.status)) return fail('retry', 503);
    // Keep the same response shape for unknown addresses and per-address throttling.
    // A rate-limited retry must not invalidate the link that is already in the inbox.
    const next = result.status === 429 && bound ? binding : verifier + '.' + digest(verifier + ':' + email);
    setCookies.push(cookie(bindingCookie, next, 3600), cookie(codeCookie));
    return Response.json({ message: 'recoverySent' });
  }

  if (!bound || !validCode.test(code) || body.flow !== flow) return invalid();
  const password = body.password;
  if (typeof password !== 'string' || [...password].length < 8) return fail('invalidPassword');
  if (Buffer.byteLength(password) > 72) return fail('recoveryLength');
  if (body.confirmation !== password) return fail('recoveryMismatch');

  const [verifier, expectedEmail] = binding.split('.');
  setCookies.push(cookie(bindingCookie), cookie(codeCookie));
  const exchange = await provider('token?grant_type=pkce', {
    auth_code: code, code_verifier: verifier,
  }).catch(() => null);
  if (!exchange?.ok) return invalid();
  const session = await exchange.json().catch(() => null) as {
    access_token?: string; user?: { id?: string; email?: string };
  } | null;
  const access = session?.access_token;
  if (!access || typeof access !== 'string') return invalid();
  try {
    const user = session?.user;
    if (!user?.id || typeof user.email !== 'string' || !isRecoverySession(access, user.id) ||
        digest(verifier + ':' + user.email.trim().toLowerCase()) !== expectedEmail) return invalid();
    const result = await provider('user', { password }, access).catch(() => null);
    if (!result?.ok) return fail(result?.status === 422 ? 'recoveryWeak' : 'recoveryFailed');
    const saved = await result.json().catch(() => null) as { id?: string } | null;
    if (saved?.id !== user.id) return fail('recoveryFailed', 502);
    options.clearSession();
    return Response.json({ message: 'recoveryDone' });
  } finally {
    // End only the temporary recovery session, even if the provider rejected the password.
    await provider('logout?scope=local', {}, access).catch(() => null);
  }
}
