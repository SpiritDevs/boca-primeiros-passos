// 11.5 Complementos para ativar depois. Configurações › Temas e plugins › Plugins: the add-ons Boca uses, then
// "Mais plugins para adicionar" (Blog, Contagem regressiva, Agendas); Barra de avisos as the example: Adicionar a este
// site, switch on, insert it in the editor (Loja Itaipu › Adicionar seção › Aviso), delete it, switch off.
// Off camera: the bar's English sample message becomes Boca's (narrated); toasts that still name the plugin in English
// ("Added Announcement bar") are closed before the next screenshot; afterwards everything is put back as it was
// (no bar section, plugins setting as before, the plugin taken off the site). Nothing is published.
import type { Page } from 'playwright';
import { defineVideo } from '../../lib/rec';
import { prepare } from '../_m10-lib/helpers';
import { ops, restoreBar, siteState } from '../_m11-lib/helpers';

/** Close the toasts on screen (some still name the plugin in English) before the next screenshot. */
async function dropToasts(p: Page) {
  await p.waitForTimeout(400);
  for (let i = 0; i < 30; i++) {
    const toasts = p.locator('[data-sonner-toast]');
    if (!(await toasts.count())) return;
    const close = p.locator('[data-sonner-toast] [data-close-button]');
    if (await close.count()) await close.first().click({ force: true }).catch(() => {});
    else await p.keyboard.press('Escape').catch(() => {});
    await p.waitForTimeout(300);
  }
}

/** Moves the real mouse onto the top edge of a canvas section so the editor offers "Adicionar seção" there. */
async function topEdge(p: Page, frameSel: string) {
  const sec = p.frameLocator('main iframe').locator(frameSel).first();
  await sec.evaluate((el) => el.ownerDocument.defaultView!.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }));
  await p.waitForTimeout(500);
  const bb = (await sec.boundingBox())!;
  await p.mouse.move(bb.x + bb.width / 2, bb.y + 10);
  await p.waitForTimeout(250);
  await p.mouse.move(bb.x + bb.width / 2, bb.y + 2);
  await p.getByRole('button', { name: 'Adicionar seção', exact: true }).waitFor();
  await p.waitForTimeout(400);
}

