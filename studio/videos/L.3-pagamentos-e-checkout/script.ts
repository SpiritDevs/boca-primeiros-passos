// L.3 Pagamentos (Pix e cartão) e checkout. Starts with no payment account (Comércio › Configurações › Pagamentos says
// "Ainda não conectado"), adds a Test payments account in the organisation's Pagamentos (production can't connect
// Stripe yet either: the platform keys aren't set there), turns Modo de venda to Ambos, sets the terms and returns
// pages in Checkout, then buys one item on the shop with the test card (pickup at Loja Itaipu) and opens the order in
// Pedidos. Irreversible from "Adicionar conta" on: to retake the whole video, run `node ops.mjs reset-l3` in
// /Users/coreybaines/wb-tut/later/b first (removes the test account, which other videos' orders then lose).
// L3_DRY=1 stops before "Pagar" (rehearsal). L3_PART=shop records only the shop and Pedidos part: the published video
// is the admin part of the first take (17 Dec, 06:41) followed by a shop take (spliced with b/splice-l3.py), because
// the account can't be added again while other videos use it.
import type { Locator } from 'playwright';
import { defineVideo } from '../../lib/rec';
import { consentAnswered, morePrivacy, noTourCard, quietTours } from '../_m6-lib/helpers';

const BUYER = { name: 'Rita Exemplo', email: 'rita@exemplo.com.br', phone: '(21) 99999-0000', cpf: '111.444.777-35' };
const PRODUCT = '/produtos/pacote-trava-rosca-vermelho-orbifix-4';

