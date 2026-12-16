// 10.1 Onde chegam as mensagens do site. Complementos › Formulários › Envios: Novo, Visto, filters, search.
import { defineVideo } from '../../lib/rec';
import { prepare } from '../_m10-lib/helpers';

export default defineVideo({
  id: '10.1',
  slug: 'onde-chegam-as-mensagens',
  module: 10,
  title: 'Onde chegam as mensagens do site',
  device: 'desktop',
  tip: 'Abra os Formulários toda manhã, antes de abrir a loja. Um pedido de orçamento respondido cedo vira venda, e o cliente não vai procurar outra loja.',
  async run(r) {
    const p = r.page;
    await prepare(r);
    await r.open('/store/forms');
    const rail = p.getByRole('link', { name: /Formulários/ }).first();
    const table = p.locator('table').first();
    await r.say('Marcelo, Roberta: toda mensagem que um cliente manda pelo site chega num lugar só, aqui no painel.', {
      point: [[table, 'num lugar só']],
    });
    await r.say('Ele fica no menu da esquerda, em Complementos, no item Formulários. O número ao lado mostra quantas mensagens novas chegaram.', {
      point: [
        [p.getByText('Complementos', { exact: true }).first(), 'em Complementos'],
        [rail, 'no item Formulários'],
        [rail.getByText(/novos?$/), 'O número ao lado'],
      ],
    });
    const tabs = p.locator('main');
    await r.say('No alto ficam as abas. Envios tem as mensagens. Ao lado ficam Formulários, Spam e Relatórios, que aparecem nos próximos vídeos.', {
      point: [
        [tabs.getByRole('link', { name: /^Envios/ }), 'Envios'],
        [tabs.getByRole('link', { name: 'Formulários', exact: true }), 'ficam Formulários'],
        [tabs.getByRole('link', { name: 'Spam', exact: true }), 'Spam'],
        [tabs.getByRole('link', { name: 'Relatórios', exact: true }), 'Relatórios'],
      ],
    });
    await r.say('Cada linha é uma mensagem: quem mandou, por qual formulário, o começo do texto e a página onde a pessoa estava.', {
      point: [
        [p.getByText('Marta Exemplo', { exact: true }).first(), 'quem mandou'],
        [p.getByRole('columnheader', { name: 'Formulário' }), 'por qual formulário'],
        [p.getByRole('columnheader', { name: 'Mensagem' }), 'o começo do texto'],
        [p.getByRole('columnheader', { name: 'Página' }), 'a página'],
      ],
    });
    await r.say('A etiqueta Novo, com a bolinha azul, marca o que ninguém da equipe abriu ainda.', {
      point: [[p.getByText('Novo', { exact: true }).first(), 'A etiqueta Novo']],
      zoom: p.getByText('Novo', { exact: true }).first(),
    });
    await r.say('A Boca tem três formulários que recebem mensagens: o Contato, e um em cada página de loja, Itaipu e Piratininga.', {
      point: [
        [p.getByRole('cell', { name: 'Contato', exact: true }).first(), 'o Contato'],
        [p.getByRole('cell', { name: 'Fale com a loja de Itaipu', exact: true }).first(), 'Itaipu'],
        [p.getByRole('cell', { name: 'Fale com a loja de Piratininga', exact: true }).first(), 'Piratininga'],
      ],
    });
    await r.click(p.getByText('Pedro Exemplo', { exact: true }).first(), 'Para ler uma mensagem, clique nela.');
    const sheet = p.getByRole('dialog').last();
    await r.say('Ela abre do lado direito. Em Respostas está o que o cliente escreveu: o nome, o telefone ou WhatsApp e a mensagem.', {
      point: [
        [sheet.getByText('Respostas', { exact: true }), 'Em Respostas'],
        [sheet.getByText('Pedro Exemplo', { exact: true }).last(), 'o nome'],
        [sheet.getByText('(21) 99999-0004', { exact: true }), 'o telefone'],
        [sheet.getByText(/Já chegou a barra roscada/), 'a mensagem'],
      ],
    });
    await r.say('Repare na etiqueta do alto: a mensagem passou de Novo para Visto. Assim a Roberta sabe que o Marcelo já leu.', {
      highlight: sheet.getByText('Visto', { exact: true }).first(),
      zoom: true,
    });
    await r.click(sheet.getByRole('button', { name: 'Fechar' }).first(), 'Feche para voltar à lista.');
    await r.click(p.getByRole('button', { name: /Filtros/ }).first(), 'Quando a lista crescer, use os filtros. Clique neste ícone.');
    await r.say('Aparecem quatro filtros: Formulário, Estado, Datas e Página.', {
      point: [
        [p.getByRole('button', { name: 'Formulário', exact: true }), 'Formulário'],
        [p.getByRole('button', { name: 'Estado', exact: true }), 'Estado'],
        [p.getByRole('button', { name: 'Datas', exact: true }), 'Datas'],
        [p.getByRole('button', { name: 'Página', exact: true }), 'e Página'],
      ],
    });
    await r.click(p.getByRole('button', { name: 'Formulário', exact: true }), 'Abra Formulário.');
    await r.click(p.getByRole('menuitem', { name: /Fale com a loja de Itaipu/ }), 'Escolha, por exemplo, Fale com a loja de Itaipu.');
    await r.say('Agora a lista mostra só as mensagens da loja de Itaipu. Bom para quem cuida de uma loja só.', {
      point: [
        [p.getByRole('button', { name: /Fale com a loja de Itaipu/ }).first(), 'só as mensagens da loja de Itaipu'],
        [table, 'Bom para quem cuida'],
      ],
    });
    await r.click(p.getByRole('button', { name: /Fale com a loja de Itaipu/ }).first(), 'Para ver tudo de novo, abra o mesmo filtro.');
    await r.click(p.getByRole('menuitem', { name: 'Todos os formulários' }), 'E escolha Todos os formulários.');
    await r.click(p.getByRole('button', { name: 'Estado', exact: true }), 'Agora abra Estado.');
    await r.say('Aqui você separa as mensagens Novas, as Vistas e as Concluídas, que já foram resolvidas. E Só com estrela mostra as que você marcou.', {
      point: [
        [p.getByRole('menuitem', { name: 'Novo', exact: true }), 'Novas'],
        [p.getByRole('menuitem', { name: 'Visto', exact: true }), 'Vistas'],
        [p.getByRole('menuitem', { name: 'Concluído', exact: true }), 'Concluídas'],
        [p.getByRole('menuitem', { name: 'Só com estrela' }), 'Só com estrela'],
      ],
    });
    await r.act(() => p.keyboard.press('Escape'), 'Feche o menu.');
    await r.type(p.getByPlaceholder('Pesquise por nome, e-mail ou resposta'), 'inox', 'Na busca, digite um nome, um e-mail ou uma palavra da mensagem. Por exemplo, inox.');
    await r.say('Aparecem só as mensagens que falam de inox. Assim você acha rapidinho o cliente que pediu aquela medida.', {
      point: [
        [p.getByText('Pedro Exemplo', { exact: true }).first(), 'só as mensagens'],
        [p.getByText('Ana Exemplo', { exact: true }).first(), 'o cliente'],
      ],
      hold: 0.5,
    });
  },
});
