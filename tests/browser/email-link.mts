// Optional offline suite. Run with Node 22.17+ and a local Playwright installation.
import test from 'node:test';
import { startupAsset } from './startup-assets.mts';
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
          signup = p.locator('#join');
        assert.equal(await p.locator('html').getAttribute('dir'), lang === 'en' ? 'ltr' : 'rtl');
        assert.equal((await button.innerText()).trim(), title);
        assert.equal(await signup.isVisible(), true);
        assert.equal(await p.locator('#google-signin').isVisible(), true);
        assert.equal(await p.locator('[data-method=password]').isVisible(), true);
        for (const el of [pwd, forgot]) assert.equal(await el.isVisible(), false);
        assert.equal(await pwd.isDisabled(), true);
        assert.equal((await checkTabContrast(p, lang+' email link')).count, 3);
        await p.click('[data-method=password]');
        assert.equal((await checkTabContrast(p, lang+' password')).count, 3);
        for (const el of [pwd, forgot, signup]) assert.equal(await el.isVisible(), true);
        assert.equal(await p.locator('[data-method=link]').isVisible(), true);
        await pwd.fill('synthetic-input');
        await p.click('[data-method=link]');
        assert.equal(await pwd.isDisabled(), true);
        assert.equal(await pwd.isVisible(), false);
        assert.equal(await pwd.inputValue(), '');
        await signup.click();
        assert.equal(await pwd.getAttribute('autocomplete'), 'new-password');
        assert.equal(await pwd.isVisible(), true);
        await signup.click();
        assert.equal(await pwd.isDisabled(), true);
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

for (const mode of ['reduce', 'saveData', 'slow', 'blocked', 'stalled']) {
  test('Atlas login works independently of the teaser / ' + mode, async (t) => {
    const context = await browser.newContext({
      viewport: {width: 360, height: 740},
      reducedMotion: mode === 'reduce' ? 'reduce' : 'no-preference',
      serviceWorkers: 'block',
    });
    t.after(() => context.close());
    const p = await context.newPage();
    p.setDefaultTimeout(5000);
    const errors: string[] = [], media: string[] = [], posts: string[] = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.addInitScript((mode) => {
      Object.defineProperty(navigator, 'connection', {
        value: {saveData: mode === 'saveData', effectiveType: mode === 'slow' ? '2g' : '4g'},
      });
    },mode);
    await context.route('**/*', async route => {
      const req = route.request();
      const path = new URL(req.url()).pathname;
      if (path === '/auth/login' && req.method() === 'GET')
        return route.fulfill({contentType: 'text/html; charset=utf-8', body: html});
      if (req.method() === 'POST') {
        posts.push(path);
        assert.deepEqual(Object.keys(req.postDataJSON()), path === '/auth/google' ? [] : ['email','password']);
        return route.fulfill({json: {error: 'service'}, status: 503});
      }
      if (path.endsWith('.mp4')) {
        media.push(path);
        if (mode === 'stalled') return;
      }
      return route.abort();
    });
    await p.goto(site + '/auth/login', {waitUntil:'domcontentloaded'});
    assert.equal(await p.locator('#login-submit').isEnabled(), true);
    const posterOnly = ['reduce','saveData','slow'].includes(mode);
    assert.equal(await p.locator('.controls, video[controls]').count(), 0);
    assert.equal(await p.locator('.film-panel figcaption').isVisible(), true);
    if (posterOnly) {
      await p.evaluate(() => new Promise<void>(resolve =>
        requestAnimationFrame(() => requestAnimationFrame(() => requestIdleCallback(() => resolve())))));
      assert.deepEqual(media, []);
    }
    if (mode === 'blocked') await p.waitForSelector('#atlas-video', {state:'hidden'});
    await p.fill('input[name=email]', 'test@example.invalid');
    await p.click('[data-method=password]');
    await p.fill('#login-password', 'only-a-fixture');
    await p.click('#password-toggle');
    await p.press('#login-password','Enter');
    await p.waitForSelector('#message[data-error=true]');
    await p.click('#join');
    assert.equal(await p.locator('#login-password').getAttribute('type'), 'password');
    assert.equal(await p.locator('#login-password').inputValue(), '');
    await p.fill('#login-password', 'new-fixture');
    await p.click('#login-submit');
    await p.click('#join');
    await p.click('#google-signin');
    await p.waitForFunction(() => !document.querySelector<HTMLButtonElement>('#google-signin')!.disabled);
    assert.deepEqual(posts, ['/auth/login','/auth/signup','/auth/google']);
    assert.deepEqual(media, posterOnly ? [] : ['/media/atlas-640.mp4']);
    assert.deepEqual(errors, []);
  });
}

for (const width of [390, 1440]) {
  test('demo layers follow the selected analysis stage at width ' + width, async (t) => {
    const context = await browser.newContext({
      viewport: { width, height: 850 },
      reducedMotion: width === 390 ? 'reduce' : 'no-preference',
    });
    t.after(() => context.close());
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    const handle = createHandler({ env, fetcher });
    await context.route('**/*', async route => {
      const req = route.request();
      const url = new URL(req.url());
      if (await startupAsset(route, url, site)) return;
      if (url.origin === site && req.method() === 'GET' &&
          (url.href === site + '/auth/login' || url.href === site + '/?demo=1')) {
        const response = await handle(new Request(url));
        return route.fulfill({
          status: response.status,
          headers: Object.fromEntries(response.headers),
          body: await response.text(),
        });
      }
      if (!url.pathname.startsWith('/media/')) errors.push(req.method() + ' ' + url.pathname);
      return route.abort();
    });
    await page.goto(site + '/auth/login');
    const caption = await page.locator('.film-panel figcaption').boundingBox();
    assert.ok(caption && caption.y + caption.height <= 851);
    const form = await page.locator('main').boundingBox();
    assert.ok(form && caption.y >= form.y + form.height, 'the strip closes the page');
    assert.ok(caption.x === 0 && Math.abs(caption.width - width) < 1, 'the strip spans the page');
    await page.locator('.demo-entry').click();
    await page.locator('.spectral-readout').waitFor();
    assert.equal(await page.evaluate(() => window.origin), 'null');
    assert.equal(await page.locator('.spectral-motion').count(), 0);
    assert.equal(await page.locator('.prism-plate').count(), 1);
    const stages = ['plan', 'data', 'analysis', 'results'];
    for (const index of [0, 1, 2, 3, 1, 0, 3]) {
      const key = stages[index];
      await page.locator('[data-spectral-stage="' + key + '"]').click();
      await page.locator('.prism-plate[data-layer="' + key + '"] .prism-core').waitFor();
      assert.deepEqual(
        await page.locator('.prism-plate').evaluateAll(plates => plates.map(p => p.getAttribute('data-layer'))),
        stages.slice(0, index + 1),
      );
      assert.equal(await page.locator('.spectral-readout').innerText(),
        await page.locator('[aria-current="step"][data-spectral-stage] strong').innerText());
    }
    assert.deepEqual(errors, []);
  });
}
