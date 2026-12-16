// Helpers for videos 0.1, 1.x, 2.x and 12.x (no script.ts here, so the CLI skips this folder).
import type { Rec } from '../../lib/rec';

export const ORG = 'org_r2f0649cma';
const MAILPIT = 'http://127.0.0.1:18025/api/v1';

/**
 * Names that must never be readable on screen (other people working on the shared site), and the fix that makes
 * the recorder's blur run at all: tsx wraps in-page functions in `__name(...)`, which the page doesn't have.
 */
export async function morePrivacy(r: Rec, ctx = r.context) {
  for (const s of ['Corey', 'spiritdevs']) if (!r.cfg.privacy.includes(s)) r.cfg.privacy.push(s);
  await ctx.addInitScript({ content: 'window.__name = (f) => f;' });
  for (const pg of ctx.pages()) await pg.evaluate('window.__name = (f) => f;').catch(() => {});
}

/**
 * Keep the first-run tours out of the shot without changing the shared account: the browser is told tours are
 * off, and nothing it saves about tours reaches the server. `mode: 'welcome-done'` keeps "Primeiros passos" and the
 * place tours but marks the welcome dialogs as seen.
 */
export async function quietTours(r: Rec, mode: 'off' | 'welcome-done' | 'fresh' = 'off') {
  await r.context.addInitScript(() => {
    try {
      for (const k of Object.keys(localStorage)) if (k.startsWith('ve:tours')) localStorage.removeItem(k);
    } catch {}
  });
  await r.context.route('**/admin/api/me/tours', async (route) => {
    if (route.request().method() !== 'GET') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: route.request().postData() || '{}' });
    }
    const res = await route.fetch();
    const j = await res.json().catch(() => null);
    if (!j || !j.tours) return route.fulfill({ response: res });
    if (mode === 'fresh') {
      // As a brand-new account sees it (this browser only; the shared account is untouched).
      j.tours = { since: j.tours.since, tours: {}, tips: [], steps: [], news: j.tours.news ?? [], greeted: [], gs: {} };
      j.inviters = [{ orgId: ORG, by: null, team: true }];
      return route.fulfill({ response: res, json: j });
    }
    if (mode === 'off') j.tours.off = true;
    else {
      j.tours.greeted = [...new Set([...(j.tours.greeted ?? []), ORG])];
      const ids = ['overview', 'dashboard', 'editor', 'users', 'commerce', 'forms'];
      for (const a of ['commerce', 'forms', 'members', 'popups', 'search', 'opening-hours']) ids.push(`addon:${a}`);
      for (const k of ids) j.tours.tours[k] = { state: 'done', how: 'skipped' };
    }
    j.inviters = [];
    return route.fulfill({ response: res, json: j });
  });
}

/** The newest 6-digit code mailed to `to` after `after` (ms). Never shown on screen. */
export async function mailedCode(to: string, after: number): Promise<string> {
  for (let i = 0; i < 45; i++) {
    const list = (await (await fetch(`${MAILPIT}/messages?limit=30`)).json()) as {
      messages: { ID: string; Created: string; To: { Address: string }[] }[];
    };
    for (const m of list.messages ?? []) {
      if (!m.To?.some((t) => t.Address.toLowerCase() === to.toLowerCase()) || Date.parse(m.Created) < after) continue;
      const text = ((await (await fetch(`${MAILPIT}/message/${m.ID}`)).json()) as { Text?: string }).Text ?? '';
      const code = /\b(\d{6})\b/.exec(text)?.[1];
      if (code) return code;
    }
    await new Promise((res) => setTimeout(res, 1000));
  }
  throw new Error(`No code mailed to ${to}`);
}

/** Swap the recorder onto a brand-new signed-out browser (same device settings), like opening a link on another phone. */
export async function freshBrowser(r: Rec) {
  const old = r.page;
  const vp = old.viewportSize()!;
  const mobile = r.device !== 'desktop';
  const ctx = await r.browser.newContext({
    viewport: vp,
    screen: vp,
    deviceScaleFactor: r.device === 'phone' ? 3 : 2,
    isMobile: mobile,
    hasTouch: mobile,
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    colorScheme: 'light',
    userAgent: await old.evaluate(() => navigator.userAgent),
  });
  await ctx.addInitScript({ content: 'window.__name = (f) => f;' });
  const page = await ctx.newPage();
  page.setDefaultTimeout(15_000);
  r.context = ctx;
  r.page = page;
  return page;
}

/** Calls the admin API with the recording account's cookies (off camera). */
export async function api(r: Rec, method: string, path: string, data?: unknown) {
  const res = await r.page.request.fetch(new URL(path, r.cfg.adminBase).href, {
    method,
    data,
    headers: { origin: r.cfg.adminBase },
  });
  const text = await res.text();
  if (!res.ok()) throw new Error(`${method} ${path} → ${res.status()} ${text.slice(0, 200)}`);
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}
