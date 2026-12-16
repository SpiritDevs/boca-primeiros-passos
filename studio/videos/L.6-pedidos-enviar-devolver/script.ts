// L.6 Pedidos: embalar, enviar, devolver e reembolsar. A paid delivery order from the shop (Cliente Exemplo, test card,
// made off camera before the take: L6_ORDER=#100x) goes through Para embalar → Lista de separação → Marcar como enviado
// (Correios code, the customer's e-mail in Mailpit) → a part comes back → Reembolsar (test mode, no real money).
// Irreversible from "Marcar como enviado" on: rehearse on a throwaway order (wb-tut/later/agent-c/buy.mjs) first.
// To make it again: `node /Users/coreybaines/wb-tut/later/agent-c/buy.mjs` prints a new order's number, then
// `L6_ORDER=#<number> pnpm make L.6`. The return is asked for off camera by return.mjs during the take.
import { defineVideo } from '../../lib/rec';
import { morePrivacy, noTourCard, quietTours } from '../_m6-lib/helpers';
import { localShopAssets, mailUrl, openOrders, requestReturn, SHOPPER } from '../_lc-lib/helpers';

const NUMBER = process.env.L6_ORDER ?? '';
/** A Correios-style example code (two letters, nine digits, BR). Not a real parcel. */
const TRACKING = 'AB123456789BR';
/** Rehearsal only: L6_FROM=return starts at the return (the order already shipped and its return asked for). */
const FROM = process.env.L6_FROM ?? '';
/** Where the returned order is opened from: the Devoluções tab (once it lists returns asked for) or Enviado. */
const RETURN_TAB = process.env.L6_RETURN_TAB ?? 'Devoluções';

