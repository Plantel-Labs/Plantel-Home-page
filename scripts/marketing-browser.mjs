import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { TRACKING_ENABLED } from '../src/marketing/config.js';
const { chromium } = await import(process.env.PLANTEL_PLAYWRIGHT ?? 'playwright');

const origin = 'https://planteldeduvidas.com.br';
const local = 'http://localhost:4173';
const campaign = '?utm_source=instagram&utm_medium=paid_social&utm_campaign=efomm_aquisicao_01&utm_content=criativo_01';
const files = new Map([
  ['/', 'index.html'], ['/efomm/', 'efomm/index.html'], ['/youtube', 'youtube.html'],
  ['/plantellabs', 'plantellabs.html'], ['/privacidade', 'privacidade.html'],
  ['/termos-de-uso', 'termos-de-uso.html'], ['/politica-de-cookies', 'politica-de-cookies.html'],
]);

const google = `
  const queue = window.dataLayer;
  function consume(command) {
    const [action, name, fields] = command;
    if (action === 'config') document.cookie = '_ga=mock; Secure; Path=/';
    if (action === 'event' && !window['ga-disable-G-VZG2T659LJ']) {
      new Image().src = 'https://www.google-analytics.com/collect?event='
        + encodeURIComponent(JSON.stringify([name, fields]));
    }
  }
  queue.forEach(consume);
  const push = queue.push.bind(queue);
  queue.push = entry => { consume(entry); return push(entry); };
`;
const meta = `
  const pixel = window.fbq;
  let granted = false;
  pixel.callMethod = function (action, id, name, fields) {
    if (action === 'consent') granted = id === 'grant';
    if (action === 'init' && granted) document.cookie = '_fbp=mock; Secure; Path=/';
    if (granted && ['trackSingle', 'trackSingleCustom'].includes(action)) {
      new Image().src = 'https://www.facebook.com/tr?event='
        + encodeURIComponent(JSON.stringify([name, fields]));
    }
  };
  pixel.queue.forEach(entry => pixel.callMethod(...entry));
`;

const browser = await chromium.launch({ executablePath: process.env.PLANTEL_CHROMIUM });
const requests = [];
const events = [];
const errors = [];

async function context(options) {
  const ctx = await browser.newContext(options);
  ctx.on('page', page => page.on('pageerror', error => errors.push(error.message)));
  await ctx.route('**/*', async route => {
    const url = new URL(route.request().url());
    if ([origin, local].includes(url.origin)) {
      const file = files.get(url.pathname)
        ?? (url.pathname.startsWith('/assets/') || /\.[a-z]+$/i.test(url.pathname) ? url.pathname.slice(1) : '');
      if (file) {
        try { await route.fulfill({ path: join('dist', file) }); return; } catch { /* Missing resource. */ }
      }
      await route.fulfill({ status: 404, body: '' });
      return;
    }
    if (url.host === 'www.googletagmanager.com' || url.host === 'connect.facebook.net') {
      requests.push(url.href);
      await route.fulfill({ contentType: 'text/javascript', body: url.host === 'connect.facebook.net' ? meta : google });
      return;
    }
    if (url.searchParams.has('event') && ['www.google-analytics.com', 'www.facebook.com'].includes(url.host)) {
      requests.push(url.href);
      events.push(JSON.parse(url.searchParams.get('event')));
    } else if (/(^|\.)(google-analytics|googletagmanager|doubleclick)\.com$|(^|\.)facebook\.(com|net)$/.test(url.host)) {
      requests.push(url.href);
    }
    await route.fulfill({ status: 204, body: '' });
  });
  return ctx;
}

async function settled(page) {
  await page.waitForLoadState('networkidle');
  await delay(250);
}

const count = name => events.filter(([event]) => event === name).length;
async function expectEvents(name, expected) {
  const deadline = Date.now() + 5000;
  while (count(name) < expected && Date.now() < deadline) await delay(25);
  assert.equal(count(name), expected, name);
}
const button = (page, name) => page.getByRole('button', { name, exact: true });
const scriptLoads = () => requests.filter(url => /gtag\/js|fbevents\.js/.test(url)).length;

async function settings(page, analytics, advertising, open = 'Preferências de cookies') {
  await button(page, open).click();
  await page.getByRole('checkbox', { name: /Análise/ }).setChecked(analytics);
  await page.getByRole('checkbox', { name: /Mensuração/ }).setChecked(advertising);
  await button(page, 'Salvar preferências').click();
  await settled(page);
}

if (!TRACKING_ENABLED) {
  try {
    const ctx = await context();
    const page = await ctx.newPage();
    for (const pathname of files.keys()) {
      await page.goto(origin + pathname + campaign);
      await settled(page);
      assert.equal(await page.locator('.plantel-consent').count(), 0, pathname);
    }
    assert.deepEqual(requests, []);
    assert.deepEqual(await ctx.cookies(), []);
    assert.deepEqual(errors, []);
    await ctx.close();
    console.log('Chromium OK: tracking disabled, no tracker requests, consent UI or cookies on seven routes.');
  } finally {
    await browser.close();
  }
  process.exit(0);
}

