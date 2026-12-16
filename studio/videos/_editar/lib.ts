// Shared helpers for module 3 (Editar o site). Not a video: folders starting with "_" are skipped.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Locator, Page } from 'playwright';
import type { Rec } from '../../lib/rec';

const HERE = dirname(fileURLToPath(import.meta.url));
export const SOBRE = 'p_sobre';
export const FAQ = 'p_faq';

/** The published original of a page, saved before filming (sections, SEO, title). */
export function original(docId: string) {
  const file = docId === SOBRE ? 'sobre-original.json' : 'faq-original.json';
  return JSON.parse(readFileSync(join(HERE, file), 'utf8'));
}

/** Close onboarding tours and one-time tips so they don't cover the screen. */
export async function clean(p: Page) {
  for (let i = 0; i < 3; i++) {
    let hit = false;
    for (const name of ['Agora não', 'Entendi']) {
      const b = p.getByRole('button', { name, exact: true }).first();
      if (await b.isVisible().catch(() => false)) {
        await b.click().catch(() => {});
        hit = true;
        await p.waitForTimeout(400);
      }
    }
    if (!hit) break;
  }
}

/** Park the real mouse on an empty part of the editor's top bar (no hover tooltips or outlines). */
export async function rest(p: Page, x = 560, y = 28) {
  await p.mouse.move(x, y);
  await p.waitForTimeout(300);
}

/** Click with the cursor on the target, close any tip it opened, then take the after-shot. */
export async function press(r: Rec, target: Locator, text: string, opts: Parameters<Rec['act']>[2] = {}) {
  await clean(r.page);
  return r.act(
    async () => {
      await target.click();
      await r.page.waitForTimeout(900);
      await clean(r.page);
      await rest(r.page);
    },
    text,
    { target, ...opts },
  );
}

function api(r: Rec) {
  const req = r.context.request;
  const base = r.cfg.adminBase;
  const headers = { 'x-ve-project': 'store', origin: base };
  return {
    async get(path: string) {
      const res = await req.get(base + path, { headers });
      if (!res.ok()) throw new Error(`GET ${path}: ${res.status()} ${await res.text()}`);
      return res.json();
    },
    async post(path: string, data: unknown) {
      const res = await req.post(base + path, { headers, data, timeout: 180_000 });
      if (!res.ok()) throw new Error(`POST ${path}: ${res.status()} ${await res.text()}`);
      return res.json();
    },
    async del(path: string) {
      const res = await req.delete(base + path, { headers });
      return res.ok();
    },
  };
}

export async function state(r: Rec) {
  return (await api(r).get('/admin/api/bootstrap')).state;
}