export default defineVideo({
  id: 'L.6',
  slug: 'pedidos-enviar-devolver',
  module: 'L',
  title: 'Pedidos: embalar, enviar, devolver e reembolsar',
  device: 'desktop',
  tip: 'Cole o código de rastreio no mesmo dia em que a caixa sai. O cliente para de perguntar "cadê meu pedido?" no WhatsApp.',
  async run(r) {
    if (!/^#\d+$/.test(NUMBER)) throw new Error('Set L6_ORDER to the paid delivery order, e.g. L6_ORDER=#1006');
    const p = r.page;
    morePrivacy(r);
    await quietTours(r);
    await localShopAssets(r);

    await openOrders(r);
    await noTourCard(r);
    const main = p.getByRole('main');
    const rail = p.getByRole('list', { name: 'Comércio' });
    const tabs = main.getByRole('navigation', { name: 'Seções' });
    const order = p.getByRole('dialog', { name: 'Pedido' });
    if (FROM !== 'return') {
    await r.say('Marcelo, Roberta: hoje a Boca vende por orçamento. Quando o site vender com entrega, os pedidos pagos chegam aqui, em Pedidos.', {
      point: [[rail.getByRole('link', { name: /^Pedidos/ }), 'em Pedidos']],
    });
    await r.click(tabs.getByRole('link', { name: /^Para embalar/ }), 'Os que ainda não saíram ficam em Para embalar.');
    await r.wait(600);
    const row = main.getByRole('row').filter({ hasText: NUMBER }).first();
    await r.say(`Este é o pedido ${NUMBER.slice(1)}, da ${SHOPPER.name}. No vídeo a loja está em modo de teste: o pagamento é de mentira.`, {
      point: [
        [row.getByText(NUMBER, { exact: true }), `pedido ${NUMBER.slice(1)}`],
        [row.getByText(/teste/i).first(), 'modo de teste'],
      ],
    });

    // Pick list
    await r.click(row.getByRole('checkbox'), 'Para separar as peças, marque o pedido.');
    const pickBtn = p.getByRole('button', { name: 'Imprimir lista de separação' }).first();
    await r.click(pickBtn, 'E clique em Imprimir lista de separação.');
    await r.wait(1000);
    const pick = p.getByRole('dialog', { name: 'Lista de separação' });
    const firstItem = pick.getByRole('row').nth(1);
    await r.say('A lista mostra o que tirar da prateleira: a peça, a medida, o código e a quantidade.', {
      point: [
        [firstItem.getByRole('cell').nth(2), 'a peça, a medida'],
        [firstItem.getByRole('cell').nth(3), 'o código'],
        [firstItem.getByRole('cell').nth(4), 'a quantidade'],
      ],
    });
    await r.click(firstItem.getByRole('checkbox'), 'No celular, vá marcando cada peça que separou. As marcações ficam guardadas.');
    await r.say('Para o papel, tem Imprimir lista de separação. As Guias de remessa vão dentro da caixa.', {
      point: [
        [pick.getByRole('button', { name: 'Imprimir lista de separação' }), 'Imprimir lista de separação'],
        [pick.getByRole('button', { name: 'Guias de remessa' }), 'Guias de remessa'],
      ],
    });
    await r.click(pick.getByRole('button', { name: /Fechar/ }).first(), 'Feche a lista.');
    await r.wait(500);
    // Untick off camera, so the selection bar doesn't cover the list.
    await row.getByRole('checkbox').uncheck().catch(() => {});

    // Ship
    await r.click(row, 'Agora abra o pedido.');
    await r.wait(1200);
    await r.say('Aqui estão as peças, o pagamento e o endereço de entrega.', {
      point: [
        [order.getByRole('heading', { name: 'Itens' }), 'as peças'],
        [order.getByRole('heading', { name: 'Pagamento' }), 'o pagamento'],
        [order.getByText('Enviar para', { exact: true }), 'o endereço de entrega'],
      ],
    });
    const shipOpen = order.getByRole('button', { name: 'Marcar como enviado' }).last();
    await r.click(shipOpen, 'Com a caixa fechada, clique em Marcar como enviado.');
    await r.wait(800);
    const ship = p.getByRole('dialog', { name: /^Enviar #/ });
    await r.say('Nesta remessa já vem tudo, saindo da Loja Itaipu. Se faltar uma peça, mande menos agora e o resto depois.', {
      point: [
        [ship.getByRole('heading', { name: 'Nesta remessa' }), 'Nesta remessa'],
        [ship.getByRole('combobox').first(), 'saindo da Loja Itaipu'],
      ],
    });
    await r.type(ship.getByRole('textbox', { name: 'Código de rastreamento' }), TRACKING, 'Em Código de rastreamento, cole o código dos Correios.');
    await r.type(ship.getByRole('textbox', { name: 'Transportadora' }), 'Correios', 'Em Transportadora, escreva Correios.');
    await r.say('O link é opcional. E deixe marcado: Avisar o cliente por e-mail que está a caminho.', {
      point: [
        [ship.getByRole('textbox', { name: 'Link de rastreamento' }), 'O link é opcional'],
        [ship.getByText('Avisar o cliente por e-mail que está a caminho'), 'Avisar o cliente'],
      ],
    });
    const shipped = Date.now();
    const confirm = ship.getByRole('button', { name: 'Marcar como enviado' }).last();
    await r.act(
      async () => {
        await confirm.click();
        const t = p.getByText('Marcado como enviado').first();
        await t.waitFor();
        await t.hover();
      },
      'Clique em Marcar como enviado.',
      { target: confirm },
    );
    await r.scroll(order.getByText('Envio 1', { exact: true }).first(), 'Pronto. Mais abaixo, em Frete, aparece o envio.', { align: 0.3 });
    await r.say('Com a transportadora e o código de rastreamento, que a equipe pode copiar com um toque.', {
      point: [
        [order.getByText(/Correios · enviado/).first(), 'a transportadora'],
        [order.getByRole('button', { name: new RegExp(TRACKING) }).first(), 'o código de rastreamento'],
      ],
    });

    // The customer's e-mail
    const mail = await mailUrl(SHOPPER.email, /a caminho/i, shipped - 5000);
    await r.open(mail);
    await r.say('E a cliente recebe este e-mail na hora: o pedido está a caminho, com o código de rastreamento.', {
      point: [
        [p.getByText(/a caminho/i).first(), 'está a caminho'],
        [p.getByText(TRACKING).first(), 'o código de rastreamento'],
      ],
    });

    // Return and refund. Off camera, the customer asks for it from her account on the site (the real form): one tube
    // of trava-rosca, "Com defeito", brought to the store, refund to the card.
    await requestReturn(r, NUMBER);
    await openOrders(r);
    await noTourCard(r);
    }
    if (RETURN_TAB === 'Devoluções') {
      await r.click(
        tabs.getByRole('link', { name: /^Devoluções/ }),
        'Agora, uma devolução. A cliente avisou pela conta dela no site que um tubo de trava-rosca chegou vazando. Clique em Devoluções.',
      );
    } else {
      await r.click(
        tabs.getByRole('link', { name: /^Enviado/ }),
        'Agora, uma devolução. A cliente avisou pela conta dela no site que um tubo de trava-rosca chegou vazando. O pedido está em Enviado.',
      );
    }
    await r.wait(600);
    await r.click(main.getByRole('row').filter({ hasText: NUMBER }).first(), 'Abra o pedido dela.');
    await r.wait(1200);
    const back = order.getByText('Devolução solicitada', { exact: true }).first();
    await r.scroll(back, 'A devolução aparece no alto do pedido.', { align: 0.15 });
    await r.say('Ali estão a peça, o motivo e o combinado: ela traz na loja, e o dinheiro volta no cartão.', {
      point: [
        [order.getByText(/Trava-rosca.*Com defeito/).first(), 'a peça, o motivo'],
        [order.getByText(/entrega na loja/).first(), 'ela traz na loja'],
        [order.getByText(/reembolso no pagamento original/).first(), 'volta no cartão'],
      ],
    });
    const step = async (name: string | RegExp, toast: RegExp, text: string) => {
      const b = order.getByRole('button', { name, exact: typeof name === 'string' }).first();
      await r.act(
        async () => {
          await b.click();
          const t = p.getByText(toast).first();
          await t.waitFor();
          await t.hover();
        },
        text,
        { target: b },
      );
    };
    await step('Aprovar', /^Devolução .* aprovada/, 'Se estiver tudo certo, clique em Aprovar. A cliente recebe um e-mail a cada etapa.');
    await step('Marcar como recebida', /^Devolução .* recebida/, 'Quando ela trouxer o tubo na loja, clique em Marcar como recebida.');
    await r.say('Peça com defeito não volta para o estoque. Só as que chegam em bom estado voltam.', {
      point: [[order.getByText(/Trava-rosca.*Com defeito/).first(), 'Peça com defeito']],
    });
    await step(/^Reembolsar$/, /^Devolução .* reembolsada/, 'Por último, clique em Reembolsar.');
    await r.say('Reembolsado. No modo de teste, nenhum dinheiro de verdade se move. Na loja de verdade, o valor volta no cartão da cliente.', {
      point: [[p.getByText(/^Devolução .* reembolsada/).first(), 'Reembolsado']],
    });
    await r.say('Antes de vender de verdade, combinem quem embala, quem cola o código de rastreio e quem confere as devoluções.', { hold: 0.5 });
  },
});