export default defineVideo({
  id: 'L.3',
  slug: 'pagamentos-e-checkout',
  module: 'L',
  title: 'Pagamentos (Pix e cartão) e checkout',
  device: 'desktop',
  tip: 'Faça a primeira compra de verdade com o cartão da própria loja, num item barato. Você vê tudo o que o cliente vê, do carrinho ao e-mail.',
  async run(r) {
    morePrivacy(r);
    await quietTours(r);
    await consentAnswered(r);
    // The "What's new" card at the foot of the rail (data-tour="news") stays out of the shot, like the tour chip.
    await r.context.addInitScript({
      content: `(() => { const add = () => { const s = document.createElement('style'); s.textContent = '[data-tour="news"]{display:none!important}'; document.head.appendChild(s); }; if (document.head) add(); else document.addEventListener('DOMContentLoaded', add); })();`,
    });
    // Production shows the same English line (no platform Stripe keys there either); the fixer has it in
    // ENGLISH-LATER.md. Until it is in Portuguese, the add-account sheet leaves it out.
    await r.context.route('**/admin/api/orgs/*/payment-accounts', async (route) => {
      try {
        if (route.request().method() !== 'GET') return await route.continue();
        const res = await route.fetch();
        const j = await res.json().catch(() => null);
        if (j?.connect?.reason && /isn.t set up on this builder/.test(j.connect.reason)) delete j.connect.reason;
        return await route.fulfill({ response: res, json: j });
      } catch {
        await route.abort().catch(() => {});
      }
    });
    let p = r.page;
    const toastHover = async (text: RegExp) => {
      const t = p.getByText(text).first();
      await t.waitFor();
      await t.hover();
    };

    let main = p.getByRole('main');
    if (process.env.L3_PART !== 'shop') {
    // 1. The store's Pagamentos tab, before any account.
    await r.open('/store/commerce/settings/payments');
    await noTourCard(r);
    main = p.getByRole('main');
    const tabs = main.getByRole('navigation', { name: 'Seções' });
    await r.say('Marcelo, Roberta: hoje a Boca trabalha só com orçamento.');
    await r.say('Para vender direto no site, com Pix e cartão, tudo começa aqui, em Comércio, Configurações, Pagamentos.', {
      point: [[tabs.getByRole('link', { name: 'Pagamentos' }), 'Pagamentos']],
    });
    await r.say('Quem recebe o dinheiro é o Stripe. Este quadro diz: Ainda não conectado.', {
      point: [[main.getByText('Ainda não conectado'), 'Ainda não conectado']],
    });
    await r.say('Para conectar, o Stripe pede os dados da empresa, a conta bancária e um documento de identidade.', {
      point: [[main.getByText(/dados da empresa, conta bancária/), 'os dados da empresa']],
    });
    await r.click(main.getByRole('link', { name: 'Conectar Stripe' }), 'O botão Conectar Stripe leva às contas de pagamento. Clique nele.');
    await r.wait(800);

    // 2. Organisation › Pagamentos: add Test payments.
    main = p.getByRole('main');
    const add = main.getByRole('button', { name: 'Adicionar conta' }).first();
    await r.say('O Stripe ainda precisa ser liberado pela equipe do Webbuildr. Por isso, usamos o modo de teste.', {
      point: [[main.getByRole('button', { name: 'Adicionar Pagamentos de teste' }), 'o modo de teste']],
    });
    await r.click(add, 'Clique em Adicionar conta.');
    await r.wait(800);
    const sheet = p.getByRole('dialog');
    await r.say('O provedor é Pagamentos de teste: nenhum dinheiro de verdade é movimentado.', {
      point: [
        [sheet.getByRole('radio', { name: 'Pagamentos de teste' }).or(sheet.getByText('Pagamentos de teste', { exact: true })).first(), 'Pagamentos de teste'],
        [sheet.getByText(/Nenhum dinheiro é movimentado/), 'nenhum dinheiro'],
      ],
    });
    if (process.env.L3_STOP === 'sheet') return; // rehearsal of the part before anything is saved
    const submit = sheet.getByRole('button', { name: 'Adicionar conta' });
    await r.act(
      async () => {
        await submit.click();
        await toastHover(/foi adicionad|está adicionad|adicionada/);
      },
      'Clique em Adicionar conta.',
      { target: submit },
    );
    await r.say('Pronto: é a conta padrão da Boca.', {
      point: [[p.getByText(/foi adicionad|está adicionad|adicionada/).first(), 'Pronto']],
    });

    // 3. Back to the store: ways to pay and selling mode.
    await r.open('/store/commerce/settings/payments');
    await noTourCard(r);
    main = p.getByRole('main');
    await r.say('De volta à loja, o quadro agora mostra Pagamentos de teste, Conectado.', {
      point: [
        [main.getByText('Pagamentos de teste', { exact: true }).first(), 'Pagamentos de teste'],
        [main.getByText('Conectado', { exact: true }).first(), 'Conectado'],
      ],
    });
    const way = (name: string) => main.getByRole('switch', { name, exact: true });
    await r.say('Em Formas de pagamento, o cartão fica sempre ligado.', {
      point: [
        [main.getByRole('heading', { name: 'Formas de pagamento' }), 'Formas de pagamento'],
        [way('Cartões'), 'cartão'],
      ],
    });
    await r.say('O Pix também já está ligado.', {
      point: [[way('Pix'), 'Pix']],
    });

    const mode = main.getByRole('radiogroup').first();
    await r.scroll(main.getByRole('heading', { name: 'Modo de venda' }), 'Mais abaixo vem o mais importante: o Modo de venda.', { align: 0.25 });
    await r.say('Orçamento é como hoje. Comprar vende direto. Ambos deixa o cliente escolher.', {
      point: [
        [mode.getByRole('radio', { name: 'Orçamento' }), 'Orçamento'],
        [mode.getByRole('radio', { name: 'Comprar' }), 'Comprar'],
        [mode.getByRole('radio', { name: 'Ambos' }), 'Ambos'],
      ],
    });
    await r.click(mode.getByRole('radio', { name: 'Ambos' }), 'Para a Boca, Ambos: quem quer pagar, paga; quem quer preço especial, pede orçamento. Clique em Ambos.');
    const modeCard = mode.locator('xpath=ancestor::section[1]');
    const saveMode = modeCard.getByRole('button', { name: 'Salvar alterações' }).or(p.getByRole('button', { name: 'Salvar alterações' })).first();
    await r.act(
      async () => {
        await saveMode.click();
        await toastHover(/salvo/i);
      },
      'Clique em Salvar alterações. Vale na hora, sem publicar o site.',
      { target: saveMode },
    );

    // 4. Checkout tab.
    await r.click(tabs.getByRole('link', { name: 'Checkout' }), 'Agora, a aba Checkout: a página onde o cliente paga.');
    await r.wait(600);
    main = p.getByRole('main');
    await r.say('Pedido mínimo recusa pedidos abaixo de um valor.', {
      point: [[main.getByRole('textbox', { name: /^Pedido mínimo/ }), 'Pedido mínimo']],
    });
    const terms = main.getByRole('combobox', { name: 'Página de termos' });
    const returns = main.getByRole('combobox', { name: 'Página de devoluções' });
    await r.say('Página de termos e Página de devoluções ganham um link no checkout. Vamos escolher as duas.', {
      point: [
        [terms, 'Página de termos'],
        [returns, 'Página de devoluções'],
      ],
    });
    await pick(r, terms, 'Termos', 'Abra Página de termos.');
    await pick(r, returns, 'Trocas', 'Agora, Página de devoluções.');
    const saveCheckout = p.getByRole('button', { name: 'Salvar alterações' }).first();
    await r.act(
      async () => {
        await saveCheckout.click();
        await toastHover(/salvo/i);
      },
      'Clique em Salvar alterações.',
      { target: saveCheckout },
    );
    const taxIds = main.getByRole('list', { name: 'Documentos fiscais dos clientes' });
    await r.scroll(main.getByRole('heading', { name: 'Documentos fiscais dos clientes' }), 'Logo abaixo ficam os Documentos fiscais dos clientes: o CPF ou CNPJ.', { align: 0.3 });
    await r.say('Quando a Boca emitir nota fiscal pelo site, deixe o CPF do checkout em Obrigatório.', {
      point: [[taxIds.getByRole('combobox', { name: 'CPF ou CNPJ em checkout' }), 'Obrigatório']],
    });
    }

    // 5. The shop: one test purchase, picked up at Loja Itaipu.
    await shopPurchase(r);
    p = r.page;
    if (process.env.L3_DRY) return;

    // 6. The order in Pedidos (the list, not the sheet: its header still ends "· Test", ENGLISH-LATER.md).
    await r.open('/store/commerce/orders');
    await noTourCard(r);
    main = p.getByRole('main');
    const row = main.getByRole('row').filter({ hasText: BUYER.name }).first();
    await r.say('No painel, a compra já aparece em Comércio, Pedidos, no alto da lista.', {
      point: [[p.getByRole('link', { name: /^Pedidos/ }).first(), 'Pedidos'], [row.getByRole('button').first(), 'no alto da lista']],
    });
    await r.say('Está marcada como Pedido de teste, paga, e espera em Para embalar.', {
      point: [
        [row.getByText('Pedido de teste').first(), 'Pedido de teste'],
        [row.getByRole('cell', { name: 'Pago', exact: true }), 'paga'],
        [row.getByRole('cell', { name: 'Para embalar', exact: true }), 'Para embalar'],
      ],
    });
    await r.say('Antes de vender de verdade: conectem o Stripe da Boca, confiram os preços e façam uma compra pequena com um cartão de vocês.');
  },
});

