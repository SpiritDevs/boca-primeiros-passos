// Helpers for videos 2.2, 2.3, 11.4 and 12.x (no script.ts here, so the CLI skips this folder).
import type { BrowserContext, Page, Request } from 'playwright';
import type { Rec } from '../../lib/rec';
import { mailedCode } from '../_m1-lib/helpers';

export const ORG = 'org_r2f0649cma';
export const PROJECT = 'prj_ob4vjcfdkq';
/** The example people's password on the local copy (set in video 1.1). Typed off camera, never shown or spoken. */
const SENHA = 'Boca-Exemplo-2026!';

export const PEOPLE = {
  funcionario: { id: 'u_gzfajry54a', email: 'funcionario@exemplo.com.br', name: 'Funcionário Exemplo' },
  rafael: { id: 'u_rmdubonda1', email: 'rafael@exemplo.com.br', name: 'Rafael Exemplo' },
  beatriz: { id: 'u_ym5661epvj', email: 'beatriz@exemplo.com.br', name: 'Beatriz Exemplo' },
} as const;

export const ROLE_PERMISSIONS: Record<string, string[]> = {
  editor: ['content.edit', 'pages.manage', 'publish', 'content.translate', 'content.translations.approve', 'media.upload', 'media.manage', 'analytics.view', 'feedback.comment', 'feedback.share', 'work.request', 'files.view', 'files.upload', 'apps.deploy'],
  contributor: ['content.edit', 'content.translate', 'media.upload', 'feedback.comment', 'files.view', 'files.upload'],
};

