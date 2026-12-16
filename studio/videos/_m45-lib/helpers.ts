// Helpers for modules 4 and 5 (páginas, menus). No script.ts here, so the CLI skips this folder.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import type { Page } from 'playwright';
import type { Rec } from '../../lib/rec';

export const EXAMPLE_TITLE = 'Promoções de fim de ano';
/** Slugs the example page has during 4.1–4.3. */
export const EXAMPLE_SLUGS = ['promocoes-de-fim-de-ano', 'promocoes'];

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
      const res = await req.post(base + path, { headers, data });
      if (!res.ok()) throw new Error(`POST ${path}: ${res.status()} ${await res.text()}`);
      return res.json();
    },
  };
}

export async function state(r: Rec) {
  return (await api(r).get('/admin/api/bootstrap')).state;
}

export async function ops(r: Rec, list: unknown[]) {
  if (!list.length) return;
  return api(r).post('/admin/api/ops', { clientId: 'videos-4', batchId: `v4-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, ops: list });
}

export async function publishDocs(r: Rec, docIds: string[]) {
  return api(r).post('/admin/api/publish', { docIds });
}

/** The example page's doc, if it exists. */
export async function examplePage(r: Rec) {
  const docs = (await state(r)).docs as Record<string, any>;
  return Object.values(docs).find((d) => d.kind === 'page' && (d.title === EXAMPLE_TITLE || EXAMPLE_SLUGS.includes(d.slug))) ?? null;
}

/** The SEO the example page gets in 4.2 (4.3 starts from it). */
export const SEO_42 = {
  title: 'Promoções de fim de ano em Niterói | Boca dos Parafusos',
  description: 'Parafusos, buchas e ferramentas com preço especial até 31 de dezembro. Peça seu orçamento pelo WhatsApp e retire em Itaipu ou Piratininga.',
  keyword: 'promoção parafusos Niterói',
  image: { src: '/uploads/iv1~cHJqX29iNHZqY2Zka3E~trw2hzw487-boca-parafusos.webp', alt: 'Boca parafusos' },
};

/** What is waiting for Publicar: changed docs (by anyone) and published pages deleted in the draft. */
export async function pending(r: Rec) {
  const b = await api(r).get('/admin/api/bootstrap');
  const docs = Object.values(b.state.docs as Record<string, any>).filter((d) => d.rev !== d.publishedRev);
  return { docs, deletes: (b.publishState?.pendingDeletes ?? []) as { id: string; title: string }[], siteDirty: !!b.publishState?.siteDirty };
}

/** Top-level site paths (e.g. "settings.redirects") where the draft differs from the live release. Read-only query
 * of the local development database; [] when nothing differs, null when it can't tell. */
export async function siteDiff(r: Rec): Promise<string[] | null> {
  try {
    const pw = readFileSync('/Users/coreybaines/wb-tut/rec/data/development/postgres-password', 'utf8').trim();
    const out = execFileSync(
      'psql',
      ['-h', '127.0.0.1', '-p', '55432', '-U', 'webbuildr', 'webbuildr_dev', '-At', '-c',
        "SELECT r.site_json FROM project_meta m JOIN releases r ON r.project_id=m.project_id AND r.id=m.value WHERE m.project_id='prj_ob4vjcfdkq' AND m.key='current_release'"],
      { env: { ...process.env, PGPASSWORD: pw }, encoding: 'utf8' },
    );
    const live = JSON.parse(out);
    const draft = (await state(r)).site;
    const diffs: string[] = [];
    for (const k of new Set([...Object.keys(live), ...Object.keys(draft)])) {
      if (k !== 'settings') {
        if (JSON.stringify(live[k]) !== JSON.stringify(draft[k])) diffs.push(k);
        continue;
      }
      for (const s of new Set([...Object.keys(live.settings ?? {}), ...Object.keys(draft.settings ?? {})]))
        if (JSON.stringify(live.settings?.[s] ?? null) !== JSON.stringify(draft.settings?.[s] ?? null)) diffs.push(`settings.${s}`);
    }
    return diffs;
  } catch {
    return null;
  }
}

/** Nothing but our own work is waiting for "Publicar tudo": no changed docs, only the example page deleted, and the
 * site differs from the live one only in its redirects (which this video changes). */
export async function onlyOursPending(r: Rec) {
  const p = await pending(r);
  if (p.docs.length || p.deletes.some((d) => d.title !== EXAMPLE_TITLE)) return false;
  if (!p.siteDirty) return true;
  const d = await siteDiff(r);
  return !!d && d.every((x) => x === 'settings.redirects');
}

/** Publish everything, but only when what's waiting is our own (see onlyOursPending). */
export async function publishAllIfOurs(r: Rec) {
  const p = await pending(r);
  if (!p.docs.length && !p.deletes.length && !p.siteDirty) return true;
  if (!(await onlyOursPending(r))) return false;
  await api(r).post('/admin/api/publish', {});
  return true;
}

/** A deleted page stays live until a full publish. Run one only when nothing but our own deletes is waiting. */
export async function purgeIfSafe(r: Rec) {
  const p = await pending(r);
  if (!p.deletes.length) return true;
  if (!(await onlyOursPending(r))) {
    process.stdout.write(`    ! not publishing the delete: other changes are waiting (${p.docs.map((d) => d.title).join(', ')}${p.siteDirty ? ', site settings' : ''})\n`);
    return false;
  }
  await api(r).post('/admin/api/publish', {});
  return true;
}

/** Delete the example page (draft and, if it was published and nothing else waits, live) and its redirects. Off camera. */
export async function removeExample(r: Rec) {
  for (let i = 0; i < 3; i++) {
    const doc = await examplePage(r);
    if (!doc) break;
    await ops(r, [{ op: 'doc.delete', docId: doc.id }]);
  }
  await removeRedirects(r);
  await purgeIfSafe(r);
}

/** Remove redirects that point from or to the example page's addresses. */
export async function removeRedirects(r: Rec) {
  const s = await state(r);
  const list: any[] = s.site.settings.redirects ?? [];
  const mine = list.filter((x) => EXAMPLE_SLUGS.some((slug) => String(x.from ?? '').includes(slug) || String(x.to ?? '').includes(slug)));
  if (!mine.length) return;
  const keep = list.filter((x) => !mine.includes(x));
  await ops(r, [{ op: 'site.set', path: 'settings.redirects', value: keep.length ? keep : null }]);
}

/** The text put on the example page between 4.1 and 4.2 (a heading, a sentence and a WhatsApp button), so it isn't empty. */
export const EXAMPLE_SECTION = {
  id: 's_promo',
  type: 'boca-oficina:page',
  preset: 'default',
  data: {
    heading: 'Promoções de fim de ano',
    body: 'Parafusos, buchas e ferramentas com preço especial até 31 de dezembro, nas lojas de Itaipu e Piratininga. Peça seu orçamento pelo WhatsApp.',
    primaryCta: {
      label: 'Pedir no WhatsApp',
      href: 'https://wa.me/5521999487351?text=Ol%C3%A1%21%20Vim%20do%20site%20e%20quero%20saber%20das%20promo%C3%A7%C3%B5es%20de%20fim%20de%20ano.',
      newTab: true,
    },
    secondaryCta: { label: 'Ofertas da semana', href: '/ofertas' },
  },
};

/** Make sure the example page exists under Ofertas with its one section, at slug `slug`, with the SEO given
 * (default: none). Returns its id. Off camera. */
export async function ensureExample(r: Rec, opts: { slug?: string; seo?: Record<string, unknown> | null; publish?: boolean } = {}) {
  const slug = opts.slug ?? EXAMPLE_SLUGS[0];
  let doc = await examplePage(r);
  if (!doc) {
    const id = `p_promo${Math.random().toString(36).slice(2, 7)}`;
    await ops(r, [
      {
        op: 'doc.create',
        doc: {
          id, kind: 'page', title: EXAMPLE_TITLE, slug, template: 'boca-oficina:blank', nav: 'main', order: 0, parentId: 'p_ofertas', sections: [],
          rev: 0, publishedRev: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
        },
      },
    ]);
    doc = await examplePage(r);
  }
  const list: unknown[] = [];
  if (!doc.sections.length) list.push({ op: 'section.insert', docId: doc.id, index: 0, section: EXAMPLE_SECTION });
  if (doc.slug !== slug) list.push({ op: 'doc.update', docId: doc.id, patch: { slug } });
  if (opts.seo !== undefined && JSON.stringify(doc.seo ?? null) !== JSON.stringify(opts.seo)) list.push({ op: 'doc.update', docId: doc.id, patch: { seo: opts.seo } });
  await ops(r, list);
  if (opts.publish) await publishDocs(r, [doc.id]);
  return doc.id as string;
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

/** The local builder is a Vite dev server, and other people edit its files while we film: each change reloads the
 * editor and closes open panels mid-take. Keep Vite's reload socket (ws://host/?token=…) open but silent in this
 * browser only; the editor's own live sync (/admin/ws…) is untouched. Call before the first r.open(). */
export async function noDevReloads(r: Rec) {
  const port = new URL(r.cfg.adminBase).port;
  await r.context.routeWebSocket((u) => u.port === port && !u.pathname.startsWith('/admin'), () => {});
}
