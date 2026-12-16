// 10.5 Spam e exportar para planilha. Spam tab ("Links demais"), "Não é spam" on a real customer, Exportar CSV for
// one form, and "Manter envios" in the form settings. Needs two spam entries: Marketing Exemplo (a pitch) and
// Rafael Exemplo (a customer who pasted four product links).
import { defineVideo } from '../../lib/rec';
import { prepare } from '../_m10-lib/helpers';

export default defineVideo({
  id: '10.5',
  slug: 'spam-e-planilha',
  module: 10,
  title: 'Spam e exportar para planilha',
  device: 'desktop',
  tip: 'Dê uma olhada no Spam uma vez por semana. Cliente que cola vários links de produtos às vezes cai lá, e é justamente o que quer comprar mais.',
  async run(r) {
    const p = r.page;
    await prepare(r);
    await r.open('/store/forms');
    const main = p.locator('main');
    const spamTab = main.getByRole('link', { name: /^Spam/ });
    await r.say('Às vezes chega propaganda pelo formulário do site. O site separa isso sozinho, na aba Spam. O número mostra quantas estão lá.', {
      point: [[spamTab, 'na aba Spam']],
    });
    await r.click(spamTab, 'Abra a aba Spam.');
    const rafael = p.getByText('Rafael Exemplo', { exact: true }).first();
    const mkt = p.getByText('Marketing Exemplo', { exact: true }).first();
    await r.say('Aqui ficam as mensagens que o site achou suspeitas, cada uma com o motivo. Nas duas, o motivo é Links demais.', {
      point: [
        [p.locator('table').first(), 'as mensagens'],
        [p.getByText('Links demais').first(), 'Links demais'],
      ],
    });
    await r.say('A do Marketing Exemplo é propaganda mesmo. Pode deixar aí: o spam é apagado sozinho depois de trinta dias.', {
      point: [[mkt, 'Marketing Exemplo']],
    });
    await r.say('Mas o Rafael é um cliente de verdade. Ele colou os links dos produtos que quer.', {
      point: [[rafael, 'o Rafael']],
    });
    await r.click(rafael, 'Abra a mensagem dele.');
    const sheet = p.getByRole('dialog').last();
    await r.say('Ele pede orçamento de cem unidades de cada item. Os quatro links fizeram a mensagem parecer spam.', {
      point: [
        [sheet.getByText(/Quero orçamento destes itens/), 'orçamento de cem unidades'],
        [sheet.getByText(/Identificado como spam/), 'parecer spam'],
      ],
    });
    await r.click(sheet.getByRole('button', { name: 'Não é spam' }), 'Clique em Não é spam.');
    await r.say('Pronto. A mensagem voltou como Nova, e os avisos por e-mail saem como se ela tivesse chegado agora.', {
      point: [[sheet.getByText('Novo', { exact: true }).first(), 'voltou como Nova']],
    });
    await r.click(sheet.getByRole('button', { name: 'Fechar' }).first(), 'Feche.');
    await r.click(main.getByRole('link', { name: /^Envios/ }), 'Volte para Envios.');
    await r.say('O Rafael está aqui, junto com as outras mensagens, esperando resposta.', {
      point: [[p.getByText('Rafael Exemplo', { exact: true }).first(), 'O Rafael']],
    });
    await r.click(p.getByRole('button', { name: /Filtros/ }).first(), 'Agora, para levar as mensagens para uma planilha. Primeiro abra os filtros.');
    await r.click(p.getByRole('button', { name: 'Formulário', exact: true }), 'Abra Formulário.');
    await r.click(p.getByRole('menuitem', { name: /^Contato/ }), 'E escolha um formulário, por exemplo, Contato.');
    const exportar = p.getByRole('button', { name: 'Exportar CSV' });
    await r.say('A planilha sai de um formulário por vez. Por isso o filtro vem primeiro.', {
      point: [[p.getByRole('button', { name: /Formulário: Contato|Contato/ }).first(), 'um formulário por vez']],
    });
    await r.click(exportar, 'Clique no ícone de baixar, Exportar CSV.');
    await r.say('O arquivo baixa no seu computador, com uma linha por mensagem. Ele abre no Excel ou no Google Planilhas.', {
      point: [[exportar, 'O arquivo baixa']],
    });
    await r.click(main.getByRole('link', { name: 'Formulários', exact: true }), 'Por último, quanto tempo as mensagens ficam guardadas. Abra a aba Formulários.');
    await r.click(main.getByRole('button', { name: /^Contato:/ }), 'Abra o Contato.');
    const sheet2 = p.getByRole('dialog').last();
    const keep = sheet2.getByText('Manter envios', { exact: true }).first();
    await r.scroll(sheet2.getByText('Retenção de envios', { exact: true }), 'Desça até Retenção de envios.', { align: 0.15 });
    await r.say('Em Manter envios está doze meses. As mensagens mais antigas que isso são apagadas toda noite.', {
      point: [
        [keep, 'Manter envios'],
        [sheet2.getByRole('combobox', { name: 'Manter envios' }).or(sheet2.getByRole('button', { name: /12 meses/ })).first(), 'doze meses'],
      ],
    });
    await r.say('Se quiser guardar por mais tempo, exporte a planilha antes, ou escolha outro prazo aqui e clique em Salvar.', {
      point: [
        [sheet2.getByRole('combobox', { name: 'Manter envios' }).or(sheet2.getByRole('button', { name: /12 meses/ })).first(), 'escolha outro prazo'],
        [sheet2.getByRole('button', { name: 'Salvar' }), 'Salvar'],
      ],
      hold: 0.5,
    });
  },
});
