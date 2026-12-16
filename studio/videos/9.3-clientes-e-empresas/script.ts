// 9.3 Clientes e empresas. Comércio › Clientes: the list (made by orders), the columns, search by phone, the customer
// sheet (summary, contact, addresses, orders, shortcuts), Empresas in one sentence (trade accounts, not used by Boca),
// where CPF/CNPJ comes from (Pagamentos › "Pedir CPF ou CNPJ") and where it lands (the new-quote e-mail, from Mailpit),
// and customer accounts in Complementos › Membros. Nothing is changed.
// Data: Paulo Exemplo's order #1001, made off camera from quote Q-0002 (m9 notes).
import { defineVideo } from '../../lib/rec';
import { MAILPIT, morePrivacy, noTourCard, quietTours } from '../_m6-lib/helpers';

/** The staff e-mail for quote Q-0002 (to contato@…), as Mailpit shows its HTML. */
async function quoteMailUrl() {
  const res = await fetch(`${MAILPIT}/search?query=${encodeURIComponent('subject:"Q-0002"')}`);
  const j = (await res.json()) as { messages: { ID: string; Subject: string; To: { Address: string }[] }[] };
  const m = j.messages.find((x) => x.Subject.startsWith('Novo pedido de orçamento') && x.To.some((t) => t.Address.startsWith('contato@')));
  if (!m) throw new Error('No staff e-mail for Q-0002 in Mailpit');
  return `${MAILPIT.replace('/api/v1', '')}/view/${m.ID}.html`;
}