/** Opens a page picker, searches for the page and chooses it (three steps). */
async function pick(r: Parameters<Parameters<typeof defineVideo>[0]['run']>[0], box: Locator, option: string, open: string) {
  const p = r.page;
  await r.click(box, open, { at: 0.5 });
  await r.wait(400);
  await r.type(p.getByPlaceholder(/^Pesquisar/).last(), option, `Digite ${option}.`);
  await r.wait(300);
  const opt = p.getByRole('option', { name: new RegExp(option) }).first();
  await r.click(opt, 'E escolha a página.', { at: 0.4 });
  await r.wait(300);
}

/** The customer's side: product page → cart → checkout → pay with the test card → confirmation. */
async function shopPurchase(r: Parameters<Parameters<typeof defineVideo>[0]['run']>[0]) {
  const p = r.page;
  await r.openSite(PRODUCT);
  const main = p.getByRole('main');
  await r.click(main.getByRole('button', { name: 'Adicionar ao carrinho' }).first(), 'No site, com preços de exemplo, o botão agora é Adicionar ao carrinho. Clique nele.', {
    point: [[main.getByText('R$ 27,90').first(), 'preços de exemplo']],
  });
  await r.wait(800);
  await r.click(p.getByRole('link', { name: 'Ver carrinho' }).or(p.getByRole('button', { name: 'Ver carrinho' })).first(), 'Clique em Ver carrinho.');
  await r.wait(800);
  const cart = p.getByRole('main');
  const checkout = cart.getByRole('button', { name: 'Finalizar compra' });
  await r.say('No carrinho, o cliente escolhe: Finalizar compra, para pagar agora, ou Enviar como orçamento.', {
    point: [
      [checkout, 'Finalizar compra'],
      [cart.getByText('Enviar como orçamento').first(), 'Enviar como orçamento'],
    ],
  });
  await r.click(checkout, 'Clique em Finalizar compra.');
  await r.wait(1000);

  await r.type(p.getByRole('textbox', { name: 'E-mail' }), BUYER.email, 'Preencha como o cliente: o e-mail,');
  const nome = p.getByRole('textbox', { name: 'Nome completo' });
  const cel = p.getByRole('textbox', { name: 'Celular' });
  const cpf = p.getByRole('textbox', { name: /^CPF ou CNPJ/ });
  await r.act(
    async () => {
      await nome.fill(BUYER.name);
      await cel.fill(BUYER.phone);
      await cpf.fill(BUYER.cpf);
    },
    'depois o nome, o celular e o CPF.',
    { point: [[nome, 'o nome'], [cel, 'o celular'], [cpf, 'o CPF']] },
  );
  await r.click(p.getByRole('button', { name: 'Continuar' }).first(), 'Clique em Continuar.');
  await r.wait(1000);

  await r.click(p.getByRole('group', { name: 'Opções de entrega' }).getByRole('radio', { name: /^Retirar na loja/ }), 'A entrega fica para o próximo vídeo. Aqui, escolha Retirar na loja.');
  await r.wait(800);
  const itaipu = p.getByRole('radio', { name: /Loja Itaipu/ });
  await r.say('A Loja Itaipu já vem marcada, e é grátis.', {
    point: [
      [itaipu, 'Loja Itaipu'],
      [itaipu.locator('xpath=ancestor::li[1]').getByText('Grátis'), 'grátis'],
    ],
  });
  await r.click(p.getByRole('button', { name: 'Continuar' }).first(), 'Clique em Continuar.');
  await r.wait(1000);

  const pay = p.getByRole('group', { name: 'Pagar com' });
  await r.say('No modo de teste, aparece só o Pagamento de teste, com o cartão 4242 já preenchido.', {
    point: [
      [pay.getByRole('radio', { name: 'Pagamento de teste' }), 'Pagamento de teste'],
      [pay.getByRole('textbox', { name: 'Número do cartão de teste' }), 'o cartão 4242'],
    ],
  });
  await r.say('Com o Stripe da Boca conectado, aqui aparecem o Pix e o cartão de verdade.', {
    point: [[pay.getByText('A loja está em modo de teste', { exact: false }), 'o Pix e o cartão']],
  });
  if (process.env.L3_DRY) return;
  const payBtn = p.getByRole('button', { name: /^Pagar/ });
  await r.click(payBtn, 'Clique em Pagar.');
  await r.wait(2500);
  await p.getByRole('heading', { name: 'Obrigado pelo pedido' }).waitFor({ timeout: 20000 });
  await r.say('Pronto: Obrigado pelo pedido. E a faixa amarela avisa: pedido de teste, nenhum dinheiro foi cobrado.', {
    point: [
      [p.getByRole('heading', { name: 'Obrigado pelo pedido' }), 'Obrigado pelo pedido'],
      [p.getByText(/^Pedido de teste: nenhum dinheiro foi cobrado/), 'nenhum dinheiro foi cobrado'],
    ],
  });
}