/** Calls the admin API with the recording account's cookies (off camera). */
export async function api(r: Rec, method: string, path: string, data?: unknown, page: Page = r.page) {
  const res = await page.request.fetch(new URL(path, r.cfg.adminBase).href, {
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

/** Sets an example person's role on the Boca site (off camera), so every take starts the same. */
export async function setSiteRole(r: Rec, userId: string, roleId: 'editor' | 'contributor') {
  return api(r, 'PATCH', `/admin/api/orgs/${ORG}/users/${userId}`, {
    projects: [{ projectId: PROJECT, roleId, permissions: ROLE_PERMISSIONS[roleId] }],
  });
}

type UserRow = { id: string; email: string; status: string; projects: { roleId: string }[] };

/** The organisation's people (off camera). */
export async function people(r: Rec): Promise<UserRow[]> {
  return api(r, 'GET', `/admin/api/orgs/${ORG}/users`);
}

/**
 * Make sure an example person is an active Membro with `roleId` on the Boca site, so a take can start again after
 * a video removed or turned them off. A removed person is invited again and accepts off camera (new browser profile,
 * name, password and the mailed code). Returns their user id.
 */
export async function ensurePerson(r: Rec, who: { email: string; name: string }, roleId: 'editor' | 'contributor' = 'editor') {
  let u = (await people(r)).find((x) => x.email === who.email);
  if (u && u.status === 'invited') {
    await api(r, 'DELETE', `/admin/api/orgs/${ORG}/users/${u.id}`);
    u = undefined;
  }
  if (!u) {
    const inv = await api(r, 'POST', `/admin/api/orgs/${ORG}/invites`, {
      email: who.email,
      name: who.name,
      orgRole: 'member',
      language: 'pt-BR',
      projects: [{ projectId: PROJECT, roleId, permissions: ROLE_PERMISSIONS[roleId] }],
    });
    const ctx = await r.browser.newContext({ locale: 'pt-BR', viewport: { width: 1280, height: 800 } });
    await ctx.addInitScript({ content: 'window.__name = window.__name || function (f) { return f; };' });
    const pg = await ctx.newPage();
    await pg.goto(inv.url, { waitUntil: 'domcontentloaded' });
    await pg.getByLabel('Seu nome').waitFor();
    await pg.getByLabel('Seu nome').fill(who.name);
    await pg.getByLabel('Escolha uma senha').fill(SENHA);
    const t0 = Date.now() - 3000;
    await pg.getByRole('button', { name: 'Continuar' }).click();
    const campo = pg.getByRole('textbox', { name: 'Código de 6 dígitos' });
    await campo.waitFor();
    await campo.pressSequentially(await mailedCode(who.email, t0), { delay: 50 });
    await pg.waitForURL((x) => !x.pathname.startsWith('/invite'), { timeout: 30_000 });
    await ctx.close();
    u = (await people(r)).find((x) => x.email === who.email);
    if (!u) throw new Error(`${who.email} did not join`);
  }
  if (u.status !== 'active') await api(r, 'PATCH', `/admin/api/orgs/${ORG}/users/${u.id}`, { status: 'active' });
  if (u.projects[0]?.roleId !== roleId) await setSiteRole(r, u.id, roleId);
  return u.id;
}

/** Beatriz Exemplo's pending Colaborador invite (from video 2.1), made again off camera if a later video cancelled it. */
export async function ensureBeatrizInvite(r: Rec) {
  if ((await people(r)).some((u) => u.email === PEOPLE.beatriz.email)) return;
  await api(r, 'POST', `/admin/api/orgs/${ORG}/invites`, {
    email: PEOPLE.beatriz.email,
    name: PEOPLE.beatriz.name,
    orgRole: 'member',
    language: 'pt-BR',
    projects: [{ projectId: PROJECT, roleId: 'contributor', permissions: ROLE_PERMISSIONS.contributor }],
  });
}

type Session = { context: BrowserContext; page: Page };

/** Make the recorder's "network quiet" wait follow another context. */
function track(r: Rec, ctx: BrowserContext) {
  const inflight = (r as unknown as { inflight: Map<Request, number> }).inflight;
  ctx.on('request', (req) => {
    if (req.resourceType() === 'eventsource' || req.resourceType() === 'websocket') return;
    inflight.set(req, Date.now());
  });
  ctx.on('requestfinished', (req) => inflight.delete(req));
  ctx.on('requestfailed', (req) => inflight.delete(req));
}

/**
 * A second browser profile signed in as an example person (off camera: e-mail, password and the mailed code, no
 * steps). Same device settings as the recording. Tours are off in it. Returns the session; `use()` switches to it.
 */
export async function signInAs(r: Rec, email: string): Promise<Session> {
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
    reducedMotion: 'no-preference',
    colorScheme: 'light',
    userAgent: await old.evaluate(() => navigator.userAgent),
  });
  await ctx.addInitScript({ content: 'window.__name = window.__name || function (f) { return f; };' });
  await quietToursIn(ctx);
  track(r, ctx);
  const page = await ctx.newPage();
  page.setDefaultTimeout(15_000);
  await page.goto(new URL('/', r.cfg.adminBase).href, { waitUntil: 'domcontentloaded' });
  await page.getByRole('textbox', { name: 'E-mail' }).fill(email);
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByLabel(/Senha/).first().fill(SENHA);
  const t0 = Date.now() - 2000;
  await page.getByRole('button', { name: /Continuar|Entrar/ }).first().click();
  const campo = page.getByRole('textbox', { name: 'Código de 6 dígitos' });
  await campo.waitFor();
  await campo.pressSequentially(await mailedCode(email, t0), { delay: 50 });
  await page.waitForURL((u) => !/login|entrar|verify/i.test(u.pathname) && u.pathname !== '/', { timeout: 20_000 }).catch(() => {});
  await page.waitForTimeout(1500);
  return { context: ctx, page };
}

/** Switch the recorder to a session; returns the session it left (switch back with `use(r, it)`). */
export function use(r: Rec, s: Session): Session {
  const prev = { context: r.context, page: r.page };
  r.context = s.context;
  r.page = s.page;
  return prev;
}

/** Tours off in a context, and nothing it saves about tours reaches the server. */
export async function quietToursIn(ctx: BrowserContext) {
  await ctx.addInitScript({
    content: `try { for (const k of Object.keys(localStorage)) if (k.startsWith('ve:tours')) localStorage.removeItem(k); } catch (e) {}`,
  });
  await ctx.route('**/admin/api/me/tours', async (route) => {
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
      await route.abort().catch(() => {});
    }
  });
  await ctx.addInitScript({
    content: `(() => { const add = () => { const s = document.createElement('style'); s.textContent = '[data-tour="chip"]{display:none!important}'; document.head.appendChild(s); }; if (document.head) add(); else document.addEventListener('DOMContentLoaded', add); })();`,
  });
}
