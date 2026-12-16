// 9.3 Clientes e empresas. Comércio › Clientes: the list (made by orders), the columns, search by phone, the customer
// sheet (summary, contact, addresses, orders, shortcuts), Empresas in one sentence (trade accounts, not used by Boca),
// where CPF/CNPJ comes from (Configurações › Checkout › "Documentos fiscais dos clientes") and where it shows (the quote),
// and customer accounts in Complementos › Membros. Nothing is changed.
// Data: Paulo Exemplo's order #1001, made off camera from quote Q-0002 (m9 notes).
import { defineVideo } from '../../lib/rec';
import { morePrivacy, noTourCard, quietTours } from '../_m6-lib/helpers';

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

    // CPF / CNPJ: the setting (Configurações › Checkout › Documentos fiscais dos clientes) and where it shows (the
    // quote sheet). "Transformar em pedido" doesn't copy it to the order yet, so the customer sheet has none.
    await r.click(rail.getByRole('link', { name: 'Configurações', exact: true }), 'E o CPF ou o CNPJ? Quem pede é o carrinho do site. A regra fica em Configurações.');
    await r.wait(600);
    const checkoutTab = main.getByRole('link', { name: 'Checkout', exact: true });
    const taxList = main.getByRole('list', { name: 'Documentos fiscais dos clientes' });
    const onQuotes = main.getByRole('combobox', { name: 'CPF ou CNPJ em orçamentos' });
    await r.act(
      async () => {
        await checkoutTab.click();
        await taxList.waitFor();
        await p.waitForTimeout(400);
        await taxList.evaluate((el) => el.scrollIntoView({ block: 'end', behavior: 'instant' as ScrollBehavior }));
      },
      'Na aba Checkout, desça até Documentos fiscais dos clientes.',
      { target: checkoutTab },
    );
    await r.say('Na linha CPF ou CNPJ, em Orçamentos, a Boca usa Opcional: o cliente preenche se quiser a nota no nome dele ou da empresa.', {
      point: [
        [taxList.getByText('CPF ou CNPJ', { exact: true }), 'CPF ou CNPJ'],
        [main.getByText('Orçamentos', { exact: true }).last(), 'em Orçamentos'],
        [onQuotes, 'Opcional'],
      ],
      zoom: taxList,
    });

    await r.click(rail.getByRole('link', { name: /^Orçamentos/ }), 'O número que o cliente digita aparece no orçamento dele. Abra Orçamentos.');
    await r.wait(600);
    await r.click(main.getByRole('navigation', { name: 'Seções' }).getByRole('link', { name: /^Fechados/ }), 'O do Paulo já virou pedido e foi pago, por isso está em Fechados.');
    await r.wait(600);
    await r.click(main.getByRole('button', { name: /^Q-\d+, Paulo Exemplo/ }), 'Abra o orçamento dele.');
    await r.wait(800);
    const qsheet = p.getByRole('dialog', { name: 'Orçamento' });
    await r.say('No alto, ao lado do nome, está o CNPJ da construtora. É esse número que vai na nota.', {
      point: [[qsheet.getByText(/CNPJ 11\.222\.333/), 'o CNPJ']],
      zoom: qsheet.getByText(/CNPJ 11\.222\.333/),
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
