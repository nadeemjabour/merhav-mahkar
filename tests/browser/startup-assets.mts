import { fileURLToPath } from 'node:url';
import type { Route } from 'playwright';

// The browser exercises the real hashed build, never a live server.
export async function startupAsset(route: Route, url: URL, origin: string) {
  if (url.origin !== origin || route.request().method() !== 'GET' ||
      !/^\/startup\/[a-z-]+-[a-f0-9]{24}\.(js|css|webp)$/.test(url.pathname)) return false;
  const path = fileURLToPath(new URL('../../public' + url.pathname, import.meta.url));
  await route.fulfill({ path, headers: { 'X-Content-Type-Options': 'nosniff' } });
  return true;
}
