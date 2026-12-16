// 10.2 Responder uma mensagem e marcar como concluída. On the phone: Responder (own e-mail app), WhatsApp, team
// note, Marcar como concluído, the ⋯ menu and the star.
import { defineVideo } from '../../lib/rec';
import type { BrowserContext, Page } from 'playwright';

async function semTour(p: Page) {
  const later = p.getByRole('button', { name: 'Agora não' });
  if (await later.isVisible().catch(() => false)) await later.click();
  await p.waitForTimeout(400);
}

/** The tour chip is this account's own onboarding state: hidden on screen, nothing saved. */
async function semChip(r: { context: BrowserContext }) {
  // A string, not a function: tsx adds __name() helpers that don't exist in the page.
  await r.context.addInitScript({
    content: `(() => { const add = () => { const s = document.createElement('style'); s.textContent = '[data-tour="chip"]{display:none!important}'; document.head.appendChild(s); }; if (document.head) add(); else document.addEventListener('DOMContentLoaded', add); })();`,
  });
}

export default defineVideo({
  id: '10.2',
  slug: 'responder-e-concluir',
  module: 10,
  title: 'Responder uma mensagem e marcar como concluída',
  device: 'phone',
  tip: 'Antes de responder um orçamento, confira o estoque e já diga a medida exata e o prazo. E escreva na nota o que combinou: se o cliente ligar de novo, qualquer um da equipe sabe o que foi prometido.',
  async run(r) {
    const p = r.page;
    await semChip(r);
    await r.open('/store/forms');
    await semTour(p);
    await r.say('Marcelo, Roberta: dá para responder os clientes direto do celular, no balcão da loja. Aqui estão as mensagens que chegaram pelo site.', {
      highlight: p.locator('ul').filter({ hasText: 'Ana Exemplo' }).first(),
    });
    await r.click(p.getByRole('button', { name: /^Ana Exemplo,/ }), 'Toque na mensagem da Ana para abrir.');
    const sheet = p.getByRole('dialog').last();
    await r.say('A Ana quer duzentos parafusos sextavados de um quarto por duas polegadas, em inox, e quer retirar na sexta.', {
      highlight: sheet.getByText(/Boa tarde! Vocês têm/),
      zoom: true,
    });
    await r.say('Ela deixou o WhatsApp e o e-mail. Você escolhe por onde responder.', {
      highlight: sheet.locator('dl, div').filter({ hasText: /^Telefone ou WhatsApp/ }).last(),
    });
    await r.say('O botão Responder abre o aplicativo de e-mail do seu celular, já com o endereço da Ana e o assunto preenchidos. Você escreve e envia de lá, como qualquer e-mail.', {
      highlight: sheet.getByRole('link', { name: 'Responder' }),
      zoom: true,
    });
    await r.say('Se for mais rápido pelo WhatsApp, use o número que ela deixou. O importante é avisar a equipe depois.', {
      highlight: sheet.getByText('(21) 99999-0001', { exact: true }),
    });
    const note = sheet.getByPlaceholder('Adicione uma nota visível só para a equipe');
    await r.scroll(note, 'Para isso, desça até Notas.', { align: 0.45 });
    await r.type(
      note,
      'Respondi pelo WhatsApp. Separei 200 sextavados inox 1/4 x 2 em Itaipu, ela retira na sexta.',
      'Escreva o que você combinou com a cliente. A nota fica só para a equipe: a cliente nunca vê.',
    );
    await r.click(sheet.getByRole('button', { name: 'Adicionar observação' }), 'Toque em Adicionar observação.');
    await r.say('Pronto. Fica registrado quem escreveu e quando. Assim, se a Ana ligar, quem atender já sabe o que foi combinado.', {
      highlight: sheet.locator('li').filter({ hasText: 'Respondi pelo WhatsApp' }).first(),
    });
    await r.click(sheet.getByRole('button', { name: 'Marcar como concluído' }), 'Resolvido? Toque em Marcar como concluído.');
    await r.say('Aparece o aviso Marcado como concluído. E o botão virou Não concluído, caso você precise desfazer.', {
      highlight: sheet.getByRole('button', { name: 'Não concluído' }),
    });
    await p.getByText('Marcado como concluído').first().waitFor({ state: 'hidden', timeout: 10_000 }).catch(() => {});
    await r.say('Lá em cima, a etiqueta agora diz Concluído. Ninguém mais precisa se preocupar com essa mensagem.', {
      highlight: sheet.getByText('Concluído', { exact: true }).first(),
      zoom: true,
    });
    await r.click(sheet.getByRole('button', { name: 'Mais' }), 'No botão de três pontinhos tem mais opções.');
    await r.say('Copiar respostas, para colar no WhatsApp. Marcar como novo, para voltar a ela depois. E também Mover para Spam e Excluir.', {
      highlight: p.getByRole('dialog').filter({ hasText: 'Copiar respostas' }).last(),
    });
    await r.act(() => p.keyboard.press('Escape'), 'Feche o menu.');
    await r.click(sheet.getByRole('button', { name: 'Marcar com estrela' }), 'E a estrela? Serve para marcar o que é importante, como um cliente que compra sempre. Depois você filtra só as mensagens com estrela.');
    await r.click(sheet.getByRole('button', { name: 'Fechar' }).first(), 'Feche a mensagem.');
    await r.say('Na lista, a mensagem da Ana aparece como Concluído, com a estrela. Quando todas estiverem assim, o dia está em dia.', {
      highlight: p.getByRole('button', { name: /^Ana Exemplo,/ }),
    });
  },
});
