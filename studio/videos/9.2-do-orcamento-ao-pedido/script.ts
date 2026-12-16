// 9.2 Do orçamento ao pedido. Q-0008 (Marina Exemplo, CPF, pickup at Loja Itaipu, R$ 85,80, sent off camera) is in
// "Com o cliente"; she said yes on WhatsApp. "Transformar em pedido" → Novo pedido (Retirada · Loja Itaipu,
// Transferência bancária for her Pix) → "Criar pedido" → the order: "Marcar como pago", "Pronto para retirada"
// (she gets an e-mail), "Retirado". The order's Linha do tempo is still English server text: never scrolled to.
// Irreversible: if a take fails after "Criar pedido", make a new quote (m9 notes: seed-marina.mjs + price8.mjs).
import { defineVideo } from '../../lib/rec';
import { morePrivacy, noTourCard, quietTours } from '../_m6-lib/helpers';

const NAME = process.env.Q92_NAME ?? 'Marina Exemplo';
const FIRST = NAME.split(' ')[0];

export default defineVideo({
  id: '9.2',
  slug: 'do-orcamento-ao-pedido',
  module: 9,
  title: 'Do orçamento ao pedido',
  device: 'desktop',
  tip: 'Só clique em Pronto para retirada quando as peças estiverem separadas no balcão. O cliente recebe o aviso na hora e já sai de casa.',
  async run(r) {
    const p = r.page;
    morePrivacy(r);
    await quietTours(r);

    await r.open('/store/commerce/quotes');
    await noTourCard(r);
    const main = p.getByRole('main');
    const tabs = main.getByRole('navigation', { name: 'Seções' });

    await r.click(tabs.getByRole('link', { name: /^Com o cliente/ }), `Marcelo, Roberta: a ${FIRST} respondeu no WhatsApp que pode separar. O orçamento dela está em Com o cliente.`);
    await r.wait(600);
    const row = main.getByRole('button', { name: new RegExp(`^Q-\\d+, ${NAME}`) });
    await r.click(row, 'Abra o orçamento dela.');
    await r.wait(800);
    const quote = p.getByRole('dialog', { name: 'Orçamento' });
    await r.say('Os preços já estão combinados, e o CPF dela aparece ao lado do nome.', {
      point: [
        [quote.getByRole('textbox', { name: /^Preço unitário de / }).first(), 'Os preços'],
        [quote.getByText(/CPF \d/), 'o CPF'],
      ],
    });
    await r.click(quote.getByRole('button', { name: 'Transformar em pedido' }), 'Para virar pedido, clique em Transformar em pedido.');
    await r.wait(1000);

    const draft = p.getByRole('dialog', { name: 'Novo pedido' });
    await r.say('Abre um pedido novo, já com a cliente, as peças e os preços do orçamento.', {
      point: [
        [draft.getByText(/^Do orçamento Q-/), 'pedido novo'],
        [draft.getByText(NAME, { exact: true }).first(), 'a cliente'],
        [draft.getByRole('heading', { name: 'Itens' }), 'as peças'],
      ],
    });
    await r.say('Em Entrega, já vem Retirada na Loja Itaipu, como ela pediu.', {
      point: [
        [draft.getByRole('radio', { name: 'Retirada' }), 'Retirada'],
        [draft.getByRole('combobox', { name: 'Local' }), 'Loja Itaipu'],
      ],
    });
    const transfer = draft.getByRole('radio', { name: /^Transferência bancária/ });
    await r.scroll(draft.getByRole('heading', { name: 'Pagamento' }), 'Desça até Pagamento.', { align: 0.2 });
    await r.click(transfer, 'Ela vai pagar por Pix. Escolha Transferência bancária: o pedido espera o dinheiro chegar.');
    if (process.env.Q92_DRY) return; // rehearsal: stop before anything is created
    await r.click(draft.getByRole('button', { name: /^Criar pedido/ }), 'Confira o total e clique em Criar pedido.');
    await r.wait(1500);

    const order = p.getByRole('dialog', { name: 'Pedido' });
    await r.say('Pronto, o pedido está criado e espera a transferência.', {
      point: [
        [order.getByRole('heading', { level: 2 }).filter({ hasText: /^#\d+/ }).first(), 'o pedido'],
        [order.getByText('Aguardando transferência').first(), 'espera a transferência'],
      ],
    });
    const ref = order.getByRole('textbox', { name: /^Referência/ }).first();
    const paid = order.getByRole('button', { name: 'Marcar como pago' });
    await r.say('Quando o Pix cair na conta, volte aqui. Dá para anotar a referência do banco, se quiser.', {
      point: [
        [paid, 'Quando o Pix cair'],
        [ref, 'a referência do banco'],
      ],
    });
    await r.type(ref, `Pix ${FIRST}`, `Por exemplo: Pix ${FIRST}.`);
    const toast = (text: RegExp) => p.getByText(text).first();
    await r.act(
      async () => {
        await paid.click();
        const t = toast(/^Marcado como pago/);
        await t.waitFor();
        await t.hover();
      },
      'Clique em Marcar como pago.',
      { target: paid },
    );
    await r.say('Pago. Agora o pedido vai para Para embalar: é hora de separar as peças.', {
      point: [[toast(/^Marcado como pago/), 'Pago']],
    });

    const ready = order.getByRole('button', { name: 'Pronto para retirada' }).first();
    await r.act(
      async () => {
        await ready.click();
        const t = toast(/^Pronto para retirada · /);
        await t.waitFor();
        await t.hover();
      },
      'Com tudo separado no balcão, clique em Pronto para retirada.',
      { target: ready },
    );
    await r.say(`A ${FIRST} recebe um e-mail avisando que pode buscar na Loja Itaipu.`, {
      point: [[toast(/^Pronto para retirada · /), 'recebe um e-mail']],
    });

    const who = order.getByRole('textbox', { name: 'Retirado por' });
    await r.type(who, NAME, 'Quando ela vier, anote quem retirou. É opcional, mas ajuda se alguém perguntar depois.');
    const collected = order.getByRole('button', { name: 'Retirado', exact: true }).first();
    await r.act(
      async () => {
        await collected.click();
        const t = toast(/^Marcado como retirado/);
        await t.waitFor();
        await t.hover();
      },
      'E clique em Retirado.',
      { target: collected },
    );
    await r.say('Pedido pago e retirado. Ele sai das pendências, e a venda entra nos relatórios.', {
      point: [[order.getByRole('heading', { level: 2 }).filter({ hasText: /^#\d+/ }).first(), 'Pedido pago e retirado']],
    });
  },
});
