// Helpers for the module 7 videos (products). No script.ts here, so the CLI skips this folder.
import type { Locator, Page } from 'playwright';
import type { Rec } from '../../lib/rec';

export const ORG = 'org_r2f0649cma';
export const PROJECT = 'prj_ob4vjcfdkq';

/**
 * Tours off for this browser only: the account's saved tour state is read, shown as "off", and nothing the page
 * saves about tours reaches the server. Also hides the tour chip at the foot of the rail.
 */
export async function quietTours(r: Rec) {
  await r.context.route('**/admin/api/me/tours', async (route) => {
    if (route.request().method() !== 'GET') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: route.request().postData() || '{}' });
    }
    const res = await route.fetch();
    const j = await res.json().catch(() => null);
    if (!j || !j.tours) return route.fulfill({ response: res });
    j.tours.off = true;
    j.inviters = [];
    return route.fulfill({ response: res, json: j });
  });
  await css(r, '[data-tour="chip"]{display:none!important}');
}

/** Adds a style sheet to every page of the context. */
export async function css(r: Rec, rules: string) {
  await r.context.addInitScript({
    content: `(() => { const add = () => { const s = document.createElement('style'); s.textContent = ${JSON.stringify(rules)}; (document.head || document.documentElement).appendChild(s); }; if (document.head) add(); else document.addEventListener('DOMContentLoaded', add); })();`,
  });
}

/**
 * Hides (visibility: hidden, so nothing moves) elements whose own text is one of these leftover English hints.
 * Each is logged in wb-tut/ENGLISH-SEEN.md; the builder fix is for the coordinator, this keeps it off the video.
 */
export async function hideStrayEnglish(r: Rec, extra: (string | RegExp)[] = []) {
  const list: (string | RegExp)[] = [
    'the first is the main picture',
    'Prices',
    'Write',
    /^\d+ new$/,
    /^\d+ selected$/,
    /^\d+ products?$/,
    ...extra,
  ];
  const src = list.map((x) => (typeof x === 'string' ? { s: x } : { re: x.source, f: x.flags }));
  await r.context.addInitScript({
    content: `(() => {
      const pats = ${JSON.stringify(src)}.map((p) => p.s !== undefined ? ((t) => t === p.s) : ((re) => (t) => re.test(t))(new RegExp(p.re, p.f)));
      const own = (el) => { let t = ''; for (const n of el.childNodes) if (n.nodeType === 3) t += n.nodeValue; return t.trim(); };
      const scan = () => {
        if (!document.body) return;
        const all = document.body.querySelectorAll('*');
        for (const el of all) {
          if (el.children.length > 2) continue;
          const t = own(el) || (el.children.length === 0 ? '' : (el.textContent || '').trim());
          if (t && t.length < 60 && pats.some((m) => m(t))) el.style.setProperty('visibility', 'hidden', 'important');
        }
      };
      let queued = false;
      const kick = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; scan(); }); };
      const start = () => { scan(); new MutationObserver(kick).observe(document.body, { childList: true, subtree: true, characterData: true }); };
      if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
    })();`,
  });
}

/** Closes a tour card ("Agora não") if one shows anyway. */
export async function noTour(p: Page) {
  const later = p.getByRole('button', { name: 'Agora não' });
  if (await later.isVisible().catch(() => false)) await later.click();
}

/** Calls the admin API with the recording account's cookies (off camera). */
export async function api<T = any>(r: Rec, method: string, path: string, data?: unknown): Promise<T> {
  const res = await r.page.request.fetch(new URL(path, r.cfg.adminBase).href, {
    method,
    data: data === undefined ? undefined : (data as any),
    headers: { origin: r.cfg.adminBase, 'x-ve-project': PROJECT },
  });
  const text = await res.text();
  if (!res.ok()) throw new Error(`${method} ${path} → ${res.status()} ${text.slice(0, 300)}`);
  try {
    return JSON.parse(text) as T;
  } catch {
    return text as T;
  }
}

let opsBatch = 0;
/** Sends commerce store ops (off camera), e.g. product.set / product.putLive / product.delete. */
export async function storeOps(r: Rec, ops: unknown[]) {
  return api(r, 'POST', '/admin/api/commerce/store-ops', { clientId: 'm7-video', batchId: `m7-${Date.now()}-${opsBatch++}`, ops });
}

/** Finds products by exact name (off camera). */
export async function productsNamed(r: Rec, name: string): Promise<{ id: string; title?: string; name?: string }[]> {
  const j = await api<any>(r, 'GET', `/admin/api/commerce/products?q=${encodeURIComponent(name)}&limit=50`);
  const items: any[] = j.products ?? j.items ?? [];
  return items.filter((x) => (x.title ?? x.name) === name);
}

/** The product sheet (the last open dialog). */
export function sheet(p: Page): Locator {
  return p.getByRole('dialog').last();
}
