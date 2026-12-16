// 9.1 Responder um pedido de orçamento. Comércio › Orçamentos › "Precisa de resposta" › Ana Exemplo's Q-0001 (3 lines,
// pickup at Loja Piratininga): read her note, type unit prices the Brazilian way (0,18), "Adicionar linha" (a 5/16"
// washer pack for the M8 nuts), "Válido até", a message, "Copiar mensagem do WhatsApp" (the toast's "Abrir o
// WhatsApp" is explained, never clicked: the number is an example), "Enviar por e-mail" (to Mailpit), the quote in
// "Com o cliente", and the e-mail Ana gets. Sending can't be undone: Q-0001 stays sent for 9.2.
// Rehearse on another requested quote with Q91_NAME="Teste Exemplo" Q91_EMAIL=… Q91_NOTE=… (m9 notes).
import { defineVideo } from '../../lib/rec';
import { MAILPIT, morePrivacy, noTourCard, quietTours } from '../_m6-lib/helpers';

const NAME = process.env.Q91_NAME ?? 'Ana Exemplo';
const FIRST = NAME.split(' ')[0];
const EMAIL = process.env.Q91_EMAIL ?? 'ana@exemplo.com.br';
const NOTE = new RegExp(process.env.Q91_NOTE ?? 'Vou buscar na sexta');
const MESSAGE = 'Oi, Ana! Separamos tudo na Loja Piratininga para sexta de manhã. A porca M10 vai em inox.';

/** The newest e-mail to the customer about this quote, as Mailpit shows its HTML. */
async function customerMailUrl(after: number) {
  for (let i = 0; i < 20; i++) {
    const res = await fetch(`${MAILPIT}/search?query=${encodeURIComponent(`to:${EMAIL}`)}`);
    const j = (await res.json()) as { messages: { ID: string; Subject: string; Created: string }[] };
    const m = j.messages.find((x) => Date.parse(x.Created) >= after && /orçamento/i.test(x.Subject));
    if (m) return `${MAILPIT.replace('/api/v1', '')}/view/${m.ID}.html`;
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`No quote e-mail to ${EMAIL} in Mailpit`);
}

