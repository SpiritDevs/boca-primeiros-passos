// 3.6 Publicar: do rascunho para o site no ar. Publishes the sentence from 3.2 on "Sobre nós" with "Só esta página",
// shows "Opções de publicação" without publishing anything else, then the page on the shop.
import { defineVideo } from '../../lib/rec';
import { SOBRE, clean, original, press, resetPage, rest, scrollTo, setField, wordsAt } from '../_editar/lib';

const SENTENCE = 'Abrimos de segunda a sábado nas duas lojas.';

export default defineVideo({
  id: '3.6',
  slug: 'publicar',
  module: 3,
  title: 'Publicar: do rascunho para o site no ar',
  device: 'desktop',
  tip: 'Publique quando a mudança estiver completa, não a cada palavra. E depois de publicar, abra o site no celular para conferir.',
  async run(r) {
    const p = r.page;
    // Start from the published original, then put the 3.2 sentence back in the draft (one change).
    await resetPage(r, SOBRE);
    const body: string = original(SOBRE).sections.find((s: { id: string }) => s.id === 's_story').data.body;
    await setField(r, SOBRE, 's_story', 'body', body.replace(/por quilo\.<\/p>$/, `por quilo. ${SENTENCE}</p>`));
    await r.open(`/store/edit?doc=${SOBRE}`);
    await clean(p);
    const side = p.getByRole('complementary').first();
    const banner = p.getByRole('banner').first();
    const frame = p.frameLocator('main iframe');
    const story = frame.locator('[data-ve-section="s_story"]');
    const para2 = story.locator('[data-ve-bind="s:s_story:body"] p').nth(1);
    await scrollTo(r, story);
    await rest(p);

    await r.say('No vídeo de textos, a gente escreveu que as lojas abrem de segunda a sábado. Essa frase ainda está só no rascunho: o cliente ainda não vê.', {
      point: [[wordsAt(p, para2, SENTENCE), 'segunda a sábado']],
    });
    await r.say('Dá para saber pelos sinais: o ponto laranja ao lado da página e, no alto, o aviso de alteração não publicada.', {
      point: [
        [side.getByRole('button', { name: 'Sobre nós', exact: true }), 'ponto laranja'],
        [banner.getByRole('button', { name: /alteraç/ }).first(), 'alteração não publicada'],
      ],
    });
    const menu = p.getByRole('button', { name: 'Opções de publicação' });
    await r.say('Para publicar, use o botão Publicar página, no canto. Mas antes, vamos ver as opções.', {
      point: [[banner.getByRole('button', { name: /^Publicar página/ }), 'Publicar página']],
    });
    await press(r, menu, 'Clique na setinha ao lado do botão.');
    const dlg = p.getByRole('dialog').filter({ hasText: 'O que você quer publicar?' });
    const only = dlg.getByRole('radio', { name: /Só esta página/ });
    const all = dlg.getByRole('radio', { name: /Tudo o que está pendente/ });
    await r.say('Só esta página publica apenas a página Sobre nós. Tudo o que está pendente publica todas as mudanças do site, inclusive as de outras pessoas da equipe.', {
      point: [
        [only, 'Só esta página'],
        [all, 'Tudo o que está pendente'],
      ],
    });
    await r.say('Por isso, antes de publicar tudo, clique em Ver o que está incluído e confira a lista. Hoje vamos publicar só esta página.', {
      point: [
        [dlg.getByRole('button', { name: 'Ver o que está incluído' }), 'Ver o que está incluído'],
        [only, 'só esta página'],
      ],
    });
    await r.say('Embaixo aparecem avisos sobre a versão em inglês do site. Eles nunca impedem a publicação.', {
      point: [
        [dlg.getByRole('region', { name: 'Idiomas' }), 'versão em inglês'],
        [dlg.getByText('Avisos nunca impedem a publicação.'), 'nunca impedem'],
      ],
    });
    const publish = dlg.getByRole('button', { name: 'Publicar esta página' });
    await r.act(
      async () => {
        await publish.click();
        await banner.getByRole('button', { name: /^Publicado/ }).first().waitFor({ timeout: 20_000 });
        await p.waitForTimeout(1500);
        await clean(p);
        await rest(p);
      },
      'Com Só esta página marcada, clique em Publicar esta página.',
      { target: publish },
    );
    await r.say('Pronto. No alto, a página aparece como publicada, e o ponto laranja sumiu.', {
      point: [
        [banner.getByRole('button', { name: /^Publicado/ }).first(), 'publicada'],
        [side.getByRole('button', { name: 'Sobre nós', exact: true }), 'ponto laranja'],
      ],
    });

    // The live shop
    const live = `${r.cfg.siteBase}/sobre`;
    for (let i = 0; i < 20; i++) {
      const html = await (await r.context.request.get(live)).text().catch(() => '');
      if (html.includes(SENTENCE)) break;
      await r.wait(1000);
    }
    await r.open(live);
    await clean(p);
    await r.say('Agora, o site no ar, do jeito que o cliente vê: a página Sobre nós da Boca.', {
      point: [[p.getByRole('heading', { level: 1 }).first(), 'Sobre nós']],
    });
    const liveText = p.getByText(SENTENCE).first();
    await r.scroll(liveText, 'Rolando a página, lá está a frase nova, já publicada.', { align: 0.45 });
    await r.say('Abrimos de segunda a sábado nas duas lojas. Agora todo mundo vê.', { point: [[liveText, 'segunda a sábado']] });
    await r.scroll(0 - 99999, 'Uma diferença importante.', { align: 0 });
    await r.say('Páginas, menus, cabeçalho e rodapé esperam o Publicar. Já os produtos e as configurações da loja entram no ar assim que você salva, sem Publicar.', {
      point: [
        [p.getByRole('banner').first(), 'cabeçalho'],
        [p.getByRole('button', { name: /Departamentos/ }).first(), 'menus'],
      ],
    });
  },
});
