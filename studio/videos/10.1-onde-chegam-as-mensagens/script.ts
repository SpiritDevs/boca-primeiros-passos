// 10.1 Onde chegam as mensagens do site. Complementos › Formulários › Envios: Novo, Visto, filters, search.
import { defineVideo } from '../../lib/rec';
import type { Page } from 'playwright';

/** Closes a tour card ("Agora não") off camera. */
async function semTour(p: Page) {
  const later = p.getByRole('button', { name: 'Agora não' });
  if (await later.isVisible().catch(() => false)) await later.click();
  await p.waitForTimeout(400);
}

/** The tour chip at the foot of the rail is this account's own onboarding state: hidden on screen, nothing saved. */
async function semChip(r: { context: import('playwright').BrowserContext }) {
  // A string, not a function: tsx adds __name() helpers that don't exist in the page.
  await r.context.addInitScript({
    content: `(() => { const add = () => { const s = document.createElement('style'); s.textContent = '[data-tour="chip"]{display:none!important}'; document.head.appendChild(s); }; if (document.head) add(); else document.addEventListener('DOMContentLoaded', add); })();`,
  });
}

export default defineVideo({
  id: '10.1',
  slug: 'onde-chegam-as-mensagens',
  module: 10,
  title: 'Onde chegam as mensagens do site',
  device: 'desktop',
  tip: 'Abra os Formulários toda manhã, antes de abrir a loja. Um pedido de orçamento respondido cedo vira venda, e o cliente não vai procurar outra loja.',
  async run(r) {
    const p = r.page;
    await semChip(r);
    await r.open('/store/forms');
    await semTour(p);
    const rail = p.getByRole('link', { name: /Formulários/ }).first();
    await r.say('Marcelo, Roberta: toda mensagem que um cliente manda pelo site chega num lugar só, aqui no painel.', { highlight: p.locator('main').first() });
    await r.click(rail, 'Fica no menu da esquerda, em Complementos: Formulários. O número ao lado mostra quantas mensagens novas chegaram.', { highlight: true, zoom: true });
    await semTour(p);
    await r.say('Esta é a aba Envios. Cada linha é uma mensagem: quem mandou, por qual formulário, o começo do texto e a página onde a pessoa estava.', {
      highlight: p.locator('table').first(),
    });
    await r.say('A bolinha azul e a etiqueta Novo marcam o que ninguém da equipe abriu ainda.', {
      highlight: p.getByText('Novo', { exact: true }).first(),
      zoom: true,
    });
    await r.say('A Boca tem três formulários que recebem mensagens: o Contato, e um em cada página de loja, Itaipu e Piratininga. Todos caem aqui.', {
      highlight: p.getByRole('columnheader', { name: 'Formulário' }),
    });
    const pedro = p.getByText('Pedro Exemplo', { exact: true }).first();
    await r.click(pedro, 'Para ler uma mensagem, clique nela.');
    const sheet = p.getByRole('dialog').last();
    await r.say('Ela abre do lado direito. Em Respostas está tudo o que o cliente escreveu: o nome, o telefone ou WhatsApp e a mensagem.', {
      highlight: sheet.getByText('Respostas', { exact: true }),
    });
    await r.say('Repare na etiqueta do alto: a mensagem passou de Novo para Visto. Assim a Roberta sabe que o Marcelo já leu, e vice-versa.', {
      highlight: sheet.getByText('Visto', { exact: true }).first(),
      zoom: true,
    });
    await r.click(sheet.getByRole('button', { name: 'Fechar' }).first(), 'Feche para voltar à lista.');
    await r.click(p.getByRole('button', { name: /Filtros/ }).first(), 'Quando a lista crescer, use os filtros. Clique neste ícone.');
    await r.click(p.getByRole('button', { name: 'Formulário', exact: true }), 'Em Formulário, você escolhe de onde vieram as mensagens.');
    await r.click(p.getByRole('menuitem', { name: /Fale com a loja de Itaipu/ }), 'Por exemplo, só as que chegaram pela página da loja de Itaipu.');
    await r.say('Pronto, agora a lista mostra só a loja de Itaipu. Bom para quem cuida de uma loja só.', { highlight: p.locator('table').first() });
    await r.click(p.getByRole('button', { name: /Fale com a loja de Itaipu/ }).first(), 'Para ver tudo de novo, abra o mesmo filtro…');
    await r.click(p.getByRole('menuitem', { name: 'Todos os formulários' }), 'e escolha Todos os formulários.');
    await r.click(p.getByRole('button', { name: 'Estado', exact: true }), 'Em Estado, você separa as mensagens Novas, as Vistas e as Concluídas. Concluída é a que já foi resolvida.');
    await r.act(() => p.keyboard.press('Escape'), 'Feche o menu com Esc.');
    await r.type(p.getByPlaceholder('Pesquise por nome, e-mail ou resposta'), 'inox', 'Na busca, digite um nome, um e-mail ou uma palavra da mensagem. Por exemplo, inox.');
    await r.say('Aparecem só as mensagens que falam de inox. Assim você acha rapidinho aquele cliente que pediu uma medida específica.', {
      highlight: p.locator('table').first(),
      hold: 0.5,
    });
  },
});
