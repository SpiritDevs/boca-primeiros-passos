// 9.4 A tela Hoje e os relatórios da loja. Comércio › Hoje (A fazer, today's tiles, latest orders, the store picker)
// and Relatórios › Vendas (period, export, by channel, top products). Kept short and honest: the store is new and
// quote-only, so most numbers are zero; the one order is Paulo Exemplo's #1001 (from quote Q-0002, see 9.3).
// The scroll stops above "Descontos usados", whose summary line is still English (ENGLISH-SEEN.md).
import { defineVideo } from '../../lib/rec';
import { morePrivacy, noTourCard, quietTours } from '../_m6-lib/helpers';

export default defineVideo({
  id: '9.4',
  slug: 'hoje-e-relatorios',
  module: 9,
  title: 'A tela Hoje e os relatórios da loja',
  device: 'desktop',
  tip: 'Abra o Hoje toda manhã. Orçamento respondido antes do almoço tem muito mais chance de virar pedido.',
  async run(r) {
    const p = r.page;
    morePrivacy(r);
    await quietTours(r);

    await r.open('/store/commerce/orders');
    await noTourCard(r);
    const rail = p.getByRole('list', { name: 'Comércio' });
    const main = p.getByRole('main');

    await r.click(rail.getByRole('link', { name: 'Hoje', exact: true }), 'Marcelo, Roberta: a tela Hoje é o resumo do dia da loja. Ela fica em Comércio, Hoje.', {
      point: [[p.getByRole('link', { name: 'Comércio', exact: true }), 'Comércio']],
    });
    await r.wait(600);
    await r.say('Comece pelo A fazer. É a lista do que está esperando por vocês agora.', {
      point: [[main.getByRole('heading', { name: 'A fazer' }), 'A fazer']],
    });
    const pack = main.getByRole('link', { name: /^Embalar 1 pedido/ });
    const quotes = main.getByRole('link', { name: /^Orçamentos esperando por você/ });
    await r.say('Aqui aparecem os pedidos para embalar e os orçamentos que esperam por vocês, cada um com a quantidade.', {
      point: [
        [pack, 'os pedidos para embalar'],
        [quotes, 'os orçamentos'],
        [quotes.getByText(/^\d+$/).first(), 'a quantidade'],
      ],
    });
    await r.say('Clique numa linha e você vai direto para a lista certa, sem procurar.', {
      point: [[quotes, 'Clique numa linha']],
    });
    await r.say('No alto ficam as vendas de hoje, o número de pedidos e o pedido médio.', {
      point: [
        [main.getByText('Vendas hoje', { exact: true }), 'as vendas de hoje'],
        [main.getByText('Pedidos', { exact: true }).first(), 'o número de pedidos'],
        [main.getByText('Pedido médio', { exact: true }), 'o pedido médio'],
      ],
    });
    await r.say('À direita, as vendas por hora, comparadas com o mesmo dia da semana passada.', {
      point: [
        [main.getByRole('heading', { name: 'Vendas por hora' }), 'as vendas por hora'],
        [main.getByText('quarta-feira da semana passada', { exact: true }).last(), 'semana passada'],
      ],
    });
    await r.say('Embaixo, os últimos pedidos, com o pagamento e a etapa de cada um.', {
      point: [
        [main.getByRole('heading', { name: 'Últimos pedidos' }), 'os últimos pedidos'],
        [main.getByRole('cell', { name: 'Pago', exact: true }).first(), 'o pagamento'],
        [main.getByRole('cell', { name: 'Para embalar', exact: true }).first(), 'a etapa'],
      ],
    });
    const local = main.getByRole('combobox', { name: 'Local' });
    await r.click(local, 'Com duas lojas, dá para olhar uma de cada vez. Clique em Todos os locais.');
    await r.wait(400);
    await r.say('Escolha a Loja Itaipu ou a Loja Piratininga, ou deixe as duas juntas.', {
      point: [
        [p.getByRole('option', { name: 'Loja Itaipu' }), 'Loja Itaipu'],
        [p.getByRole('option', { name: 'Loja Piratininga' }), 'Loja Piratininga'],
        [p.getByRole('option', { name: 'Todos os locais' }), 'as duas juntas'],
      ],
    });
    await r.act(() => p.keyboard.press('Escape'), 'Aqui vamos deixar as duas. Feche com Esc.');
    await r.say('Na lista ao lado, você escolhe outro dia: ontem, ou os dias da semana que passou.', {
      point: [[main.getByRole('combobox', { name: 'Dia' }), 'outro dia']],
    });

    // Relatórios › Vendas.
    await r.click(rail.getByRole('link', { name: 'Relatórios', exact: true }), 'Para olhar um período maior, abra Relatórios.');
    await r.wait(600);
    await r.say('A Visão geral junta os números dos últimos 30 dias: vendas, pedidos, clientes novos e mais.', {
      point: [
        [main.getByRole('button', { name: /^Vendas: / }), 'vendas'],
        [main.getByRole('button', { name: /^Pedidos: / }), 'pedidos'],
        [main.getByRole('button', { name: /^Clientes novos: / }), 'clientes novos'],
      ],
    });
    await r.click(main.getByRole('button', { name: /^Vendas: / }), 'A loja acabou de abrir, então quase tudo ainda está zerado. Clique em Vendas para ver os detalhes.', {
      point: [[main.getByRole('button', { name: /^Reembolsos: / }), 'zerado']],
    });
    await r.wait(600);
    const period = main.getByRole('button', { name: /^Período:/ });
    await r.say('No alto fica o período: os últimos 30 dias, comparados com os 30 dias anteriores.', {
      point: [
        [period, 'os últimos 30 dias'],
        [main.getByRole('button', { name: /^Comparar com/ }), 'os 30 dias anteriores'],
      ],
    });
    await r.click(period, 'Clique para escolher outro período.');
    await r.wait(400);
    const item = (name: string) => p.getByRole('menuitem', { name, exact: true });
    await r.say('Dá para ver só hoje, sete dias, o mês passado ou os últimos 12 meses.', {
      point: [
        [item('Hoje'), 'só hoje'],
        [item('7 dias'), 'sete dias'],
        [item('Mês passado'), 'o mês passado'],
        [item('12 meses'), '12 meses'],
      ],
    });
    await r.act(() => p.keyboard.press('Escape'), 'Feche com Esc.');
    await r.say('E Exportar baixa as tabelas numa planilha ou num PDF. Bom para mandar ao contador.', {
      point: [[main.getByRole('button', { name: 'Exportar', exact: true }), 'Exportar']],
    });
    await r.scroll(main.getByRole('heading', { name: 'Por canal' }), 'Mais abaixo vêm as vendas por canal e os produtos que mais saem.', { align: 0.55 });
    await r.say('Por canal separa o que veio do site, do balcão e dos orçamentos. Na Boca, quase tudo vai vir dos orçamentos.', {
      point: [
        [main.getByRole('row', { name: /^Online / }), 'do site'],
        [main.getByRole('row', { name: /^Balcão e telefone/ }), 'do balcão'],
        [main.getByRole('row', { name: /^Orçamentos que viraram pedidos/ }), 'dos orçamentos'],
      ],
    });
    await r.say('Produtos principais mostra o que mais vende, em reais. Até agora, o parafuso sextavado vem na frente.', {
      point: [
        [main.getByRole('heading', { name: 'Produtos principais' }), 'Produtos principais'],
        [main.getByRole('row', { name: /^Parafuso sextavado/ }).first(), 'o parafuso sextavado'],
      ],
    });
    await r.say('Com o tempo, essa lista mostra quais medidas não podem faltar no estoque.', {
      point: [[main.getByRole('row', { name: /^Parafuso sextavado/ }).first(), 'quais medidas']],
    });
  },
});
