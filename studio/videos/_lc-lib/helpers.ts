// Helpers for L.5 and L.6 (agent C). No script.ts here, so the CLI skips this folder.
// Off-camera work as the example shopper "Cliente Exemplo" (a customer account on the local shop, made by
// wb-tut/later/agent-c/member-signup.mjs): buy with a test card and delivery, ask for a return.
import type { Rec } from '../../lib/rec';

export const MAILPIT = 'http://127.0.0.1:18025';
export const SHOPPER = { name: 'Cliente Exemplo', email: 'cliente.exemplo@exemplo.com.br', phone: '(21) 99999-0000', cpf: '111.444.777-35' };
/** The shopper's signed-in session on the shop (refreshed by member-signup.mjs when it runs out). */
export const SHOPPER_STATE = '/Users/coreybaines/wb-tut/later/agent-c/member-state.json';
/** Off-camera scripts that drive the shop as the shopper (plain Node, so a take and a rehearsal share them). */
const AGENT_C = '/Users/coreybaines/wb-tut/later/agent-c';

/** Runs one of agent C's off-camera shop scripts and returns its last line as JSON. */
async function shopScript(name: string, args: string[] = []): Promise<Record<string, string>> {
  const { execFile } = await import('node:child_process');
  const out = await new Promise<string>((ok, fail) =>
    execFile('node', [`${AGENT_C}/${name}`, ...args], { timeout: 180_000, maxBuffer: 4 << 20 }, (err, stdout, stderr) =>
      err ? fail(new Error(`${name}: ${err.message}\n${stderr.slice(-800)}\n${stdout.slice(-800)}`)) : ok(stdout),
    ),
  );
  const last = out.trim().split('\n').pop() ?? '{}';
  return JSON.parse(last);
}

/** Off camera: the shopper buys on the shop with delivery and the test card. Returns the order's number and id. */
export async function placeTestOrder(_r: Rec): Promise<{ number: string; id: string }> {
  const o = await shopScript('buy.mjs');
  if (!o.number) throw new Error(`No order from buy.mjs: ${JSON.stringify(o)}`);
  return { number: o.number, id: o.id };
}

/** Off camera: the shopper asks for a return of one item of an order from their account. */
export async function requestReturn(_r: Rec, orderNumber: string): Promise<void> {
  await shopScript('return.mjs', [orderNumber]);
}

/** Mailpit's HTML view of the newest e-mail to `to` since `since` (ms) whose subject matches. */
export async function mailUrl(to: string, subject: RegExp, since: number): Promise<string> {
  for (let i = 0; i < 60; i++) {
    const res = await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:${to}`)}`);
    const j = (await res.json()) as { messages: { ID: string; Subject: string; Created: string }[] };
    const m = j.messages.find((x) => Date.parse(x.Created) >= since && subject.test(x.Subject));
    if (m) return `${MAILPIT}/view/${m.ID}.html`;
    await new Promise((ok) => setTimeout(ok, 1000));
  }
  throw new Error(`No e-mail to ${to} matching ${subject}`);
}

/**
 * The local server writes the shop's address without its port (http://store.localhost/…) into e-mails, so Mailpit
 * shows a broken logo. Serve those requests from the shop's real local address (same files, same server).
 */
export async function localShopAssets(r: Rec) {
  const shop = new URL(r.cfg.siteBase);
  await r.context.route(/^http:\/\/store\.localhost\/.*/, async (route) => {
    const u = new URL(route.request().url());
    u.port = shop.port;
    try {
      await route.fulfill({ response: await route.fetch({ url: u.href }) });
    } catch {
      await route.abort().catch(() => {});
    }
  });
}

/**
 * Opens Comércio › Pedidos and waits for its tabs. The local API restarts whenever a fix lands; a page that loaded
 * during a restart shows skeletons, so it is loaded again (off camera) until the tabs are there.
 */
export async function openOrders(r: Rec) {
  const tabs = r.page.getByRole('main').getByRole('navigation', { name: 'Seções' });
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 30; j++) {
      const ok = await r.page.request.get(new URL('/admin/api/me', r.cfg.adminBase).href).then((x) => x.ok()).catch(() => false);
      if (ok) break;
      await new Promise((done) => setTimeout(done, 2000));
    }
    if (i === 0) await r.open('/store/commerce/orders');
    else await r.page.reload({ waitUntil: 'domcontentloaded' });
    if (await tabs.waitFor({ timeout: 10_000 }).then(() => true).catch(() => false)) return;
  }
  throw new Error('Comércio › Pedidos did not load');
}

/** Off camera: Comércio › Configurações › Imposto back to "Nenhum ainda", no CNPJ and no série (after L.5's take). */
export async function resetTax(): Promise<void> {
  await shopScript('reset-tax.mjs');
}