export default defineVideo({
  id: '9.3',
  slug: 'clientes-e-empresas',
  module: 9,
  title: 'Clientes e empresas',
  device: 'desktop',
  tip: 'Quando um cliente ligar, busque pelo telefone. Em segundos você vê o que ele já comprou e o endereço da obra, sem perguntar tudo de novo.',
  async run(r) {
    const p = r.page;
    morePrivacy(r);
    await quietTours(r);
    const mailUrl = await quoteMailUrl();

    await r.open('/store/commerce/orders');
    await noTourCard(r);
    const rail = p.getByRole('list', { name: 'Comércio' });
    const main = p.getByRole('main');

    await r.click(rail.getByRole('link', { name: 'Clientes', exact: true }), 'Marcelo, Roberta: a lista de clientes fica em Comércio, Clientes.', {
      point: [[p.getByRole('link', { name: 'Comércio', exact: true }), 'Comércio']],
    });
    await r.wait(600);
    const row = main.getByRole('button', { name: /^Paulo Exemplo/ });
    await r.say('Cada pessoa que faz um pedido com a Boca entra aqui sozinha. Por enquanto, só o Paulo, da Construtora Exemplo.', {
      point: [[row, 'o Paulo']],
    });
    await r.say('Na linha você vê o tipo de conta, quantos pedidos ele fez, quanto já gastou e a data do último pedido.', {
      point: [
        [main.getByRole('columnheader', { name: 'Conta' }), 'tipo de conta'],
        [main.getByRole('columnheader', { name: 'Pedidos' }), 'quantos pedidos'],
        [main.getByRole('columnheader', { name: 'Gasto' }), 'quanto já gastou'],
        [main.getByRole('columnheader', { name: 'Último pedido' }), 'último pedido'],
      ],
    });
    await r.say('Convidado quer dizer que ele pediu sem criar uma conta no site.', {
      point: [[main.getByRole('cell', { name: 'Convidado' }), 'Convidado']],
    });

    const search = main.getByRole('searchbox', { name: 'Pesquisar nome, e-mail ou telefone' });
    await r.type(search, '99999-0000', 'Um cliente ligou? Busque pelo telefone. Também dá para buscar pelo nome ou pelo e-mail.');
    await r.wait(800);
    await r.say('Achou: um cliente encontrado.', {
      point: [
        [row, 'Achou'],
        [main.getByText('1 cliente encontrado'), 'um cliente encontrado'],
      ],
    });
    await r.click(row, 'Clique no nome para abrir a ficha dele.');
    await r.wait(600);
    const sheet = p.getByRole('dialog', { name: 'Cliente' });
    await r.say('No alto fica o resumo: quantos pedidos, quanto ele já gastou e o crédito na loja.', {
      point: [
        [sheet.getByText('Pedidos', { exact: true }).first(), 'quantos pedidos'],
        [sheet.getByText('Gasto', { exact: true }), 'quanto ele já gastou'],
        [sheet.getByText('Crédito na loja', { exact: true }).first(), 'crédito na loja'],
      ],
    });
    await r.say('Em Contato ficam o e-mail e o telefone. No celular, é só tocar no número para ligar.', {
      point: [
        [sheet.getByRole('heading', { name: 'Contato' }), 'Contato'],
        [sheet.getByRole('link', { name: 'compras@exemplo.com.br' }), 'o e-mail'],
        [sheet.getByRole('link', { name: '(21) 99999-0000' }), 'o telefone'],
      ],
    });
    await r.scroll(sheet.getByRole('heading', { name: 'Endereços' }), 'Mais abaixo ficam o endereço de entrega e os pedidos dele.', { align: 0.05 });
    await r.say('O endereço da obra fica salvo. E o pedido 1001 mostra se já foi pago e em que etapa está.', {
      point: [
        [sheet.getByText('Rua Exemplo, 100', { exact: false }), 'endereço da obra'],
        [sheet.getByRole('button', { name: /^#1001/ }), 'pedido 1001'],
      ],
    });
    await r.say('Embaixo, os atalhos para atender: E-mail, Ligar e Novo pedido, já com os dados dele.', {
      point: [
        [sheet.getByRole('button', { name: 'E-mail', exact: true }), 'E-mail'],
        [sheet.getByRole('button', { name: 'Ligar', exact: true }), 'Ligar'],
        [sheet.getByRole('button', { name: 'Novo pedido', exact: true }), 'Novo pedido'],
      ],
    });
    await r.click(sheet.getByRole('button', { name: 'Fechar' }).last(), 'Feche a ficha no X.');
    await r.wait(400);

    const tabs = main.getByRole('navigation', { name: 'Seções' });
    await r.say('A aba Empresas é para empresas que compram a prazo, com conta aprovada. A Boca ainda não usa, então pode deixar de lado.', {
      point: [[tabs.getByRole('link', { name: /^Empresas/ }), 'Empresas']],
    });

    // CPF / CNPJ: the setting (Pagamentos › Modo de venda card) and where the number lands.
    await r.click(rail.getByRole('link', { name: 'Configurações', exact: true }), 'E o CPF ou o CNPJ? Quem pede é o carrinho do site. A regra fica em Configurações.');
    await r.wait(600);
    const payTab = main.getByRole('link', { name: 'Pagamentos', exact: true });
    const taxField = () => main.getByRole('combobox', { name: 'Pedir CPF ou CNPJ' });
    await r.act(
      async () => {
        await payTab.click();
        await taxField().waitFor();
        await p.waitForTimeout(400);
        await taxField().evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior }));
      },
      'Na aba Pagamentos, desça até Pedir CPF ou CNPJ.',
      { target: payTab },
    );
    await r.say('Em Pedir CPF ou CNPJ, a Boca usa Opcional: o cliente preenche se quiser a nota no nome dele ou da empresa.', {
      point: [
        [main.getByText('Pedir CPF ou CNPJ', { exact: true }), 'Pedir CPF ou CNPJ'],
        [taxField(), 'Opcional'],
      ],
    });

    await r.open(mailUrl);
    await r.say('O número chega no e-mail de aviso de cada pedido de orçamento. Este é o do Paulo.', {
      point: [[p.getByText('Novo pedido de orçamento Q-0002', { exact: false }), 'e-mail de aviso']],
    });
    await r.say('Aqui está o CNPJ da construtora, junto com o WhatsApp e o endereço de entrega.', {
      point: [
        [p.getByText('11222333000181'), 'o CNPJ'],
        [p.getByText('(21) 99999-0000'), 'o WhatsApp'],
        [p.getByText(/^Rua Exemplo, 100/), 'endereço de entrega'],
      ],
    });

    // Customer accounts: Complementos › Membros.
    await r.open('/store/commerce/customers');
    await noTourCard(r);
    const members = p.getByRole('link', { name: 'Membros', exact: true });
    await r.click(members, 'Por último, as contas de cliente. Elas ficam em Complementos, Membros.');
    await r.wait(600);
    await r.say('Com uma conta, o cliente entra no site e vê os pedidos e as listas dele. Vocês também podem convidar alguém.', {
      point: [
        [p.getByRole('main').getByRole('link', { name: 'Membros', exact: true }), 'uma conta'],
        [p.getByRole('main').getByRole('button', { name: 'Convidar', exact: true }), 'convidar alguém'],
      ],
    });
    await r.say('Quem tem conta aparece em Clientes como Membro, a partir do primeiro pedido. As contas têm um vídeo só delas.');
  },
});
