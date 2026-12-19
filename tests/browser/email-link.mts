// Optional offline suite. Run with Node 22.17+ and a local Playwright installation.
import test from 'node:test';
import { checkTabContrast } from './tab-contrast.mts';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { randomUUID } from 'node:crypto';
import { createHandler } from '../../api/workspace.mjs';
const { chromium }: typeof import('playwright') = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_TEST_MODULE || 'playwright',
);
const site = 'https://merhav-mahkar-nadeem-test.vercel.app';
const env = {
  SUPABASE_URL: 'https://yfbtzjdpnmsiazrvdsqx.supabase.co',
  APP_URL: site,
  SUPABASE_PUBLISHABLE_KEY: 'fixture',
  RESEARCH_WORKSPACE_ID: randomUUID(),
};
const fetcher = async () => {
  throw Error('No live provider calls allowed');
};
const html = await (await createHandler({ env, fetcher })(new Request(site + '/auth/login'))).text();
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
});
test.after(() => browser.close());
for (const [lang, title] of Object.entries({
  he: 'שלחו לי קישור כניסה',
  ar: 'أرسلوا لي رابط الدخول',
  en: 'Email me a sign-in link',
})) {
  for (const size of [
    { width: 390, height: 844 },
    { width: 1440, height: 900 },
  ]) {
    for (const theme of ['light', 'dark'] as const) {
      test(lang + ' / ' + size.width + ' / ' + theme, async (t) => {
        const context = await browser.newContext({
          viewport: size,
          colorScheme: theme,
          reducedMotion: 'reduce',
          serviceWorkers: 'block',
        });
        t.after(() => context.close());
        const p = await context.newPage();
        p.setDefaultTimeout(4500);
        const errors: string[] = [],
          posts: { url: string; data: unknown }[] = [];
        p.on('pageerror', (e) => errors.push(e.message));
        await context.route('**/*', (route) => {
          const req = route.request();
          if (req.url() === site + '/auth/login' && req.method() === 'GET')
            return route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html });
          if (req.method() === 'POST') {
            posts.push({ url: req.url(), data: req.postDataJSON() });
            return route.fulfill({ json: { message: 'linkSent' } });
          }
          return route.abort();
        });
        await p.goto(site + '/auth/login');
        await p.selectOption('#language', lang);
        assert.equal(await p.locator('html').getAttribute('data-theme'), theme);
        const button = p.locator('#login-submit'),
          pwd = p.locator('#login-password'),
          forgot = p.locator('#forgot-password'),
          signup = p.locator('#signup');
        assert.equal(await p.locator('html').getAttribute('dir'), lang === 'en' ? 'ltr' : 'rtl');
        assert.equal((await button.innerText()).trim(), title);
        for (const el of [pwd, forgot, signup]) assert.equal(await el.isVisible(), false);
        assert.equal(await pwd.isDisabled(), true);
        assert.equal((await checkTabContrast(p, lang+' email link')).count, 2);
        await p.click('[data-method=password]');
        assert.equal((await checkTabContrast(p, lang+' password')).count, 2);
        for (const el of [pwd, forgot, signup]) assert.equal(await el.isVisible(), true);
        await pwd.fill('synthetic-input');
        await p.click('[data-method=link]');
        assert.equal(await pwd.isDisabled(), true);
        assert.equal(await pwd.isVisible(), false);
        assert.equal(
          await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
          true,
        );
        const email = 'reader@example.invalid';
        await p.fill('input[name=email]', email);
        if (process.env.RW_CAPTURE)
          await p.screenshot({
            path: '.preview-data/screen-' + lang + '-' + size.width + '-' + theme + '.png',
            fullPage: true,
          });
        await button.click();
        await p.waitForFunction(() => document.querySelector('#message')?.textContent?.includes('15'));
        assert.deepEqual(posts, [{ url: site + '/auth/email-link', data: { email } }]);
        assert.deepEqual(errors, []);
      });
    }
  }
}
