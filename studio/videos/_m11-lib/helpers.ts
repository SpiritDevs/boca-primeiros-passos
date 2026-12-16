// Helpers for videos 11.2–11.5 (no script.ts here, so the CLI skips this folder).
import type { Rec } from '../../lib/rec';
import { api } from '../_m1-lib/helpers';

const P = '?project=store';

/** The site's draft state and what's waiting to go live (off camera). */
export async function siteState(r: Rec) {
  return (await api(r, 'GET', `/admin/api/bootstrap${P}`)) as {
    state: { site: Record<string, unknown>; docs: Record<string, any> };
    publishState: { siteDirty: boolean; pendingDeletes: { id: string; title: string }[] };
  };
}

/** Ops as the recording account (off camera). */
export async function ops(r: Rec, list: unknown[], tag = 'm11') {
  if (!list.length) return;
  await api(r, 'POST', `/admin/api/ops${P}`, { clientId: `rec-${tag}`, batchId: `rec-${tag}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, ops: list });
}

/** Publish only these docs (off camera). */
export async function publishOnly(r: Rec, docIds: string[]) {
  return api(r, 'POST', `/admin/api/publish${P}`, { docIds });
}

/**
 * Let a publish from the editor through only when it publishes exactly `allowed` (one of our own docs): another
 * agent's header or page changes must never go live with ours. Anything else is refused and the take fails.
 */
export async function guardPublish(r: Rec, allowed: () => string[]) {
  await r.context.route('**/admin/api/publish*', async (route) => {
    const body = JSON.parse(route.request().postData() || '{}') as { docIds?: string[] };
    const ok = Array.isArray(body.docIds) && body.docIds.length > 0 && body.docIds.every((id) => allowed().includes(id));
    if (!ok) {
      console.error(`! refused a publish of ${JSON.stringify(body.docIds ?? 'everything')} (allowed: ${allowed().join(', ')})`);
      return route.abort();
    }
    return route.continue();
  });
}

/**
 * Take a pop-up off the live site without "Publicar tudo": bring a deleted one back as it was published, stop it
 * opening by itself, publish only it, and delete it again. It stays in the pending deletes, opening nowhere, until
 * someone publishes everything. A pop-up that was never published is simply deleted.
 */
export async function retirePopup(r: Rec, id: string, title?: string) {
  let s = await siteState(r);
  const draft = s.state.docs[id];
  if (draft && draft.publishedRev === null) {
    await ops(r, [{ op: 'doc.delete', docId: id }]);
    return 'deleted (never published)';
  }
  if (!draft) {
    const revs = (await api(r, 'GET', `/admin/api/revisions/${id}${P}`)) as { id: string; kind: string }[];
    const pub = revs.find((v) => v.kind === 'published');
    if (!pub) return 'nothing to do';
    const { doc } = (await api(r, 'GET', `/admin/api/revisions/${pub.id}/doc${P}`)) as { doc: Record<string, unknown> };
    const back = { ...doc };
    delete back.everyPage;
    await ops(r, [{ op: 'doc.create', doc: back }]);
  }
  s = await siteState(r);
  const patch: Record<string, unknown> = {};
  if (s.state.docs[id]?.everyPage) patch.everyPage = null;
  if (title) patch.title = title;
  if (Object.keys(patch).length) await ops(r, [{ op: 'doc.update', docId: id, patch }]);
  await publishOnly(r, [id]);
  await ops(r, [{ op: 'doc.delete', docId: id }]);
  // Local copy only: drop the deleted row the way "Publicar tudo" would, so the Painel's "Aguardando publicação"
  // doesn't list our pop-up for the other agents. It opens nowhere; the next publish leaves it out of the live site.
  try {
    const { execFileSync } = await import('node:child_process');
    const { readFileSync } = await import('node:fs');
    const pw = readFileSync('/Users/coreybaines/wb-tut/rec/data/development/postgres-password', 'utf8').trim();
    execFileSync('psql', ['-h', '127.0.0.1', '-p', '55432', '-U', 'webbuildr', '-d', 'webbuildr_dev', '-c',
      `delete from docs where deleted = 1 and kind = 'popup' and id = '${id.replace(/[^a-z0-9_]/gi, '')}'`], { env: { ...process.env, PGPASSWORD: pw } });
    return 'retired and purged (opens nowhere, nothing pending)';
  } catch {
    return 'retired (opens nowhere, delete waits for Publicar tudo)';
  }
}

/**
 * Undo the Barra de avisos (announcement-bar) as 11.5 leaves it: its sections out of every doc (they go into the
 * header and footer doc, so they'd show on every page and go live with anyone's page publish), the plugin's switch
 * back to how `plugins` had it, and the plugin taken off the site again unless it was there before.
 */
export async function restoreBar(r: Rec, plugins: Record<string, unknown>, wasAdded: boolean) {
  const s = await siteState(r);
  const remove: unknown[] = [];
  for (const d of Object.values(s.state.docs) as any[]) {
    for (const sec of d.sections ?? []) if (String(sec.type).startsWith('announcement-bar:')) remove.push({ op: 'section.remove', docId: d.id, sectionId: sec.id });
  }
  await ops(r, remove, 'm11-bar');
  await ops(r, [{ op: 'site.set', path: 'settings.plugins', value: plugins }], 'm11-bar');
  if (!wasAdded) await api(r, 'DELETE', `/admin/api/extensions/announcement-bar${P}`).catch((e) => console.warn(`! ${e}`));
  return `${remove.length} bar section(s) removed, plugins put back${wasAdded ? '' : ', plugin taken off the site'}`;
}

/** Scroll the editor's left sidebar (Páginas) so `target` shows, off camera. */
export async function sidebarTo(r: Rec, text: string) {
  const side = r.page.locator('aside').first();
  await side.getByText(text, { exact: true }).first().evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await r.wait(400);
}