export async function ops(r: Rec, list: unknown[]) {
  if (!list.length) return;
  return api(r).post('/admin/api/ops', { clientId: 'videos-3', batchId: `v3-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, ops: list });
}

/** Put a page's draft back to its published original (off camera) and publish it if it was left changed,
 * so each take starts from "Publicado". `edit` can change the original before it is applied. */
export async function resetPage(r: Rec, docId: string, edit?: (sections: any[]) => void) {
  const base = original(docId);
  const want = JSON.parse(JSON.stringify(base.sections));
  if (edit) edit(want);
  const cur = (await state(r)).docs[docId];
  if (JSON.stringify(cur.sections) !== JSON.stringify(want)) {
    const list: unknown[] = [];
    const sameIds = cur.sections.length === want.length && cur.sections.every((s: { id: string }, i: number) => s.id === want[i].id);
    if (sameIds) {
      // only the sections that changed
      want.forEach((s: { id: string }, i: number) => {
        if (JSON.stringify(cur.sections[i]) === JSON.stringify(s)) return;
        list.push({ op: 'section.remove', docId, sectionId: s.id }, { op: 'section.insert', docId, index: i, section: s });
      });
    } else {
      for (const s of cur.sections) list.push({ op: 'section.remove', docId, sectionId: s.id });
      want.forEach((s: unknown, i: number) => list.push({ op: 'section.insert', docId, index: i, section: s }));
    }
    await ops(r, list);
  }
  if (!edit) {
    const now = (await state(r)).docs[docId];
    if (now.rev !== now.publishedRev) await api(r).post('/admin/api/publish', { docIds: [docId] });
  }
}

/** Set one field of a section in the draft, as one change (like typing it once). */
export async function setField(r: Rec, docId: string, sectionId: string, path: string, value: unknown) {
  await ops(r, [{ op: 'section.set', docId, sectionId, path, value }]);
}

/** Publish one page (off camera). */
export async function publishPage(r: Rec, docId: string) {
  await api(r).post('/admin/api/publish', { docIds: [docId] });
}

/** Make sure a file is in the library (upload it off camera if it isn't). */
export async function ensureUpload(r: Rec, file: string, name: string, mimeType: string) {
  const res = await api(r).get(`/admin/api/library?q=${encodeURIComponent(name)}`);
  if ((res.assets ?? []).some((a: { name?: string }) => a.name === name)) return;
  const { readFileSync } = await import('node:fs');
  const up = await r.context.request.post(`${r.cfg.adminBase}/admin/api/library/assets`, {
    headers: { 'x-ve-project': 'store', origin: r.cfg.adminBase },
    multipart: { file: { name, mimeType, buffer: readFileSync(file) } },
  });
  if (!up.ok()) throw new Error(`upload ${name}: ${up.status()}`);
}

/** Delete library uploads whose file name contains `name` (test uploads from an earlier take). */
export async function deleteUploads(r: Rec, name: string) {
  const res = await api(r).get(`/admin/api/library?q=${encodeURIComponent(name)}`);
  for (const a of res.assets ?? []) if (String(a.name ?? '').includes(name) && a.source === 'upload') await api(r).del(`/admin/api/library/assets/${a.id}`);
}

async function framePoint(p: Page, loc: Locator, fn: (el: Element) => { x: number; y: number } | null) {
  const frameBox = await p.locator('main iframe').first().boundingBox();
  const pt = await loc.evaluate(fn);
  if (!frameBox || !pt) throw new Error('point not found');
  return { x: frameBox.x + pt.x, y: frameBox.y + pt.y };
}

/** A stand-in for a text locator in the canvas: clicking lands just after its last character and typing goes
 * through the keyboard, so r.type() adds to the end of the text. */
export function atEnd(p: Page, loc: Locator): Locator {
  const point = () =>
    framePoint(p, loc, (el) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let last: Text | null = null;
      for (let n = walker.nextNode(); n; n = walker.nextNode()) if ((n.nodeValue ?? '').trim()) last = n as Text;
      if (!last) return null;
      const range = document.createRange();
      range.setStart(last, Math.max(0, last.length - 1));
      range.setEnd(last, last.length);
      const b = range.getBoundingClientRect();
      return { x: b.right + 2, y: b.top + b.height / 2 };
    });
  return new Proxy(loc, {
    get(t, k) {
      if (k === 'click' || k === 'tap')
        return async () => {
          const pt = await point();
          await p.mouse.click(pt.x, pt.y);
        };
      if (k === 'pressSequentially') return async (text: string, o?: { delay?: number }) => p.keyboard.type(text, { delay: o?.delay ?? 35 });
      if (k === 'fill') return async () => {};
      if (k === 'boundingBox')
        return async () => {
          const pt = await point();
          return { x: pt.x - 8, y: pt.y - 12, width: 16, height: 24 };
        };
      const v = Reflect.get(t, k);
      return typeof v === 'function' ? v.bind(t) : v;
    },
  });
}

/** A stand-in for a spot inside an element (fractions of its box): the cursor goes there and clicks there. */
export function spot(loc: Locator, fx: number, fy: number): Locator {
  return new Proxy(loc, {
    get(t, k) {
      if (k === 'click' || k === 'tap')
        return async () => {
          const b = await t.boundingBox();
          if (!b) throw new Error('spot: no box');
          await t.click({ position: { x: b.width * fx, y: b.height * fy } });
        };
      if (k === 'boundingBox')
        return async () => {
          const b = await t.boundingBox();
          if (!b) return null;
          return { x: b.x + b.width * fx - 8, y: b.y + b.height * fy - 8, width: 16, height: 16 };
        };
      const v = Reflect.get(t, k);
      return typeof v === 'function' ? v.bind(t) : v;
    },
  });
}

/** Select some words inside a canvas element, as a person would by dragging over them. */
export async function selectWords(loc: Locator, words: string) {
  await loc.evaluate((el, w) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const i = (n.nodeValue ?? '').indexOf(w);
      if (i >= 0) {
        const range = document.createRange();
        range.setStart(n, i);
        range.setEnd(n, i + w.length);
        const s = getSelection()!;
        s.removeAllRanges();
        s.addRange(range);
        document.dispatchEvent(new Event('selectionchange'));
        return;
      }
    }
    throw new Error(`"${w}" not found`);
  }, words);
}

/** The first visible thing on the page: scroll a canvas section to the top of the editor view. */
export async function scrollTo(r: Rec, section: Locator) {
  await section.evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await r.wait(800);
}

/** A stand-in for some words inside a canvas element: its box is the words' box (for the cursor and points). */
export function wordsAt(p: Page, loc: Locator, words: string): Locator {
  const box = async () => {
    const frameBox = await p.locator('main iframe').first().boundingBox();
    const b = await loc.evaluate((el, w) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const i = (n.nodeValue ?? '').indexOf(w);
        if (i >= 0) {
          const range = document.createRange();
          range.setStart(n, i);
          range.setEnd(n, i + w.length);
          const r = range.getBoundingClientRect();
          return { x: r.x, y: r.y, width: r.width, height: r.height };
        }
      }
      return null;
    }, words);
    if (!frameBox || !b) return null;
    return { x: frameBox.x + b.x, y: frameBox.y + b.y, width: b.width, height: b.height };
  };
  return new Proxy(loc, {
    get(t, k) {
      if (k === 'boundingBox') return box;
      const v = Reflect.get(t, k);
      return typeof v === 'function' ? v.bind(t) : v;
    },
  });
}
