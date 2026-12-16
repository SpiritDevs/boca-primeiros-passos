// 10.2 Responder uma mensagem e marcar como concluída. On the phone: Responder (own e-mail app), WhatsApp, team
// note, Marcar como concluído, the ⋯ menu and the star. Needs Ana Exemplo's Contato message, new and without notes.
import { defineVideo } from '../../lib/rec';
import { prepare } from '../_m10-lib/helpers';

export default defineVideo({
  id: '10.2',
  slug: 'responder-e-concluir',
  module: 10,
  title: 'Responder uma mensagem e marcar como concluída',
  device: 'phone',
  tip: 'Antes de responder um orçamento, confira o estoque e já diga a medida exata e o prazo. E escreva na nota o que combinou: se o cliente ligar de novo, qualquer um da equipe sabe o que foi prometido.',
  async run(r) {
    const p = r.page;
    await prepare(r);
    await r.open('/store/forms');
    const ana = p.getByRole('button', { name: /^Ana Exemplo,/ });
    await r.say('Marcelo, Roberta: dá para responder os clientes direto do celular, no balcão da loja. Aqui estão as mensagens que chegaram pelo site.', {
      point: [[p.locator('ul').filter({ hasText: 'Ana Exemplo' }).first(), 'as mensagens']],
    });
    await r.click(ana, 'Toque na mensagem da Ana para abrir.');
    const sheet = p.getByRole('dialog').last();
    await r.say('A Ana quer duzentos parafusos sextavados de um quarto por duas polegadas, em inox. E quer retirar na sexta.', {
      point: [
        [sheet.getByText(/Boa tarde! Vocês têm/), 'duzentos parafusos'],
        [sheet.getByText(/Boa tarde! Vocês têm/), 'retirar na sexta'],
      ],
      zoom: sheet.getByText(/Boa tarde! Vocês têm/),
    });
    await r.say('Ela deixou o WhatsApp e o e-mail. Você escolhe por onde responder.', {
      point: [
        [sheet.getByText('(21) 99999-0001', { exact: true }), 'o WhatsApp'],
        [sheet.getByText('ana@exemplo.com.br', { exact: true }), 'o e-mail'],
      ],
    });
    await r.say('O botão Responder abre o aplicativo de e-mail do seu celular, já com o endereço da Ana e o assunto preenchidos. Você escreve e envia de lá.', {
      point: [[sheet.getByRole('link', { name: 'Responder' }), 'O botão Responder']],
      zoom: sheet.getByRole('link', { name: 'Responder' }),
    });
    await r.say('Se for mais rápido pelo WhatsApp, use o número que ela deixou. O importante é avisar a equipe depois.', {
      point: [[sheet.getByText('(21) 99999-0001', { exact: true }), 'o número que ela deixou']],
    });
    const note = sheet.getByPlaceholder('Adicione uma nota visível só para a equipe');
    // High enough that "Adicionar observação" stays above the sheet's sticky Responder bar once the note grows.
    await r.scroll(note, 'Para isso, desça até Notas.', { align: 0.2 });
    await r.type(
      note,
      'Respondi pelo WhatsApp. Separei 200 sextavados inox 1/4 x 2 em Itaipu, ela retira na sexta.',
      'Escreva o que você combinou com a cliente. A nota fica só para a equipe: a cliente nunca vê.',
    );
    // The note grew while typing and pushed the button under the sticky Responder bar: bring it back into view.
    await sheet.getByRole('button', { name: 'Adicionar observação' }).evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await r.wait(400);
    await r.click(sheet.getByRole('button', { name: 'Adicionar observação' }), 'Toque em Adicionar observação.');
    const saved = sheet.locator('li').filter({ hasText: 'Respondi pelo WhatsApp' }).first();
    await r.say('Pronto. A nota fica registrada com quem escreveu e quando. Se a Ana ligar, quem atender já sabe o que foi combinado.', {
      point: [
        [saved, 'A nota fica registrada'],
        [saved.getByText(/Equipe Boca/), 'quem escreveu e quando'],
      ],
    });
    await r.click(sheet.getByRole('button', { name: 'Marcar como concluído' }), 'Resolvido? Toque em Marcar como concluído.');
    await r.say('Aparece o aviso Marcado como concluído. E o botão virou Não concluído, caso você precise desfazer.', {
      point: [
        [p.getByText('Marcado como concluído').first(), 'o aviso'],
        [sheet.getByRole('button', { name: 'Não concluído' }), 'Não concluído'],
      ],
    });
    await p.getByText('Marcado como concluído').first().waitFor({ state: 'hidden', timeout: 10_000 }).catch(() => {});
    await r.say('Lá em cima, a etiqueta agora diz Concluído. Ninguém mais precisa se preocupar com essa mensagem.', {
      highlight: sheet.getByText('Concluído', { exact: true }).first(),
      zoom: true,
    });
    await r.click(sheet.getByRole('button', { name: 'Mais' }), 'O botão de três pontinhos tem mais opções. Toque nele.');
    const menu = p.getByRole('dialog').filter({ hasText: 'Copiar respostas' }).last();
    await r.say('Copiar respostas, para colar no WhatsApp. Marcar como novo, para voltar a ela depois. E também Mover para Spam e Excluir.', {
      point: [
        [menu.getByText('Copiar respostas'), 'Copiar respostas'],
        [menu.getByText('Marcar como novo'), 'Marcar como novo'],
        [menu.getByText('Mover para Spam'), 'Mover para Spam'],
        [menu.getByText('Excluir'), 'Excluir'],
      ],
    });
    await r.act(() => p.keyboard.press('Escape'), 'Feche o menu.');
    await r.say('E a estrela serve para marcar o que é importante, como um cliente que compra sempre.', {
      point: [[sheet.getByRole('button', { name: 'Marcar com estrela' }), 'a estrela']],
    });
    await r.click(sheet.getByRole('button', { name: 'Marcar com estrela' }), 'Toque nela.');
    await r.click(sheet.getByRole('button', { name: 'Fechar' }).first(), 'Agora feche a mensagem.');
    await r.say('Na lista, a mensagem da Ana aparece como Concluído e com a estrela. Quando todas estiverem assim, o dia está em dia.', {
      point: [
        [ana.locator('..').getByText('Concluído', { exact: true }), 'como Concluído'],
        [ana.locator('..').getByRole('button', { name: /estrela/ }), 'com a estrela'],
      ],
    });
  },
});