try {
  const ctx = await context({ viewport: { width: 375, height: 740 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(origin + '/' + campaign + '&fbclid=isolated_identifier');
  await settled(page);
  assert.equal(requests.length, 0);
  assert.deepEqual(await ctx.cookies(), []);
  assert.equal(await page.locator('.plantel-consent-notice').evaluate(el => el.getBoundingClientRect().right <= innerWidth), true);
  await button(page, 'Rejeitar opcionais').click();
  await page.reload();
  await settled(page);
  assert.equal(requests.length, 0);
  await settings(page, true, false);
  await expectEvents('page_view', 1);
  await expectEvents('PageView', 0);
  assert.equal(scriptLoads(), 1);
  assert.equal(new URL(page.url()).searchParams.has('fbclid'), false);
  await settings(page, true, true);
  await expectEvents('PageView', 1);
  await expectEvents('page_view', 1);
  assert.equal(scriptLoads(), 2);

  await page.evaluate(() => { location.hash = '#calendario'; });
  await page.waitForURL(url => url.hash === '#calendario');
  await settled(page);
  await expectEvents('page_view', 2);
  await expectEvents('PageView', 2);
  await page.locator('.calendar-topbar a').click();
  await page.waitForURL(url => url.hash === '');
  await settled(page);
  await expectEvents('page_view', 3);
  await expectEvents('PageView', 3);
  await page.evaluate(() => { location.hash = '#parceiros'; });
  await settled(page);
  await expectEvents('page_view', 3);

  await page.evaluate(() => {
    document.addEventListener('click', event => event.preventDefault(), { once: true });
    document.querySelector('a[href^="https://chat.whatsapp.com/"]').click();
  });
  await settled(page);
  await expectEvents('clique_grupo_whatsapp', 2);

  await page.goto(origin + '/efomm/');
  await settled(page);
  await expectEvents('page_view', 4);
  await expectEvents('PageView', 4);
  assert.equal(scriptLoads(), 4);
  const efommView = events.find(([name, data]) => name === 'page_view' && data.pagina_origem === '/efomm/');
  assert.equal(efommView[1].campaign_name, 'efomm_aquisicao_01');
  assert.equal(efommView[1].concurso_id, 'efomm');
  await page.evaluate(() => {
    for (const selector of ['a[href^="https://pay.kiwify.com.br/"]', '[data-marketing-service="contato"]']) {
      document.addEventListener('click', event => event.preventDefault(), { once: true });
      document.querySelector(selector).click();
    }
  });
  await settled(page);
  await expectEvents('clique_parceiro', 2);
  await expectEvents('clique_servico', 2);
  assert.doesNotMatch(JSON.stringify(events), /chat\.whatsapp|wa\.me|kiwify|isolated_identifier|@example/);

  await page.goto(origin + '/?email=reader%40example.test');
  await settled(page);
  assert.equal(scriptLoads(), 4);
  await page.goto(origin + '/efomm/');
  await settled(page);
  const other = await ctx.newPage();
  await other.goto(origin + '/youtube');
  await settled(other);
  await settings(page, false, false);
  await other.waitForFunction(() => window['ga-disable-G-VZG2T659LJ'] === true);
  const revokedLength = requests.length;
  await page.evaluate(() => document.querySelector('.nav-cta').click());
  await page.reload();
  await settled(page);
  assert.equal(requests.length, revokedLength);
  assert.deepEqual(await ctx.cookies(), []);
  const attributionKeys = await page.evaluate(() => Object.keys(sessionStorage));
  assert.equal(attributionKeys.some(key => key.startsWith('plantel-marketing-consent-v1-')), false);
  await ctx.close();

  const preview = await context();
  const previewPage = await preview.newPage();
  for (const [pathname, file] of files) {
    const response = await previewPage.goto(local + pathname);
    assert.equal(response.status(), 200);
    await previewPage.locator('h1').first().waitFor({ state: 'visible' });
    const source = await readFile(join('dist', file), 'utf8');
    assert.ok(source.includes('<link rel="canonical" href="' + origin + pathname + '">'));
    assert.doesNotMatch(source, /<noscript[^>]*>[^]*?(?:facebook\.com\/tr|googletagmanager\.com)/i);
  }
  await button(previewPage, 'Aceitar opcionais').click();
  await settled(previewPage);
  assert.equal(requests.length, revokedLength);
  assert.deepEqual(errors, []);
  await preview.close();

  const noJs = await context({ javaScriptEnabled: false });
  const staticPage = await noJs.newPage();
  await staticPage.goto(origin + '/efomm/');
  await settled(staticPage);
  assert.equal(requests.length, revokedLength);
  await noJs.close();

  const advertisingOnly = await context();
  const metaPage = await advertisingOnly.newPage();
  const googleViews = count('page_view');
  const metaViews = count('PageView');
  const previousScripts = scriptLoads();
  await metaPage.goto(origin + '/');
  await settings(metaPage, false, true, 'Personalizar');
  await expectEvents('page_view', googleViews);
  await expectEvents('PageView', metaViews + 1);
  assert.equal(scriptLoads(), previousScripts + 1);
  await advertisingOnly.close();
  console.log('Chromium OK: seven routes, mobile consent, independent opt-in, revocation across tabs, page views, click events, UTMs, cookies, localhost and no-JS.');
} finally {
  await browser.close();
}
