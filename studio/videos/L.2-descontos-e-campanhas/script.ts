// L.2 Descontos e campanhas. Boca doesn't use discounts today (quote-only). Example prices are on (L.1) and Modo de
// venda is Ambos (B's L.3), so the cart shows the code field. On camera: Comércio › Descontos, a 10 % code (BOCA10)
// with limits (Total de usos 100, Por cliente 1, Fim 31/01/2027), then Campanhas › a dated campaign (Semana da Bucha,
// 20 % off the Buchas category, ends 23/12 18:00), and the shop: the Promoção badge and sale prices on Buchas, BOCA10 in the cart
// on a product outside the campaign (cupom and campanha don't stack: the cart picks the best saving).
// Both are deleted off camera after the take (wb-tut/later/a/reset-l2.mjs); a rehearsal can stop early with L2_DRY=1.
import { defineVideo } from '../../lib/rec';
import { api, center, consentAnswered, morePrivacy, noTourCard, ptBrowser, quietTours } from '../_m6-lib/helpers';

const CODE_NAME = 'Cupom de boas-vindas';
const CAMPAIGN = 'Semana da Bucha';

export default defineVideo({
  id: 'L.2',
  slug: 'descontos-e-campanhas',
  module: 'L',
  title: 'Descontos e campanhas',
  device: 'desktop',
  tip: 'Todo cupom com data para acabar e limite por cliente. Assim um código que vazou num grupo de WhatsApp não vira prejuízo.',
  async run(r) {
    morePrivacy(r);
    await ptBrowser(r);
    await quietTours(r);
    await consentAnswered(r);
    const p = r.page;

    // L2_PART=code films steps 1–18 (the code stays live), L2_PART=campaign steps 19–31 (the campaign stays live) and
    // L2_PART=shop steps 32–39 against both. later/a/l2-parts.sh films them in turn and merge-l2.mjs joins them (the
    // local API restarts every few minutes while fixes land, so three short takes beat one long one).
    const PART = process.env.L2_PART ?? 'all';
    // Pre-flight (off camera): prices shown, a selling mode with a cart, none of this video's discounts left over.
    const settings = await api(r, 'GET', '/admin/api/commerce/settings');
    if (settings.hidePrices) throw new Error('L.2 needs prices shown (L.1, PRICES-ON).');
    if (settings.mode === 'quote' && !process.env.L2_DRY) throw new Error('L.2 needs Modo de venda Comprar or Ambos (B sets Ambos in L.3).');
    const { discounts } = await api(r, 'GET', '/admin/api/commerce/discounts');
    const old = (discounts as { id: string; name: string }[]).filter((d) => d.name === CODE_NAME || d.name === CAMPAIGN);
    if (PART === 'shop' && old.length !== 2) throw new Error('The shop part needs both discounts live.');
    if (PART === 'campaign' && (old.length !== 1 || old[0].name !== CODE_NAME)) throw new Error('The campaign part needs only the code live.');
    if (old.length && PART !== 'shop' && PART !== 'campaign') {
      await api(r, 'POST', '/admin/api/commerce/store-ops', { clientId: 'l2-video', batchId: `l2-clean-${Date.now()}`, ops: old.map((d) => ({ op: 'discount.delete', discountId: d.id })) });
    }

    const main = p.getByRole('main');
    const codePart = async () => {
    await r.open('/store/commerce/discounts');
    await noTourCard(r);
    const tabs = main.getByRole('link', { name: /^Descontos/ }).first();
    await r.say('Marcelo, Roberta: hoje a Boca não usa descontos no site, porque tudo sai no orçamento. Quando os preços estiverem à mostra, eles ficam aqui, em Comércio, Descontos.', {
      point: [[p.locator('a[href$="/commerce/discounts"]').first(), 'Comércio, Descontos']],
    });
    await r.say('Na aba Descontos ficam os cupons. Na aba Campanhas, as promoções com data.', {
      point: [
        [tabs, 'aba Descontos'],
        [main.getByRole('link', { name: /^Campanhas/ }).first(), 'aba Campanhas'],
      ],
    });

    // 1. A 10 % code.
    const newBtn = main.getByRole('button', { name: 'Novo desconto' }).first();
    await r.click(newBtn, 'Comece por um cupom. Clique em Novo desconto.');
    await r.wait(400);
    await r.say('Tem vários tipos: um valor em reais, uma porcentagem, frete grátis, leve mais e pague menos.', {
      point: [
        [p.getByRole('menuitem', { name: 'Valor de desconto' }), 'um valor em reais'],
        [p.getByRole('menuitem', { name: '% de desconto' }), 'uma porcentagem'],
        [p.getByRole('menuitem', { name: 'Frete grátis' }), 'frete grátis'],
        [p.getByRole('menuitem', { name: 'Leve mais, pague menos' }), 'leve mais e pague menos'],
      ],
    });
    await r.click(p.getByRole('menuitem', { name: '% de desconto' }), 'Escolha % de desconto.');
    await r.wait(800);
    const sheet = p.getByRole('dialog').last();
    await r.type(sheet.getByRole('textbox', { name: 'Nome', exact: true }), CODE_NAME, 'Dê um nome que a equipe entenda. Por exemplo, Cupom de boas-vindas.');
    await r.say('A porcentagem já vem em dez, e o desconto sai do pedido inteiro.', {
      point: [
        [sheet.getByRole('textbox', { name: 'Porcentagem de desconto' }), 'dez'],
        [sheet.getByText('O pedido', { exact: true }), 'do pedido inteiro'],
      ],
    });
    const codeRadio = sheet.getByRole('radio', { name: 'Com código' });
    await center(codeRadio);
    await r.say('Em Como os clientes recebem, fica Com código: o cliente digita o cupom no carrinho.', {
      point: [[codeRadio, 'Com código']],
    });
    await r.type(sheet.getByRole('textbox', { name: 'Código 1' }), 'BOCA10', 'Digite o código. Por exemplo, BOCA10.');

    // Limits and dates.
    const total = sheet.getByRole('textbox', { name: 'Total de usos' });
    await r.scroll(sheet.getByText('Limites e programação', { exact: true }), 'Desça até Limites e programação.', { align: 0.15 });
    await r.type(total, '100', 'Em Total de usos, cem. Depois de cem pedidos, o cupom para.');
    await r.type(sheet.getByRole('textbox', { name: 'Por cliente' }), '1', 'Em Por cliente, um. A loja conta pelo e-mail do cliente.');
    const fim = sheet.getByRole('textbox', { name: 'Fim' });
    await r.act(() => fim.fill('2027-01-31T23:59'), 'Em Fim, o dia em que o cupom acaba. Por exemplo, 31 de janeiro.', { target: fim });
    await r.scroll(sheet.getByText('Prévia', { exact: true }), 'Embaixo, a Prévia mostra o desconto num carrinho de exemplo.', { align: 0.3 });
    const add = sheet.getByRole('button', { name: 'Adicionar desconto' });
    await r.act(
      async () => {
        await add.click();
        const t = p.getByText(`${CODE_NAME} adicionado`).first();
        await t.waitFor({ timeout: 6000 }).catch(() => {});
        await t.hover().catch(() => {});
      },
      'Clique em Adicionar desconto.',
      { target: add },
    );
    await r.wait(600);
    await r.say('A ficha continua aberta, agora com o botão Pausar. É por ele que vocês encerram o cupom antes da data.', {
      point: [[sheet.getByRole('button', { name: 'Pausar' }), 'Pausar']],
    });
    await r.act(async () => {
      await p.keyboard.press('Escape');
      await p.waitForTimeout(800);
    }, 'Feche a ficha.');
    const row = main.getByRole('button', { name: new RegExp(`^${CODE_NAME}`) }).or(main.getByText(CODE_NAME, { exact: true })).first();
    await r.say('O cupom está na lista, Ativa, com a contagem de usos e a data do fim.', {
      point: [
        [row, 'na lista'],
        [main.getByText('Ativa', { exact: true }).first(), 'Ativa'],
        [main.getByText('0 / 100').first(), 'contagem de usos'],
        [main.getByText(/31 de jan/).first(), 'a data do fim'],
      ],
    });

    };
    const campaignPart = async () => {
    if (PART === 'campaign') {
      await r.open('/store/commerce/discounts');
      await noTourCard(r);
      await main.getByText(CODE_NAME, { exact: true }).first().waitFor({ timeout: 30_000 });
    }
    // 2. A dated campaign on a category.
    await r.click(main.getByRole('link', { name: /^Campanhas/ }).first(), 'Agora uma promoção com data. Abra a aba Campanhas.');
    await r.wait(500);
    await r.click(main.getByRole('button', { name: 'Nova campanha' }).first(), 'Clique em Nova campanha.');
    await r.wait(1200);
    const camp = p.getByRole('dialog').last();
    await r.type(camp.getByRole('textbox', { name: 'Nome da campanha' }), CAMPAIGN, 'Dê um nome. Por exemplo, Semana da Bucha.');
    const group = camp.getByRole('combobox', { name: 'Adicionar grupo' });
    await r.click(group, 'Em Adicionar categoria, coleção ou marca, escolha o que entra na promoção.');
    await r.wait(400);
    await r.act(
      async () => {
        await p.keyboard.type('Buchas', { delay: 60 });
        await p.waitForTimeout(600);
        await p.getByRole('option', { name: /^Buchas/ }).first().click();
        await p.waitForTimeout(800);
      },
      'Digite Buchas e escolha a categoria.',
      { target: group },
    );
    const pct = camp.getByRole('textbox', { name: /Buchas/ }).first();
    await r.type(pct, '20', 'Vinte por cento de desconto.');
    await r.wait(600);
    await r.say('A faixa amarela no alto já resume a campanha: vinte por cento nos itens escolhidos.', {
      point: [[camp.getByText(/de desconto/).first(), 'a faixa amarela']],
    });
    await r.scroll(camp.getByText('Preços dos produtos', { exact: true }), 'Desça um pouco.', { align: 0.12 });
    await r.say('Cada medida aparece com o preço normal, o preço da promoção e a economia.', {
      point: [
        [camp.getByText(/0570070 · R\$/).first(), 'o preço normal'],
        [camp.getByText('Preço de venda', { exact: true }).first(), 'o preço da promoção'],
        [camp.getByText('Economia', { exact: true }).first(), 'a economia'],
      ],
    });
    const end = camp.getByRole('textbox', { name: 'Fim' });
    await center(end);
    await r.act(() => end.fill('2026-12-23T18:00'), 'Em Fim, quando a campanha acaba: 23 de dezembro, às seis da tarde. Com Início em branco, ela começa na hora.', {
      target: end,
      point: [[camp.getByRole('textbox', { name: 'Início' }), 'Início em branco']],
    });
    await r.click(camp.getByRole('button', { name: 'Revisar campanha' }), 'Clique em Revisar campanha.');
    await r.wait(800);
    await r.say('A revisão resume tudo: quatro medidas em promoção, começa agora e termina dia 23.', {
      point: [
        [camp.getByText(/SKUs em promoção/).first(), 'quatro medidas'],
        [camp.getByText(/Início imediato/).first(), 'começa agora'],
      ],
    });
    await r.say('E avisa: cupom e campanha não se somam. O carrinho escolhe o melhor desconto para o cliente.', {
      point: [[camp.getByText(/não se acumulam/).first(), 'não se somam']],
    });
    if (process.env.L2_DRY) return;
    const start = camp.getByRole('button', { name: 'Iniciar campanha' });
    await r.act(
      async () => {
        await start.click();
        const t = p.getByText('Campanha ativa').first();
        await t.waitFor({ timeout: 6000 }).catch(() => {});
        await t.hover().catch(() => {});
        await main.getByText(CAMPAIGN, { exact: true }).first().waitFor({ timeout: 30_000 }).catch(() => {});
      },
      'Clique em Iniciar campanha.',
      { target: start },
    );
    await r.wait(800);

    };
    const shopPart = async () => {
    // 3. The shop. With a campaign live the local server renders a shop page in 7–25 s (see the report), so each page
    // is loaded once off camera first and navigation may take up to two minutes.
    p.setDefaultNavigationTimeout(120_000);
    const warm = (path: string) => p.request.get(`${r.cfg.siteBase}${path}`, { timeout: 120_000 }).catch(() => {});
    await warm('/loja/buchas');
    await r.openSite('/loja/buchas');
    await r.wait(800);
    const shop = p.getByRole('main');
    await r.say('No site, as buchas já aparecem com a etiqueta Promoção e o preço com desconto. Os preços do vídeo são de exemplo.', {
      point: [
        [shop.getByText(/^promoção$/i).first(), 'a etiqueta Promoção'],
        [shop.getByText(/R\$\s?20,76/).first(), 'o preço com desconto'],
      ],
    });
    await warm('/produtos/pacote-trava-rosca-vermelho-orbifix-4');
    await r.openSite('/produtos/pacote-trava-rosca-vermelho-orbifix-4');
    await r.wait(800);
    const addCart = p.getByRole('button', { name: /^Adicionar ao carrinho/ }).first();
    await r.say('Agora o cupom, num produto fora da campanha: este trava-rosca.', {
      point: [[p.getByRole('heading', { level: 1 }), 'este trava-rosca']],
    });
    await r.click(addCart, 'O cliente clica em Adicionar ao carrinho.');
    await r.wait(4000);
    await warm('/carrinho');
    await r.openSite('/carrinho');
    await r.wait(800);
    const codeInput = p.getByRole('textbox', { name: 'Cupom de desconto' });
    await center(codeInput);
    await r.say('No carrinho fica o campo Cupom de desconto.', { point: [[codeInput, 'Cupom de desconto']] });
    await r.type(codeInput, 'boca10', 'Ele digita o código. Maiúscula ou minúscula, tanto faz.');
    const apply = codeInput.locator('xpath=ancestor::form[1]').getByRole('button').first();
    await r.click(apply, 'E clica em Aplicar.');
    await p.getByText('BOCA10', { exact: true }).first().waitFor({ timeout: 90_000 }).catch(() => {});
    await r.wait(1200);
    await r.say('O cupom aparece aplicado, e o total já vem com o desconto.', {
      point: [
        [p.getByText('BOCA10', { exact: true }).first(), 'O cupom aparece aplicado'],
        [p.getByText('Descontos', { exact: true }).first(), 'com o desconto'],
      ],
    });
    await r.say('Antes de usar de verdade, teste o cupom num carrinho, como aqui. A campanha também tem o botão Pausar, para encerrar antes da data.', { hold: 0.5 });
    };
    if (PART === 'all' || PART === 'code') await codePart();
    if (PART === 'all' || PART === 'campaign') await campaignPart();
    if (PART === 'all' || PART === 'shop') await shopPart();
  },
});