export default defineVideo({
  id: '11.5',
  slug: 'complementos-para-depois',
  module: 11,
  title: 'Complementos para ativar depois',
  device: 'desktop',
  tip: 'Use a Barra de avisos nas semanas de feriado: Natal, Ano-Novo, Carnaval. Um aviso no alto evita a viagem perdida de quem ia buscar o material na loja.',
  async run(r) {
    const p = r.page;
    await prepare(r);
    const before = await siteState(r);
    const plugins0 = structuredClone(before.state.site.settings.plugins as Record<string, unknown>);
    const extensions = (await r.page.request.get(new URL('/admin/api/extensions?project=store', r.cfg.adminBase).href)).ok();
    void extensions;
    const wasAdded = 'announcement-bar' in plugins0;
    try {
      await r.open('/store');
      await r.wait(1500);
      await r.click(p.getByRole('button', { name: 'Configurações do site' }), 'Marcelo, Roberta: o site tem outros complementos, prontos para ligar quando precisarem. Clique na engrenagem, embaixo à esquerda.');
      await r.wait(800);
      await r.click(p.getByText('Temas e plugins', { exact: true }).first(), 'Clique em Temas e plugins.');
      await r.wait(800);
      await r.click(p.getByText(/^Plugins/).first(), 'Abra a aba Plugins.');
      await r.wait(800);
      const card = (name: string) => p.locator('article').filter({ hasText: name }).first();
      const title = (name: string) => card(name).getByText(name, { exact: true }).first();
      await r.say('No alto ficam os complementos que a Boca já usa, como Comércio e Formulários. Cada um tem a sua chave, ligada.', {
        point: [
          [title('Comércio'), 'Comércio'],
          [title('Formulários'), 'Formulários'],
          [card('Comércio').getByRole('switch').first(), 'a sua chave'],
        ],
      });
      const more = p.getByText('Mais plugins para adicionar', { exact: true });
      await r.scroll(more, 'Desça até Mais plugins para adicionar.', { align: 0.12 });
      await r.say('Estes ainda não estão no site. Eles chegam desligados, e você liga quando precisar.', {
        point: [[p.getByText(/Eles chegam desativados/).first(), 'chegam desligados']],
      });
      await r.say('O Blog serve para dicas e novidades da loja. A Contagem regressiva, para uma inauguração ou um saldão.', {
        point: [
          [title('Blog'), 'O Blog'],
          [title('Contagem regressiva'), 'A Contagem regressiva'],
        ],
      });
      await r.scroll(card('Agendas'), 'Mais abaixo…', { align: 0.45 });
      await r.say('Agendas programa uma mudança no site para um dia e uma hora: uma promoção que começa e termina sozinha.', {
        point: [[title('Agendas'), 'Agendas']],
      });
      await r.scroll(card('Barra de avisos'), 'Vamos ver um exemplo, a Barra de avisos. Volte para cima.', { align: 0.3 });
      await r.say('Ela é uma faixa fina no alto de todas as páginas. Ótima para avisar de feriado.', {
        point: [[title('Barra de avisos'), 'faixa fina']],
      });
      const addBtn = card('Barra de avisos').getByText('Adicionar a este site', { exact: true });
      await r.act(
        async () => {
          await addBtn.click();
          await p.waitForTimeout(1500);
          await dropToasts(p);
          await card('Barra de avisos').evaluate((el) => el.scrollIntoView({ block: 'center' }));
          await p.waitForTimeout(500);
        },
        'Clique em Adicionar a este site.',
        { target: addBtn },
      );
      const sw = card('Barra de avisos').getByRole('switch').first();
      await r.say('Ela entra na lista dos seus complementos, ainda desligada.', {
        point: [[card('Barra de avisos').getByText('Desativado', { exact: true }).first(), 'ainda desligada']],
      });
      await r.act(
        async () => {
          await sw.click();
          await p.waitForTimeout(1200);
          await dropToasts(p);
        },
        'Clique na chave para ligar.',
        { target: sw },
      );
      await r.say('Pronto: Ativado para este site. Agora a barra aparece no editor.', {
        point: [[card('Barra de avisos').getByText('Ativado para este site', { exact: true }).first(), 'Ativado para este site']],
      });
      await r.open('/store/edit?doc=p_itaipu');
      await r.wait(3500);
      const side = p.locator('aside').first();
      await r.say('No editor, abra uma página qualquer. Aqui, a da loja de Itaipu.', {
        point: [[side.getByText('Loja Itaipu', { exact: true }).first(), 'a da loja de Itaipu']],
      });
      const f = p.frameLocator('main iframe');
      const shops = f.locator('[data-ve-type="boca-oficina:shops"]').first();
      await r.act(() => topEdge(p, '[data-ve-type="boca-oficina:shops"]'), 'Passe o mouse na borda de cima da primeira seção.', { target: shops, press: false });
      await r.click(p.getByRole('button', { name: 'Adicionar seção', exact: true }).first(), 'Clique em Adicionar seção.');
      const lib = p.getByRole('dialog', { name: 'Adicionar seção' });
      await lib.waitFor();
      await r.wait(700);
      await r.type(lib.getByRole('searchbox').or(lib.getByPlaceholder(/Pesquise/)).first(), 'aviso', 'Na busca, digite aviso.');
      await r.wait(900);
      const preset = (n: RegExp) => lib.getByText(n).first();
      await r.say('Aparecem três desenhos da barra: Evento, Aviso e Oferta.', {
        point: [
          [preset(/^Evento —/), 'Evento'],
          [preset(/^Aviso —/), 'Aviso'],
          [preset(/^Oferta —/), 'Oferta'],
        ],
      });
      const message = 'Natal: dias 24 e 31 as lojas fecham às <strong>13h</strong>. Peça seu orçamento antes pelo WhatsApp.';
      await r.act(
        async () => {
          await preset(/^Aviso —/).click();
          const bar = f.locator('[data-ve-type="announcement-bar:bar"]').first();
          await bar.waitFor({ timeout: 15_000 });
          // Off camera: the design's English sample message becomes Boca's. The narration says so.
          const g = (await siteState(r)).state.docs.globals;
          const sec = (g.sections as any[]).find((s) => s.type === 'announcement-bar:bar');
          await ops(r, [{ op: 'section.set', docId: 'globals', sectionId: sec.id, path: 'message', value: message }], 'm11-bar');
          await f.getByText(/Natal: dias 24 e 31/).first().waitFor();
          await dropToasts(p);
          await p.mouse.move(700, 700);
          await p.waitForTimeout(600);
        },
        'Escolha Aviso.',
        { target: preset(/^Aviso —/) },
      );
      const barText = f.getByText(/Natal: dias 24 e 31/).first();
      await r.say('A barra aparece no alto, e vale para todas as páginas do site. O texto de exemplo nós já trocamos pelo aviso de Natal.', {
        point: [
          [barText, 'A barra aparece no alto'],
          [p.getByText('em todas as páginas').first(), 'todas as páginas'],
        ],
      });
      await r.say('Para mudar a mensagem, clique nela e escreva. Ela só vai para o site quando você publicar.', {
        point: [
          [barText, 'clique nela'],
          [p.getByRole('button', { name: 'Publicar página' }), 'quando você publicar'],
        ],
      });
      await r.click(barText, 'Como o Natal ainda não chegou, vamos tirar. Clique na barra…', { at: 0.6 });
      await r.wait(500);
      await r.click(p.getByRole('button', { name: 'Excluir' }).first(), 'e na lixeira.');
      await r.wait(800);
      await r.act(dropToasts.bind(null, p), 'A barra sumiu.', {});
      await r.open('/store/settings/extensions/plugins');
      await r.wait(2500);
      await card('Barra de avisos').evaluate((el) => el.scrollIntoView({ block: 'center' }));
      await r.wait(500);
      const sw2 = card('Barra de avisos').getByRole('switch').first();
      await r.act(
        async () => {
          await sw2.click();
          await p.waitForTimeout(1200);
          await dropToasts(p);
        },
        'Se não for usar tão cedo, volte em Temas e plugins e desligue a chave.',
        { target: sw2 },
      );
      await r.say('Desligada. No próximo feriado, é só ligar de novo e escrever o aviso.', {
        point: [[card('Barra de avisos').getByText('Desativado', { exact: true }).first(), 'Desligada']],
        hold: 0.5,
      });
    } finally {
      console.log(`11.5: ${await restoreBar(r, plugins0, wasAdded)}`);
    }
  },
});
