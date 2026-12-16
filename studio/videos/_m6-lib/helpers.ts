// Helpers for videos 6.x, 8.x and 9.x (no script.ts here, so the CLI skips this folder).
import type { Locator } from 'playwright';
import type { Rec } from '../../lib/rec';

export const ORG = 'org_r2f0649cma';
export const MAILPIT = 'http://127.0.0.1:18025/api/v1';

/** Names that must never be readable on screen (whoever else works on the shared site). */
export function morePrivacy(r: Rec) {
  for (const s of ['Corey', 'spiritdevs']) if (!r.cfg.privacy.includes(s)) r.cfg.privacy.push(s);
}

/**
 * The shop's cookie notice is still English ("Cookies", "No thanks", "Accept", see ENGLISH-SEEN.md). This visitor
 * has already answered it, as a returning customer would have, so it never shows.
 */
export async function consentAnswered(r: Rec) {
  await r.context.addInitScript({
    content: `try { localStorage.setItem('ve:consent', JSON.stringify({ v: 'no', at: Date.now(), purposes: [] })); } catch (e) {}`,
  });
}

/**
 * Keep the first-run tours out of the shot without changing the shared account: tours are off in this browser and
 * nothing it saves about tours reaches the server.
 */
export async function quietTours(r: Rec) {
  await r.context.addInitScript({
    content: `try { for (const k of Object.keys(localStorage)) if (k.startsWith('ve:tours')) localStorage.removeItem(k); } catch (e) {}`,
  });
  await r.context.route('**/admin/api/me/tours', async (route) => {
    try {
      if (route.request().method() !== 'GET') {
        return await route.fulfill({ status: 200, contentType: 'application/json', body: route.request().postData() || '{}' });
      }
      const res = await route.fetch();
      const j = await res.json().catch(() => null);
      if (!j || !j.tours) return await route.fulfill({ response: res });
      j.tours.off = true;
      j.inviters = [];
      return await route.fulfill({ response: res, json: j });
    } catch {
      // the page moved on while the request was in flight
      await route.abort().catch(() => {});
    }
  });
  // The tour chip at the foot of the rail.
  await r.context.addInitScript({
    content: `(() => { const add = () => { const s = document.createElement('style'); s.textContent = '[data-tour="chip"]{display:none!important}'; document.head.appendChild(s); }; if (document.head) add(); else document.addEventListener('DOMContentLoaded', add); })();`,
  });
}

/** Calls the admin API with the recording account's cookies (off camera). */
export async function api(r: Rec, method: string, path: string, data?: unknown) {
  const res = await r.page.request.fetch(new URL(path, r.cfg.adminBase).href, {
    method,
    data,
    headers: { origin: r.cfg.adminBase, 'x-ve-project': 'store' },
  });
  const text = await res.text();
  if (!res.ok()) throw new Error(`${method} ${path} → ${res.status()} ${text.slice(0, 200)}`);
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/** Closes a tour card ("Agora não") off camera, if one shows. */
export async function noTourCard(r: Rec) {
  const later = r.page.getByRole('button', { name: 'Agora não' });
  if (await later.isVisible().catch(() => false)) await later.click();
}

/** Scroll an element into the middle of the screen off camera (no step). */
export async function center(target: Locator) {
  await target.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior }));
}

/**
 * Swap the recorder onto a Chromium launched with `--lang=pt-BR` (same device, session and network tracking), so
 * native time fields read 08:00 / 18:00 instead of 08:00 am / 06:00 pm. See PIPELINE-ISSUES.md.
 */
export async function ptBrowser(r: Rec) {
  const { chromium } = await import('playwright');
  const old = r.page;
  const vp = old.viewportSize()!;
  const mobile = r.device !== 'desktop';
  const ua = await old.evaluate(() => navigator.userAgent);
  const state = await r.context.storageState();
  const browser = await chromium.launch({ args: ['--lang=pt-BR'] });
  const ctx = await browser.newContext({
    viewport: vp,
    screen: vp,
    deviceScaleFactor: r.device === 'phone' ? 3 : 2,
    isMobile: mobile,
    hasTouch: mobile,
    userAgent: ua,
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    reducedMotion: 'no-preference',
    colorScheme: 'light',
    storageState: state,
  });
  await ctx.addInitScript({ content: 'window.__name = window.__name || function (f) { return f; };' });
  // The recorder's "network quiet" wait reads this map.
  const inflight = (r as unknown as { inflight: Map<unknown, number> }).inflight;
  ctx.on('request', (req) => {
    if (req.resourceType() === 'eventsource' || req.resourceType() === 'websocket') return;
    inflight.set(req, Date.now());
  });
  ctx.on('requestfinished', (req) => inflight.delete(req));
  ctx.on('requestfailed', (req) => inflight.delete(req));
  const page = await ctx.newPage();
  page.setDefaultTimeout(15_000);
  const oldBrowser = r.browser;
  r.browser = browser;
  r.context = ctx;
  r.page = page;
  inflight.clear();
  await oldBrowser.close().catch(() => {});
  return page;
}
