// 3.7 Errei, e agora? Histórico de versões. Setup publishes a mistake on "Sobre nós" (a paragraph deleted by
// accident); the video compares versions, uses "Restaurar no rascunho", explains "Restaurar e publicar agora", and
// publishes, which puts "Sobre nós" back to the original.
import { defineVideo } from '../../lib/rec';
import { SOBRE, clean, original, press, publishPage, resetPage, rest, scrollTo, setField } from '../_editar/lib';

export default defineVideo({
  id: '3.7',
  slug: 'historico-de-versoes',
  module: 3,
  title: 'Errei, e agora? Histórico de versões',
  device: 'desktop',
  tip: 'Antes de uma mudança grande, como trocar todos os textos de uma página, dê um nome à versão atual. Fica fácil achar depois.',
  async run(r) {
    const p = r.page;
    await resetPage(r, SOBRE);
    const body: string = original(SOBRE).sections.find((s: { id: string }) => s.id === 's_story').data.body;
    const firstParagraph = body.slice(0, body.indexOf('</p>') + 4);
    await setField(r, SOBRE, 's_story', 'body', firstParagraph);
    await publishPage(r, SOBRE);

    await r.open(`/store/edit?doc=${SOBRE}`);
    await clean(p);
    const banner = p.getByRole('banner').first();
    const frame = p.frameLocator('iframe[title="Tela da página"]');
    const copy = p.frameLocator('iframe[title="Selected copy"]');
    const story = frame.locator('[data-ve-section="s_story"]');
    const bodyEl = story.locator('[data-ve-bind="s:s_story:body"]');
    await scrollTo(r, story);
    await rest(p);

    await r.say('Marcelo, Roberta: imaginem que alguém apagou, sem querer, um parágrafo da história da Boca. E publicou. O texto sumiu do site.', {
      point: [[bodyEl, 'um parágrafo']],
    });
    const clock = banner.getByRole('button', { name: /Histórico de versões/ });
    await r.say('Calma. O editor guarda todas as versões publicadas da página. É o Histórico de versões, este relógio aqui no alto.', {
      point: [[clock, 'este relógio']],
    });
    await r.act(
      async () => {
        await clock.click();
        await p.waitForTimeout(1500);
        await copy.locator('section:has-text("Balcão de bairro")').first().evaluate((el) => el.scrollIntoView({ block: 'start' })).catch(() => {});
        await p.waitForTimeout(800);
        await clean(p);
        await rest(p);
      },
      'Clique no relógio.',
      { target: clock },
    );
    const panel = p.getByRole('complementary', { name: 'Histórico de versões' });
    const versions = panel.getByRole('button', { name: /^Versão \d+/ });
    await r.say('À direita aparece a lista de versões, da mais nova para a mais antiga. A de cima, marcada como Publicado, é a que está no ar agora.', {
      point: [
        [panel.getByRole('listbox', { name: 'Versões ao longo do tempo' }), 'lista de versões'],
        [versions.first(), 'marcada como Publicado'],
      ],
    });
    const change = panel.getByRole('button', { name: /^Texto e foto/ }).first();
    await r.say('Embaixo, ela mostra o que mudou em relação à versão anterior. O trecho riscado é o parágrafo que foi apagado.', {
      point: [[change, 'trecho riscado']],
    });
    await r.act(
      async () => {
        await versions.nth(1).click();
        await p.waitForTimeout(1500);
        const sec = copy.locator('[data-ve-section="s_story"], [data-ve-sid="s_story"], section:has-text("Balcão de bairro")').first();
        await sec.evaluate((el) => el.scrollIntoView({ block: 'start' })).catch(() => {});
        await p.waitForTimeout(800);
        await clean(p);
        await rest(p);
      },
      'Clique na versão anterior, a de antes do erro.',
      { target: versions.nth(1) },
    );
    const copyBody = copy.getByText(/O jeito continua o mesmo/).first();
    await r.say('A página mostra essa versão, com o parágrafo no lugar. No alto, Destacar marca as diferenças, e Lado a lado mostra as duas versões juntas.', {
      point: [
        [copyBody, 'parágrafo no lugar'],
        [p.getByRole('radio', { name: 'Destacar' }), 'Destacar'],
        [p.getByRole('radio', { name: 'Lado a lado' }), 'Lado a lado'],
      ],
    });
    const restore = panel.getByRole('button', { name: /^Restore$|^Restaurar$/ }).first();
    await press(r, restore, 'Para voltar a ela, clique no botão de restaurar, aqui embaixo.');
    const dlg = p.getByRole('dialog').filter({ has: p.getByRole('button', { name: 'Restaurar no rascunho' }) });
    const safe = dlg.getByRole('button', { name: 'Restaurar no rascunho' });
    await r.say('Restaurar no rascunho é o caminho seguro. O rascunho fica igual a essa versão, e nada muda no site até você publicar.', {
      point: [
        [safe, 'Restaurar no rascunho'],
        [dlg.getByText(/Nada muda no site publicado/), 'nada muda no site'],
      ],
    });
    const more = dlg.getByRole('button', { name: 'Mais formas de restaurar' });
    await press(r, more, 'A setinha do lado mostra a outra forma.');
    const now = p.getByRole('menuitem', { name: /Restaurar e publicar agora/ });
    await r.say('Restaurar e publicar agora coloca a versão no ar na mesma hora. Use quando tiver certeza e o erro estiver atrapalhando os clientes.', {
      point: [[now, 'Restaurar e publicar agora']],
    });
    await r.act(
      async () => {
        await p.keyboard.press('Escape');
        await p.waitForTimeout(400);
        if (!(await safe.isVisible().catch(() => false))) await press(r, restore, 'x').catch(() => {});
        await safe.click();
        await p.waitForTimeout(1500);
        await clean(p);
        await rest(p);
      },
      'Hoje vamos pelo caminho seguro: Restaurar no rascunho.',
      { target: safe },
    );
    const draftRow = panel.getByRole('button', { name: /^Rascunho atual/ }).first();
    const restored = frame.getByText(/O jeito continua o mesmo/).first();
    await r.say('O parágrafo voltou, marcado em verde. No histórico, aparece o Rascunho atual, ainda fora do ar.', {
      point: [
        [restored, 'parágrafo voltou'],
        [draftRow, 'Rascunho atual'],
      ],
    });
    await r.act(
      async () => {
        await panel.getByRole('button', { name: 'Continuar editando' }).click();
        await banner.getByRole('button', { name: /^Publicar página/ }).waitFor();
        await p.waitForTimeout(1000);
        await clean(p);
        await scrollTo(r, story);
        await rest(p);
      },
      'Clique em Continuar editando para voltar ao editor.',
      { target: panel.getByRole('button', { name: 'Continuar editando' }) },
    );
    const publish = banner.getByRole('button', { name: /^Publicar página/ });
    await r.act(
      async () => {
        await publish.click();
        await banner.getByRole('button', { name: /^Publicado/ }).first().waitFor({ timeout: 20_000 });
        await p.waitForTimeout(1500);
        await clean(p);
        await rest(p);
      },
      'Agora é só publicar, como no vídeo anterior. Clique em Publicar página.',
      { target: publish },
    );
    await r.say('Pronto: o site voltou a ser como era. E a versão com o erro continua guardada no histórico, caso precise dela.', {
      point: [
        [banner.getByRole('button', { name: /^Publicado/ }).first(), 'voltou a ser como era'],
        [clock, 'histórico'],
      ],
    });
  },
});