export default defineVideo({
  id: '9.1',
  slug: 'responder-um-pedido-de-orcamento',
  module: 9,
  title: 'Responder um pedido de orçamento',
  device: 'desktop',
  tip: 'Responda no mesmo dia, de preferência antes do almoço. E aproveite a resposta para oferecer o que falta: quem leva porca quase sempre precisa de arruela.',
  async run(r) {
    const p = r.page;
    morePrivacy(r);
    await quietTours(r);
    await r.context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: r.cfg.adminBase });

    await r.open('/store/commerce/today');
    await noTourCard(r);
    const rail = p.getByRole('list', { name: 'Comércio' });
    const main = p.getByRole('main');

    await r.click(rail.getByRole('link', { name: /^Orçamentos/ }), 'Marcelo, Roberta: os pedidos de orçamento chegam em Comércio, Orçamentos. O número mostra quantos são novos.', {
      point: [[rail.getByText(/novos?$/), 'O número']],
    });
    await r.wait(600);
    const tabs = main.getByRole('navigation', { name: 'Seções' });
    const row = main.getByRole('button', { name: new RegExp(`^Q-\\d+, ${NAME}`) });
    await r.say(`A aba Precisa de resposta mostra os que esperam por vocês. Vamos responder o da ${FIRST}.`, {
      point: [
        [tabs.getByRole('link', { name: /^Precisa de resposta/ }), 'Precisa de resposta'],
        [row, `o da ${FIRST}`],
      ],
    });
    await r.click(row, 'Clique no orçamento para abrir.');
    await r.wait(800);
    const sheet = p.getByRole('dialog', { name: 'Orçamento' });
    const lines = sheet.getByRole('listitem').filter({ has: sheet.getByRole('textbox', { name: /^Preço unitário de / }) });
    await r.say(`No alto, quem pediu e por onde. Embaixo, as peças que a ${FIRST} quer, com as quantidades.`, {
      point: [
        [sheet.getByRole('heading', { name: /^Orçamento Q-/ }).last(), 'quem pediu'],
        [lines.first(), 'as peças'],
        [lines.first().getByRole('textbox', { name: /^Quantidade de / }), 'as quantidades'],
      ],
    });

    // Her note, at the bottom (Versões), then back up to the lines.
    const note = sheet.getByText(NOTE);
    await r.scroll(sheet.getByRole('heading', { name: 'Versões' }), 'Antes de dar preço, leia o recado dela. Ele fica lá embaixo, em Versões.', { align: 0.3 });
    await r.say(`Ela vai buscar na sexta e aceita porca zincada se faltar inox. Bom saber antes de responder.`, {
      point: [[note, 'Ela vai buscar']],
    });
    await r.scroll(sheet.getByRole('heading', { name: 'Linhas' }), 'Agora, volte para as linhas.', { align: 0.05 });

    const price = (i: number) => sheet.getByRole('textbox', { name: /^Preço unitário de / }).nth(i);
    await r.type(price(0), '0,18', 'Em Preço unitário, digite o preço de cada peça, com vírgula, como vocês já escrevem: 0,18.');
    await r.say('A linha já faz a conta: cem porcas, R$ 18,00.', {
      point: [[lines.nth(0).getByText('R$ 18,00'), 'R$ 18,00']],
    });
    await r.type(price(1), '0,45', 'A porca M10 em inox sai a 0,45.');
    await r.type(price(2), '24,90', 'E o pacote de buchas, 24,90.');

    // An extra line: washers for the M8 nuts.
    await r.click(sheet.getByRole('button', { name: 'Adicionar linha' }), 'Quer oferecer algo a mais? Clique em Adicionar linha.');
    await r.wait(500);
    const search = p.getByPlaceholder('Pesquisar nome ou SKU');
    await r.type(search, 'arruela lisa', 'Busque pelo nome ou pelo código. Aqui, arruela lisa.');
    await r.wait(800);
    const washer = p.getByRole('option', { name: /^Arruela lisa ZB em pacote 5\/16"/ });
    await r.click(washer, 'Escolha o pacote de arruelas 5/16, que serve nas porcas M8.');
    await r.wait(600);
    await r.type(price(3), '9,00', 'Ela entra no fim da lista. Dê o preço do pacote: 9,00.');
    await r.say('Lá embaixo, o total do orçamento já está somado.', {
      point: [[sheet.getByText('Total', { exact: true }).last(), 'o total']],
    });

    const valid = sheet.getByRole('textbox', { name: 'Válido até' });
    await r.say('Válido até é a data em que o preço vence. Até lá, os preços ficam congelados.', {
      point: [
        [valid, 'Válido até'],
        [sheet.getByText('Os preços ficam congelados até lá'), 'congelados'],
      ],
    });
    const message = sheet.getByRole('textbox', { name: 'Mensagem para o cliente' });
    await r.scroll(message, 'Mais abaixo, escreva um recado curto para ela.', { align: 0.3 });
    await r.type(message, MESSAGE, 'Por exemplo: onde e quando pegar, e o que mudou.');
    await r.say('Embaixo aparece a mensagem de WhatsApp, já com o total e o link do orçamento.', {
      point: [[sheet.getByText(/Aqui está seu orçamento/), 'a mensagem de WhatsApp']],
    });

    // WhatsApp: copy, and explain the toast's "Abrir o WhatsApp" without opening it.
    const copy = sheet.getByRole('button', { name: 'Copiar mensagem do WhatsApp' });
    const openWa = p.getByRole('button', { name: 'Abrir o WhatsApp' });
    await r.act(
      async () => {
        await copy.click();
        await openWa.waitFor();
        await openWa.hover();
      },
      `Para mandar pelo WhatsApp, clique em Copiar mensagem do WhatsApp.`,
      { target: copy },
    );
    await r.say(`Pronto, copiada. Abrir o WhatsApp abre a conversa com a ${FIRST}: é só colar e enviar.`, {
      point: [[openWa, 'Abrir o WhatsApp']],
    });

    // E-mail.
    const send = sheet.getByRole('button', { name: 'Enviar por e-mail' });
    const sentAt = Date.now() - 5000;
    await r.act(
      async () => {
        await send.click();
        const toast = p.getByText(/^Orçamento enviado por e-mail/).first();
        await toast.waitFor();
        await toast.hover();
      },
      'Também dá para mandar por e-mail. Clique em Enviar por e-mail.',
      { target: send },
    );
    await r.say(`Enviado. A ${FIRST} recebe o orçamento no e-mail, e os preços ficam guardados até a data.`, {
      point: [[p.getByText(/^Orçamento enviado por e-mail/).first(), 'Enviado']],
    });
    await r.click(sheet.getByRole('button', { name: 'Fechar' }).last(), 'Feche o orçamento.');
    await r.wait(500);
    await r.click(tabs.getByRole('link', { name: /^Com o cliente/ }), 'Ele saiu de Precisa de resposta e foi para Com o cliente. Clique para ver.');
    await r.wait(600);
    await r.say(`Aqui ficam os orçamentos que estão com o cliente, esperando a resposta dele.`, {
      point: [[main.getByRole('button', { name: new RegExp(`^Q-\\d+, ${NAME}`) }), 'esperando a resposta']],
    });

    const mail = await customerMailUrl(sentAt);
    await r.open(mail);
    await r.say(`E este é o e-mail que a ${FIRST} recebe, com as peças, os preços e o recado de vocês.`, {
      point: [
        [p.getByText(/Q-\d+/).first(), 'o e-mail'],
        [p.getByText(/Porca sextavada/).first(), 'as peças'],
        [p.getByText(/Separamos tudo/).first(), 'o recado'],
      ],
    });
    await r.say('Quando ela aceitar, vocês recebem um aviso. Transformar o orçamento em pedido é o próximo vídeo.');
  },
});
