// 11.2 Pop-ups. Editor › Páginas › Pop-ups › Novo pop-up › Aviso; Configurações do pop-up (Aparece em): the name,
// "Abrir em todas as páginas" and its cookie notice, "Abre" (Ao sair doesn't fire on phones), "Frequência", "Até";
// Publicar pop-up; the shop (cookie notice, Aceitar, the pop-up); then Excluir pop-up.
// Off camera: the new pop-up's English sample text is replaced with Boca's (narrated), and afterwards the pop-up is
// taken off the live site (published again without "every page", then deleted). Publishes only the pop-up.
import { defineVideo } from '../../lib/rec';
import { prepare } from '../_m10-lib/helpers';
import { guardPublish, ops, retirePopup, siteState, sidebarTo } from '../_m11-lib/helpers';

const NAME = 'Horário de fim de ano';

export default defineVideo({
  id: '11.2',
  slug: 'pop-ups',
  module: 11,
  title: 'Pop-ups',
  device: 'desktop',
  tip: 'Todo pop-up de promoção precisa de uma data para acabar. Oferta vencida no site faz o cliente desconfiar da loja.',
  async run(r) {
    const p = r.page;
    await prepare(r);
    let popupId = '';
    await guardPublish(r, () => (popupId ? [popupId] : []));
    const before = await siteState(r);
    const others = Object.values(before.state.docs).filter((d: any) => d.kind === 'popup');
    if (others.length) console.warn(`! the site already has pop-ups: ${others.map((d: any) => d.title).join(', ')}`);
    try {
      await r.open('/store/edit?doc=p_home');
      await r.wait(3000);
      const side = p.locator('aside').first();
      const f = p.frameLocator('main iframe');
      await r.say('Um pop-up é uma janela que abre por cima do site. Serve para avisar de um horário diferente ou de uma promoção.', {
        point: [[f.getByText('Parafusos na medida').first(), 'por cima do site']],
      });
      const group = side.getByText('Pop-ups', { exact: true }).first();
      await r.scroll(group, 'Os pop-ups ficam no fim da lista de páginas. Desça até Pop-ups.', { align: 0.7 });
      const add = side.getByRole('button', { name: 'Novo pop-up' });
      await r.click(add, 'Clique no mais, ao lado de Pop-ups.', { point: [[group, 'ao lado de Pop-ups']] });
      await r.wait(500);
      const item = (n: RegExp) => p.getByRole('menuitem', { name: n });
      await r.say('Escolha o desenho: Oferta, com imagem e texto. Aviso, só com texto. E Cartaz, só com uma imagem.', {
        point: [
          [item(/Oferta/), 'Oferta'],
          [item(/Aviso/), 'Aviso'],
          [item(/Cartaz/), 'Cartaz'],
        ],
        zoom: item(/Aviso/),
      });
      await r.act(
        async () => {
          await item(/Aviso/).click();
          await p.waitForURL(/doc=pu_/);
          popupId = new URL(p.url()).searchParams.get('doc')!;
          await p.waitForTimeout(800);
          await p.keyboard.press('Enter'); // leave the name box; the name is typed in its settings below
          // Off camera: the design's sample text (English) becomes Boca's notice. The narration says so.
          const doc = (await siteState(r)).state.docs[popupId];
          const sid = doc.sections[0].id;
          const set = (path: string, value: unknown) => ({ op: 'section.set', docId: popupId, sectionId: sid, path, value });
          await ops(r, [
            set('eyebrow', 'Fim de ano'),
            set('heading', 'Dias 24 e 31, fechamos <em>às 13h</em>'),
            set('text', '<p>Peça seu orçamento antes pelo WhatsApp e retire na loja sem fila.</p>'),
            set('primary', { label: 'Entendi', href: 'popup:close' }),
          ]);
          await f.getByText(/Dias 24 e 31/).first().waitFor();
          await p.waitForTimeout(600);
        },
        'Para um aviso rápido, escolha Aviso.',
        { target: item(/Aviso/) },
      );
      const card = f.locator('dialog.vp-popup, .vp-popup').filter({ hasText: 'Dias 24 e 31' }).first();
      await r.say('O pop-up vem com um texto de exemplo. Aqui nós já trocamos pelo aviso de fim de ano da Boca.', {
        point: [[f.getByText(/Dias 24 e 31/).first(), 'o aviso de fim de ano']],
      });
      await r.say('Para mudar os textos, clique neles no pop-up, como em qualquer página.', {
        point: [
          [f.getByText('Fim de ano', { exact: true }).first(), 'clique neles'],
          [f.getByText(/Peça seu orçamento antes/).first(), 'no pop-up'],
        ],
      });
      void card;
      const row = side.getByText('Novo pop-up', { exact: true }).first();
      await sidebarTo(r, 'Novo pop-up');
      await r.hover(row, 'Agora, as configurações. Na lista, passe o mouse sobre o pop-up novo…');
      await r.click(side.getByRole('button', { name: 'Opções de Novo pop-up' }), 'e clique nos três pontinhos.');
      await r.click(p.getByRole('menuitem', { name: 'Configurações do pop-up' }), 'Escolha Configurações do pop-up.');
      await r.wait(800);
      const aside = p.locator('aside').last();
      await r.say('Abre a aba Aparece em. É aqui que você decide quando, para quem e até quando ele aparece.', {
        point: [[p.getByRole('tab', { name: 'Aparece em' }), 'a aba Aparece em']],
      });
      const nome = aside.getByText('Nome', { exact: true }).locator('xpath=following::input[1]');
      await r.type(nome, NAME, 'Em Nome, escreva um nome para achar depois. Só a equipe vê esse nome.');
      await r.say('Em Abre para, deixe Todos: qualquer visitante vê.', {
        point: [[aside.getByText('Abre para', { exact: true }).locator('xpath=following::button[1]'), 'deixe Todos']],
      });
      const sw = aside.getByRole('switch').first();
      await r.click(sw, 'Para ele abrir sozinho, ligue Abrir em todas as páginas.', {
        point: [[aside.getByText('Abrir em todas as páginas', { exact: true }), 'Abrir em todas as páginas']],
      });
      await r.wait(500);
      const dlg = p.getByRole('dialog').filter({ hasText: 'aviso de cookies' }).last();
      await r.say('Aparece esta pergunta. Para lembrar quem já viu o pop-up, o site precisa da permissão do cliente. Por isso ele mostra um aviso de cookies no canto da tela.', {
        point: [
          [dlg.getByText('Isso adiciona um aviso de cookies ao seu site'), 'Aparece esta pergunta'],
          [dlg.getByText(/Lembrar quem já viu/), 'precisa da permissão'],
          [dlg.getByText(/no canto inferior/).first(), 'no canto da tela'],
        ],
      });
      await r.say('Só a frequência Toda vez dispensa o aviso. Mas aí o pop-up abre em cada página, e isso cansa o cliente.', {
        point: [[dlg.getByText('Toda vez', { exact: true }), 'Toda vez']],
        zoom: dlg.getByText('Toda vez', { exact: true }),
      });
      await r.click(dlg.getByRole('button', { name: 'Adicionar o aviso' }), 'Então clique em Adicionar o aviso.');
      await r.wait(600);
      const abre = aside.locator('[id$="-when"]').first();
      await r.click(abre, 'Agora escolha quando ele abre. Clique em Abre.', {
        point: [[aside.getByText('Abre', { exact: true }), 'quando ele abre']],
      });
      await r.wait(400);
      const opt = (n: string) => p.getByRole('option', { name: n, exact: true });
      await r.say('Ele pode abrir após alguns segundos, ao rolar a página, ao sair do site ou depois de algumas páginas.', {
        point: [
          [opt('Após alguns segundos'), 'após alguns segundos'],
          [opt('Ao rolar a página'), 'ao rolar a página'],
          [opt('Ao sair'), 'ao sair do site'],
          [opt('Após algumas páginas'), 'depois de algumas páginas'],
        ],
      });
      await r.say('Cuidado com Ao sair: ele só funciona no computador. O celular não avisa quando a pessoa vai sair, então o pop-up nunca abre lá.', {
        point: [[opt('Ao sair'), 'Cuidado com Ao sair']],
        zoom: opt('Ao sair'),
      });
      await r.click(opt('Após alguns segundos'), 'Escolha Após alguns segundos.');
      await r.say('Cinco segundos está bom: o cliente vê a página primeiro, depois o aviso.', {
        point: [[aside.getByText('segundos após a página abrir'), 'Cinco segundos']],
      });
      const often = aside.locator('[id$="-often"]').first();
      await r.click(often, 'Em Frequência, você escolhe quantas vezes a mesma pessoa vê o pop-up.', {
        point: [[aside.getByText('Frequência', { exact: true }), 'Em Frequência']],
      });
      await r.wait(400);
      await r.click(opt('Uma vez por visita'), 'Escolha Uma vez por visita. O cliente vê uma vez cada vez que entra no site, sem se irritar.', {
        at: 0.4,
      });
      await r.say('Repare no lembrete embaixo: quem recusar os cookies não vê o pop-up abrir sozinho.', {
        point: [[aside.getByText(/não aceitaram cookies/), 'o lembrete']],
      });
      const ate = aside.locator('input[type=date]').nth(1);
      await r.scroll(ate, 'Desça um pouco.', { align: 0.55 });
      await r.say('Em Mostrar em, deixe Todos os dispositivos: computador e celular.', {
        point: [[aside.getByText('Todos os dispositivos'), 'Todos os dispositivos']],
      });
      await r.act(() => ate.fill('2026-12-31'), 'Agora o mais importante. Em Até, coloque o último dia: 31 de dezembro.', { target: ate });
      await r.wait(500);
      await r.say('No dia seguinte ele para de abrir sozinho, mesmo que ninguém lembre de tirar. Use uma data de fim em toda promoção.', {
        point: [[ate, 'No dia seguinte']],
        zoom: ate,
      });
      const resumo = aside.getByText(/^Depois de 5 segundos/).first();
      await r.say('Aqui embaixo fica o resumo de tudo, em uma frase.', { point: [[resumo, 'o resumo']] });
      // Nothing but this pop-up may go live with it (guardPublish refuses anything else).
      await r.click(p.getByRole('button', { name: 'Publicar pop-up' }), 'Tudo certo? Clique em Publicar pop-up.');
      await r.wait(2500);
      await r.openSite('/');
      await r.wait(1500);
      const notice = p.getByText('Cookies', { exact: true }).first();
      await r.say('No site, o cliente vê primeiro o aviso de cookies, no canto da tela.', {
        point: [[notice, 'o aviso de cookies']],
      });
      await r.click(p.getByRole('button', { name: 'Aceitar' }), 'Quando ele clica em Aceitar…');
      const live = p.locator('dialog.vp-popup[open]');
      await r.act(() => live.waitFor({ timeout: 12_000 }), 'em poucos segundos o pop-up abre.', {});
      await r.wait(800);
      await r.say('Pronto: o aviso de fim de ano. O botão Entendi fecha a janela.', {
        point: [
          [live.getByText(/Dias 24 e 31/).first(), 'o aviso de fim de ano'],
          [live.getByRole('button', { name: 'Entendi' }).or(live.getByRole('link', { name: 'Entendi' })).first(), 'O botão Entendi'],
        ],
      });
      await r.open('/store/edit?doc=p_home');
      await r.wait(3000);
      await sidebarTo(r, NAME);
      const row2 = side.getByText(NAME, { exact: true }).first();
      await r.hover(row2, 'Passou a data? Você pode excluir o pop-up. Passe o mouse sobre ele na lista…');
      await r.click(side.getByRole('button', { name: `Opções de ${NAME}` }), 'clique nos três pontinhos…');
      await r.click(p.getByRole('menuitem', { name: 'Excluir pop-up' }), 'e em Excluir pop-up.');
      await r.wait(600);
      const toast = p.locator('[data-sonner-toast]').filter({ hasText: 'excluído' }).first();
      await r.say('Ele sai da lista. Mas repare no aviso: ele só sai do site quando você publicar tudo.', {
        point: [
          [toast, 'repare no aviso'],
          [p.getByRole('button', { name: /^Publicar tudo/ }).first(), 'publicar tudo'],
        ],
        hold: 0.5,
      });
    } finally {
      if (popupId) console.log(`11.2: ${popupId} ${await retirePopup(r, popupId, NAME)}`);
    }
  },
});
