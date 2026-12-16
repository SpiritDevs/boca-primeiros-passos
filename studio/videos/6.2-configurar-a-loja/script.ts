// 6.2 Configurar a loja: modo de venda, WhatsApp e avisos. Comércio › Configurações: Geral (store details, hide
// prices, selling mode), Pagamentos › Modo de venda card (quote validity, WhatsApp number, who is told about new
// quotes, CPF/CNPJ), saving vs Descartar, and E-mails (sender name, replies). Nothing is saved: the one edit shown
// is thrown away with Descartar.
import { defineVideo } from '../../lib/rec';
import { center, morePrivacy, noTourCard, quietTours } from '../_m6-lib/helpers';

export default defineVideo({
  id: '6.2',
  slug: 'configurar-a-loja',
  module: 6,
  title: 'Configurar a loja: modo de venda, WhatsApp e avisos',
  device: 'desktop',
  tip: 'Ponha nos avisos o e-mail que alguém abre todo dia, no celular. Orçamento respondido na mesma manhã costuma virar venda.',
  async run(r) {
    const p = r.page;
    morePrivacy(r);
    await quietTours(r);

    await r.open('/store/commerce/today');
    await noTourCard(r);
    const rail = p.getByRole('list', { name: 'Comércio' });
    const settingsLink = rail.getByRole('link', { name: 'Configurações' });
    await r.click(settingsLink, 'Marcelo, Roberta: as regras da loja ficam em Comércio, Configurações. Clique em Configurações.', {
      point: [[p.getByRole('link', { name: 'Comércio', exact: true }), 'Comércio']],
    });
    await noTourCard(r);
    const main = p.getByRole('main');
    const row = (label: string) => main.getByText(label, { exact: true }).first();
    await r.say('A aba Geral começa com os dados da loja: o nome, o contato, o endereço, a moeda e o país.', {
      point: [
        [main.getByText('Boca dos Parafusos', { exact: true }).first(), 'o nome'],
        [row('Contato'), 'o contato'],
        [row('Endereço'), 'o endereço'],
        [main.getByText('BRL · Brasil'), 'a moeda e o país'],
      ],
    });
    await r.say('Eles vêm dos Dados da empresa, nas configurações do site. Para mudar, é por lá.', {
      point: [[main.getByText(/Altere em Configurações/), 'Dados da empresa']],
    });
    const hide = main.getByRole('switch').first();
    await r.say('Ocultar preços dos clientes está ligado. Por isso o site mostra Consultar preço em todos os produtos.', {
      point: [
        [main.getByText('Ocultar preços dos clientes'), 'Ocultar preços dos clientes'],
        [hide, 'está ligado'],
      ],
    });
    const mode = main.getByRole('radiogroup').first();
    await r.say('Logo abaixo, o Modo de venda. Comprar é para vender direto, com pagamento no site. Ambos deixa o cliente escolher.', {
      point: [
        [main.getByText('Modo de venda', { exact: true }).first(), 'Modo de venda'],
        [mode.getByRole('radio', { name: 'Comprar' }), 'Comprar'],
        [mode.getByRole('radio', { name: 'Ambos' }), 'Ambos'],
      ],
    });
    await r.say('A Boca usa Orçamento: o cliente pede, e vocês respondem com o preço certo.', {
      highlight: mode.getByRole('radio', { name: 'Orçamento' }),
      zoom: true,
    });

    // Pagamentos › Modo de venda: the quote rules. Straight to the card (the payment methods above aren't set up).
    const payTab = p.getByRole('tab', { name: 'Pagamentos' }).or(p.getByRole('link', { name: 'Pagamentos', exact: true })).first();
    const valid = () => p.getByRole('textbox', { name: 'Os orçamentos valem por dias' });
    await r.act(
      async () => {
        await payTab.click();
        await valid().waitFor();
        await p.waitForTimeout(400);
        // The card's top just under the tabs, so the payment methods above it stay out of the shot.
        await valid().evaluate((el) => {
          const card = el.closest('section') ?? el;
          card.scrollIntoView({ block: 'start', behavior: 'instant' as ScrollBehavior });
        });
      },
      'As regras do orçamento ficam na aba Pagamentos, no quadro Modo de venda.',
      { target: payTab },
    );
    const card = valid().locator('xpath=ancestor::section[1]');
    await r.say('Os orçamentos valem por 14 dias. Até lá, o preço fica congelado, e o cliente recebe um lembrete três dias antes.', {
      point: [
        [valid(), '14 dias'],
        [card.getByText(/um lembrete é enviado/), 'um lembrete'],
      ],
    });
    const wa = card.getByRole('textbox', { name: 'Número de WhatsApp para orçamentos' });
    await r.say('Em Número de WhatsApp para orçamentos vai o celular da loja, com 55 e o DDD na frente, sem espaços.', {
      point: [
        [card.getByText('Número de WhatsApp para orçamentos', { exact: true }), 'Número de WhatsApp'],
        [wa, 'o celular da loja'],
      ],
    });
    await r.say('É para esse número que o botão Pedir no WhatsApp do site manda o cliente.', {
      point: [[card.getByRole('link', { name: /wa\.me/ }), 'esse número']],
    });
    await r.say('Em Avisar estas pessoas sobre novos orçamentos ficam os e-mails que recebem um aviso a cada pedido. Hoje, o contato e o comercial.', {
      point: [
        [card.getByText('Avisar estas pessoas sobre novos orçamentos', { exact: true }), 'Avisar estas pessoas'],
        [card.getByRole('textbox', { name: 'Avisar estas pessoas sobre novos orçamentos' }), 'o contato e o comercial'],
      ],
    });
    const tax = card.getByRole('combobox', { name: 'Pedir CPF ou CNPJ' });
    await r.click(tax, 'E Pedir CPF ou CNPJ decide se o carrinho pede esse número. Clique para ver as opções.');
    await r.wait(400);
    const opt = (name: string) => p.getByRole('option', { name });
    await r.say('Não pedir esconde o campo. Obrigatório só deixa enviar com o número. A Boca usa Opcional: quem quiser, preenche.', {
      point: [
        [opt('Não pedir'), 'Não pedir'],
        [opt('Obrigatório'), 'Obrigatório'],
        [opt('Opcional'), 'Opcional'],
      ],
    });
    await r.act(() => p.keyboard.press('Escape'), 'Feche com Esc, sem mudar nada.');

    // Saving: show the bar, then throw the change away.
    await r.type(valid(), '10', 'Para mudar alguma coisa, é só editar. Por exemplo, dez dias.');
    await r.wait(300);
    const bar = p.getByText(/Publicado ao salvar/).first();
    await r.say('Aparece a barra para salvar. Repare: Publicado ao salvar. Não precisa publicar o site.', {
      point: [
        [p.getByRole('button', { name: 'Salvar alterações' }), 'a barra para salvar'],
        [bar, 'Publicado ao salvar'],
      ],
    });
    await r.click(p.getByRole('button', { name: 'Descartar' }), 'Aqui não queremos mudar nada. Clique em Descartar, e volta tudo como estava.');
    await r.say('Pronto, voltou para 14 dias.', { highlight: valid(), zoom: true });

    // E-mails
    const mailTab = p.getByRole('tab', { name: 'E-mails' }).or(p.getByRole('link', { name: 'E-mails', exact: true })).first();
    await center(mailTab);
    await r.click(mailTab, 'Por último, a aba E-mails.');
    await r.wait(400);
    await r.say('Nome do remetente é o nome que o cliente vê no e-mail. Em branco, como está, vale Boca dos Parafusos.', {
      point: [[p.getByRole('textbox', { name: 'Nome do remetente' }), 'Nome do remetente']],
    });
    await r.say('Em Respostas vão para fica o e-mail que recebe a resposta quando o cliente responde um e-mail da loja.', {
      point: [[p.getByRole('textbox', { name: 'Respostas vão para' }), 'Respostas vão para']],
    });
    await r.scroll(p.getByText('Seu orçamento', { exact: true }), 'Mais abaixo está a lista do que a loja manda sozinha.', { align: 0.4 });
    await r.say('Seu orçamento sai quando vocês mandam o preço. E Orçamento vencendo sai três dias antes de vencer.', {
      point: [
        [p.getByText('Seu orçamento', { exact: true }), 'Seu orçamento'],
        [p.getByText('Orçamento vencendo', { exact: true }), 'Orçamento vencendo'],
      ],
      hold: 0.5,
    });
  },
});
