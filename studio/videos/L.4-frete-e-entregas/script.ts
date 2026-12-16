// L.4 Frete e entregas. Comércio › Configurações › Frete: pickup at both stores (already on), a new "Entrega em
// Niterói" local delivery area added on camera (CEPs 24000-000–24399-999, Mon–Fri, R$ 15, free over R$ 300), the zone
// "Estado do Rio de Janeiro" with its flat rate (made off camera before the take, so agent C could film L.6), the
// Melhor Envio sheet (Token and Contact email explained, nothing typed, Cancelar), then the shop's checkout for a
// Niterói CEP. To retake: delete the "Entrega em Niterói" area (reset-l4.mjs in /Users/coreybaines/wb-tut/later/b).
import { defineVideo } from '../../lib/rec';
import { consentAnswered, morePrivacy, noTourCard, ptBrowser, quietTours } from '../_m6-lib/helpers';

const AREA = 'Entrega em Niterói';
const ZONE = 'Estado do Rio de Janeiro';
const RATE = 'Entrega padrão';
const NITEROI = '24000-000–24399-999';

export default defineVideo({
  id: 'L.4',
  slug: 'frete-e-entregas',
  module: 'L',
  title: 'Frete e entregas',
  device: 'desktop',
  tip: 'Comece com a retirada e a entrega em Niterói. Quando a entrega local estiver redonda, abram o resto do estado.',
  async run(r) {
    morePrivacy(r);
    // Native time fields read 14:00 (not 02:00 PM) only in a Chromium started with --lang=pt-BR.
    const p = await ptBrowser(r);
    await quietTours(r);
    await consentAnswered(r);
    // The "What's new" card at the foot of the rail (data-tour="news") stays out of the shot, like the tour chip.
    await r.context.addInitScript({
      content: `(() => { const add = () => { const s = document.createElement('style'); s.textContent = '[data-tour="news"]{display:none!important}'; document.head.appendChild(s); }; if (document.head) add(); else document.addEventListener('DOMContentLoaded', add); })();`,
    });

    await r.open('/store/commerce/settings/shipping');
    await noTourCard(r);
    let main = p.getByRole('main');
    const tabs = main.getByRole('navigation', { name: 'Seções' });
    await r.say('Marcelo, Roberta: hoje a entrega da Boca é combinada no orçamento.');
    await r.say('Quando o site vender direto, o frete se configura aqui, em Comércio, Configurações, Frete.', {
      point: [[tabs.getByRole('link', { name: 'Frete' }), 'Frete']],
    });

    // Pickup: already on.
    const pickup = main.getByRole('heading', { name: 'Retirada na loja' }).locator('xpath=ancestor::section[1]');
    await r.say('A Retirada na loja já está pronta: Loja Itaipu e Loja Piratininga, sem custo para o cliente.', {
      point: [
        [main.getByRole('heading', { name: 'Retirada na loja' }), 'Retirada na loja'],
        [pickup.getByRole('switch', { name: 'Loja Itaipu' }), 'Loja Itaipu'],
        [pickup.getByRole('switch', { name: 'Loja Piratininga' }), 'Loja Piratininga'],
      ],
    });
    await r.say('Os horários e as instruções da retirada vêm da aba Locais.', {
      point: [
        [pickup.getByText(/Horários e instruções vêm de Locais/), 'instruções da retirada'],
        [tabs.getByRole('link', { name: /^Locais/ }), 'Locais'],
      ],
    });

    // Local delivery: Niterói by CEP.
    const local = main.getByRole('heading', { name: 'Entrega local' }).locator('xpath=ancestor::section[1]');
    await r.click(local.getByRole('button', { name: 'Adicionar área' }), 'Para entregar em Niterói com o carro da loja, use a Entrega local. Clique em Adicionar área.', {
      point: [[main.getByRole('heading', { name: 'Entrega local' }), 'Entrega local']],
    });
    await r.wait(700);
    const sheet = p.getByRole('dialog');
    await r.type(sheet.getByRole('textbox', { name: 'Nome' }), AREA, 'Dê um nome que o cliente entende: Entrega em Niterói.');
    await r.say('Sai de diz de qual loja o carro sai. Aqui, a Loja Itaipu.', {
      point: [[sheet.getByRole('combobox', { name: 'Sai de' }), 'Sai de']],
    });
    await r.type(sheet.getByRole('textbox', { name: 'CEPs' }), NITEROI, 'Em CEPs, a faixa de Niterói: os CEPs que começam de 240 a 243.');
    await r.say('Dá para pôr mais faixas ou CEPs soltos, separados por vírgula.', {
      point: [[sheet.getByRole('textbox', { name: 'CEPs' }), 'separados por vírgula']],
    });
    const chip = (d: string) => sheet.getByRole('checkbox', { name: d }).or(sheet.getByRole('button', { name: d, exact: true })).first();
    await r.act(
      async () => {
        for (const d of ['seg.', 'qua.', 'sex.']) {
          await chip(d).click();
          await p.waitForTimeout(150);
        }
      },
      'Marque os dias em que o carro sai. Aqui, de segunda a sexta.',
      { target: chip('sex.'), point: [[chip('seg.'), 'segunda']] },
    );
    const price = sheet.getByRole('textbox', { name: /^Preço/ });
    await r.say('O preço da entrega já veio com 15 reais.', { point: [[price, '15 reais']] });
    await r.type(sheet.getByRole('textbox', { name: /^Grátis acima de/ }), '300', 'Em Grátis acima de, ponha 300. Pedido acima de 300 reais tem entrega grátis.');
    await r.say('Peça até e Dias de antecedência: pedido feito até as 14 horas sai no dia de entrega seguinte.', {
      point: [
        [sheet.getByRole('textbox', { name: 'Peça até' }), 'Peça até'],
        [sheet.getByRole('textbox', { name: 'Dias de antecedência' }), 'Dias de antecedência'],
      ],
    });
    const save = sheet.getByRole('button', { name: 'Salvar' });
    await r.act(
      async () => {
        await save.click();
        await sheet.waitFor({ state: 'hidden' });
        const t = p.getByText(/^Área adicionada/).first();
        await t.waitFor();
        await t.hover();
      },
      'Clique em Salvar.',
      { target: save },
    );
    main = p.getByRole('main');
    const area = main.getByRole('heading', { name: 'Entrega local' }).locator('xpath=ancestor::section[1]');
    await r.say('A área aparece no quadro, com os CEPs, os dias e o preço, grátis acima de 300.', {
      point: [
        [area.getByText(AREA, { exact: true }), 'A área'],
        [area.getByText(/24000-000/).first(), 'os CEPs'],
        [area.getByText(/grátis acima de/i).first(), 'grátis acima de 300'],
      ],
    });

    // Zones: the state of Rio, made before the take.
    const zones = main.getByRole('heading', { name: 'Zonas' }).locator('xpath=ancestor::section[1]');
    await r.scroll(main.getByRole('heading', { name: 'Zonas' }), 'Para mais longe, use as Zonas.', { align: 0.15 });
    await r.say('Já tem uma zona para o estado do Rio de Janeiro. Uma zona cobre estados ou faixas de CEP.', {
      point: [[zones.getByText(ZONE, { exact: true }).first(), 'uma zona para o estado'], [zones.getByText('RJ', { exact: true }).first(), 'estados']],
    });
    const rates = main.getByRole('heading', { name: new RegExp(`^Tarifas · ${ZONE}`) }).locator('xpath=ancestor::section[1]');
    await r.say('A tarifa dela: Entrega padrão, 35 reais, de 3 a 5 dias úteis.', {
      point: [
        [rates.getByText(RATE, { exact: true }).first(), 'Entrega padrão'],
        [rates.getByRole('textbox').first(), '35 reais'],
        [rates.getByText(/3 a 5 dias úteis/).first(), '3 a 5 dias úteis'],
      ],
    });
    await r.say('Aqui também dá para ligar frete grátis acima de um valor, só para essa tarifa.', {
      point: [[rates.getByRole('switch').first(), 'frete grátis acima de um valor']],
    });

    // Melhor Envio: explain, never connect.
    const carriers = main.getByRole('heading', { name: /^Tarifas e etiquetas de transportadora/ }).locator('xpath=ancestor::section[1]');
    await r.scroll(main.getByRole('heading', { name: /^Tarifas e etiquetas de transportadora/ }), 'Para mandar pelos Correios e por outras transportadoras, existe o Melhor Envio.', { align: 0.3 });
    await r.click(carriers.getByRole('button', { name: 'Conectar uma transportadora' }), 'Clique em Conectar uma transportadora.');
    await r.wait(700);
    const csheet = p.getByRole('dialog');
    await r.click(csheet.getByRole('radio', { name: /Melhor Envio/ }), 'Escolha Melhor Envio.');
    await r.say('Ele pede um Token, que vocês geram no site do Melhor Envio, e um e-mail de contato.', {
      point: [
        [csheet.getByText('Token', { exact: true }), 'um Token'],
        [csheet.getByText('E-mail de contato', { exact: true }), 'um e-mail de contato'],
      ],
    });
    await r.say('Conectado, ele calcula o frete pelo CEP, na hora, com PAC, SEDEX e outras transportadoras.');
    await r.say('E a etiqueta sai da ficha do pedido, paga com o saldo da conta de vocês no Melhor Envio.');
    await r.click(csheet.getByRole('button', { name: 'Cancelar' }), 'Neste vídeo não conectamos nada. Clique em Cancelar.');

    // The customer's side.
    if (process.env.L4_STOP === 'shop') return;
    await shopCheckout(r);
  },
});

/** The customer's side: the cart's shipping estimate for a Niterói CEP, free over R$ 300, and the checkout's three
 * choices. Not the "Entrega local" day list: it shows no dates and asks no address yet (reported to the coordinator). */
async function shopCheckout(r: Parameters<Parameters<typeof defineVideo>[0]['run']>[0]) {
  const p = r.page;
  // Off camera: one trava-rosca in the cart, as a customer would have it.
  await p.goto(new URL('/produtos/pacote-trava-rosca-vermelho-orbifix-4', r.cfg.siteBase).href);
  await p.getByRole('button', { name: 'Adicionar ao carrinho' }).first().click();
  await p.waitForTimeout(1200);
  await r.openSite('/carrinho');
  const cart = p.getByRole('main');
  const cep = cart.getByRole('textbox', { name: 'CEP' });
  await r.say('Agora, o lado do cliente. Já no carrinho, ele calcula o frete pelo CEP.', {
    point: [[cart.getByRole('heading', { name: 'Calcular frete' }), 'calcula o frete pelo CEP']],
  });
  await r.type(cep, '24230-000', 'Por exemplo, um CEP de Niterói.');
  await r.click(cart.getByRole('button', { name: 'Calcular' }), 'Clique em Calcular.');
  await r.wait(1200);
  const row = (name: string) => cart.getByRole('listitem').filter({ hasText: name }).first();
  await r.say('Aparecem a Entrega padrão, por 35 reais, e a Entrega em Niterói, por 15, com as próximas datas.', {
    point: [
      [row('Entrega padrão'), 'Entrega padrão'],
      [row('Entrega em Niterói'), 'Entrega em Niterói'],
      [row('Entrega em Niterói').getByText(/de dez\./), 'as próximas datas'],
    ],
  });
  const qty = cart.getByRole('spinbutton', { name: /^Quantidade/ }).first();
  await r.type(qty, '11', 'E se o pedido passar de 300 reais? Aqui, onze unidades.');
  await p.keyboard.press('Tab');
  await r.wait(1500);
  await r.click(cart.getByRole('button', { name: 'Calcular' }), 'Calcule de novo.');
  await r.wait(1200);
  await r.say('A Entrega em Niterói ficou grátis.', {
    point: [[row('Entrega em Niterói').getByText('Grátis'), 'grátis']],
  });
  const finish = cart.getByRole('button', { name: 'Finalizar compra' });
  await r.scroll(finish, 'O resto é como no vídeo anterior: Finalizar compra.', { align: 0.5 });
  await r.click(finish, 'Clique em Finalizar compra.');
  await r.wait(1200);
  const next = p.getByRole('button', { name: 'Continuar' }).first();
  await r.act(
    async () => {
      await p.getByRole('textbox', { name: 'E-mail' }).fill('daniel@exemplo.com.br');
      await p.getByRole('textbox', { name: 'Nome completo' }).fill('Daniel Exemplo');
      await p.getByRole('textbox', { name: 'Celular' }).fill('(21) 99999-0000');
      await next.click();
      await p.getByRole('group', { name: 'Opções de entrega' }).waitFor();
      await p.getByRole('heading', { name: /Entrega$/ }).first().evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' as ScrollBehavior }));
    },
    'Depois do contato, clique em Continuar.',
    { target: next },
  );
  const opts = p.getByRole('group', { name: 'Opções de entrega' });
  await r.say('Na entrega, o cliente escolhe entre Entrega, Retirar na loja e Entrega local, cada uma com o seu preço.', {
    point: [
      [opts.getByRole('radio', { name: /^Entrega a partir de/ }), 'Entrega,'],
      [opts.getByRole('radio', { name: /^Retirar na loja/ }), 'Retirar na loja'],
      [opts.getByRole('radio', { name: /^Entrega local/ }), 'Entrega local'],
    ],
  });
  await r.say('Antes de ligar para clientes, façam um pedido de teste com um CEP de Niterói e um de fora, e confiram os preços.');
}
