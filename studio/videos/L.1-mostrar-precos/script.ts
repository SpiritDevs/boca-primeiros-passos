// L.1 Mostrar preços. Boca is quote-only with "Ocultar preços dos clientes" on. Example prices were set off camera
// (wb-tut/later/a/set-prices.mjs) except one pack (Bucha de nylon fischer SX, 6 × 30 mm, 100 un.), which the video
// finds with the "Sem preço" filter and prices on camera (Preços tab: price per pack, the per-piece hint). Then a
// supplier increase with the bulk editor (Marca fischer, +8 %, rounded to .95), the switch turned off in
// Configurações › Geral, and the shop: price, "Pacote c/ 100", the quote button that stays (Modo de venda is
// Orçamento) and the category list. The shop never shows the per-piece price (Boca's packs have no unit price and the
// admin has no control for it), so the video only says the admin shows it.
//
// Don't record again: prices are on for good, so the pre-flight refuses. Wording changes go into out/L.1/capture.json
// (same text as here), then `pnpm make L.1 --from tts`.
// Irreversible-ish: the switch is turned off for good once PRICES-ON exists. Before that a failed take is reset with
// `node wb-tut/later/a/reset-l1.mjs` (fischer prices back, switch back on).
import { defineVideo } from '../../lib/rec';
import { api, center, consentAnswered, morePrivacy, noTourCard, quietTours } from '../_m6-lib/helpers';

const SX = '/produtos/pacote-bucha-de-nylon-fischer-sx';
const SX100 = 'var_bc_78ad6831fb53f7';

export default defineVideo({
  id: 'L.1',
  slug: 'mostrar-precos',
  module: 'L',
  title: 'Mostrar preços',
  device: 'desktop',
  tip: 'Fornecedor reajustou? Filtre a marca no Editor em massa e aplique a porcentagem de uma vez. O site muda na hora.',
  async run(r) {
    const p = r.page;
    morePrivacy(r);
    await quietTours(r);
    await consentAnswered(r);

    // Pre-flight (off camera): prices hidden, the 6 × 30 pack still without a price.
    // L1_SPLICE=1 re-films steps 3–34 only (after a wording fix), while prices stay on; a-merge-l1.mjs joins it with
    // take 1's shop and switch steps (wb-tut/later/a/L1-take1).
    const SPLICE = !!process.env.L1_SPLICE;
    const settings = await api(r, 'GET', '/admin/api/commerce/settings');
    if (!settings.hidePrices && !SPLICE) throw new Error('L.1 needs "Ocultar preços" on: run reset-l1.mjs (only before PRICES-ON).');
    const sx = await api(r, 'GET', '/admin/api/commerce/products/prod_bc_49bd610a8f3cd8');
    if (sx.variants.find((v: { id: string }) => v.id === SX100)?.priceCents != null) throw new Error('The SX 6 × 30 pack already has a price: run reset-l1.mjs.');

    // 1. The shop today.
    await r.openSite(`${SX}?variant=${SX100}`);
    await r.wait(600);
    await r.say('Marcelo, Roberta: hoje a Boca trabalha só com orçamento, e o site mostra Consultar preço.', {
      point: [[p.getByRole('main').getByText('Consultar preço', { exact: true }).first(), 'Consultar preço']],
    });
    await r.say('Aqui vocês veem como mostrar os preços, quando quiserem. Os preços do vídeo são de exemplo.');

    // 2. Products without a price.
    await r.open('/store/commerce/products');
    await noTourCard(r);
    const main = p.getByRole('main');
    await r.say('Primeiro, todo produto precisa de preço. Em Comércio, Produtos, a coluna Preço mostra o que já tem.', {
      point: [
        [p.getByRole('link', { name: 'Produtos', exact: true }).first(), 'Comércio, Produtos'],
        [main.getByRole('columnheader', { name: 'Preço' }).first(), 'a coluna Preço'],
      ],
    });
    const filters = main.getByRole('button', { name: /^Filtros/ }).first();
    await r.click(filters, 'Para achar o que falta, abra os filtros.');
    await r.wait(400);
    await r.click(p.getByRole('menuitem', { name: 'Sem preço' }), 'Escolha Sem preço.');
    await r.wait(400);
    await r.click(p.getByRole('menuitemradio', { name: /^Preço sob consulta/ }), 'E depois Preço sob consulta.');
    await r.wait(1200);
    const row = main.getByText('Bucha de nylon fischer SX', { exact: true }).first();
    await r.say('Sobrou a Bucha de nylon fischer SX: uma das embalagens está sem preço.', {
      point: [[row, 'a Bucha de nylon fischer SX']],
    });

    // 3. The Preços tab.
    await r.click(row, 'Abra o produto.');
    await r.wait(1000);
    const sheet = p.getByRole('dialog').last();
    await r.click(sheet.getByRole('tab', { name: 'Preços' }), 'Vá na aba Preços.');
    await r.wait(500);
    const which = sheet.getByRole('combobox', { name: 'Preços para' });
    await r.say('Cada medida e embalagem tem o seu preço. Em Preços para, você escolhe qual está editando.', {
      point: [[which, 'Preços para']],
    });
    await r.click(which, 'Abra a lista.');
    await r.wait(400);
    await r.click(p.getByRole('option', { name: /^6 × 30 mm × 100 un\./ }), 'Escolha 6 por 30 milímetros, o pacote com 100.');
    await r.wait(500);
    const price = sheet.getByRole('textbox', { name: 'Preço', exact: true });
    await r.say('O preço está vazio. Vazio quer dizer Consultar preço no site.', {
      point: [[price, 'O preço está vazio']],
    });
    await r.type(price, '12,90', 'Digite o preço do pacote: doze e noventa.');
    await r.wait(500);
    const hint = sheet.getByText(/R\$\s?0,129 cada/).first();
    await r.say('O preço é por embalagem. Logo abaixo, o painel faz a conta por peça: quase treze centavos.', {
      point: [
        [sheet.getByText('por embalagem').first(), 'por embalagem'],
        [hint, 'por peça'],
      ],
    });
    await r.say('Serve para conferir a conta. Na loja, o cliente vê o preço do pacote.', {
      point: [[sheet.getByText('Na página do produto').first(), 'o preço do pacote']],
    });
    const save = sheet.getByRole('button', { name: 'Salvar', exact: true });
    await r.click(save, 'Clique em Salvar. O preço vai ao ar na hora, sem publicar o site.', {
      point: [[sheet.getByText(/vai ao ar ao salvar/i).first(), 'vai ao ar na hora']],
    });
    await r.wait(1200);
    await r.act(
      async () => {
        await p.keyboard.press('Escape');
        await p.waitForTimeout(800);
      },
      'Feche o produto.',
    );
    await r.say('A lista Sem preço ficou vazia. Agora todo produto tem preço.', {
      point: [[main.getByText(/Nada corresponde/).first(), 'ficou vazia']],
    });

    // 4. Many prices at once: the bulk editor.
    const bulkTab = main.getByRole('link', { name: 'Editor em massa' }).or(main.getByRole('tab', { name: 'Editor em massa' })).first();
    await r.click(bulkTab, 'Agora, muitos preços de uma vez: digamos que a fischer reajustou oito por cento. Abra o Editor em massa.');
    await r.wait(1200);
    await r.say('Cada linha é uma medida, com o preço ao lado, como numa planilha.', {
      point: [
        [main.getByRole('columnheader', { name: 'Variante' }).first(), 'Cada linha é uma medida'],
        [main.getByRole('button', { name: 'Selecionar a coluna Preço' }).first(), 'o preço ao lado'],
      ],
    });
    await r.click(main.getByRole('button', { name: /^Filtros/ }).first(), 'Para pegar só a fischer, abra os filtros.');
    await r.wait(400);
    await r.click(p.getByRole('menuitem', { name: 'Marca' }), 'Escolha Marca.');
    await r.wait(400);
    await r.click(p.getByRole('menuitem', { name: /fischer/ }).or(p.getByRole('menuitemradio', { name: /fischer/ })).first(), 'E fischer.');
    await r.wait(1500);
    await r.click(main.getByRole('checkbox', { name: 'Marcar todas as linhas' }), 'Marque todas as linhas.');
    await r.wait(500);
    const bar = main.getByRole('region').filter({ has: p.getByRole('button', { name: /^Aplicar a/ }) });
    await r.say('Aparece a barra de alteração em massa, já em Alterar em porcentagem.', {
      point: [[bar.getByText(/células de preço selecionadas/).first(), 'a barra'], [bar.getByText('Alterar em %'), 'Alterar em porcentagem']],
    });
    await r.type(bar.getByRole('textbox').first(), '8', 'Digite oito.');
    const round = bar.getByRole('combobox').last();
    await r.click(round, 'Em Arredondar para, abra a lista.');
    await r.wait(300);
    await r.click(p.getByRole('option', { name: '.95', exact: true }), 'E escolha ponto noventa e cinco: todo preço termina em noventa e cinco centavos.');
    await r.wait(300);
    await r.say('A prévia mostra como fica o primeiro preço.', {
      point: [[bar.getByText(/→/).first(), 'a prévia']],
    });
    await r.click(bar.getByRole('button', { name: /^Aplicar a/ }), 'Clique em Aplicar.');
    await r.wait(500);
    const saveAll = main.getByRole('button', { name: /^Salvar \d+ alteraç/ });
    await r.say('Os preços novos ficam em amarelo, com o antigo riscado. Ainda não foram salvos.', {
      point: [[main.getByRole('gridcell').filter({ hasText: /\d,\d\d/ }).locator('s, del').first(), 'o antigo riscado'], [saveAll, 'Ainda não foram salvos']],
    });
    await r.click(saveAll, 'Confira e clique em Salvar.');
    await r.wait(1500);

    // 5. The switch.
    const rail = p.getByRole('list', { name: 'Comércio' });
    const settingsLink = rail.getByRole('link', { name: 'Configurações' });
    await center(settingsLink);
    const hide = main.getByRole('switch').first();
    // The API restarts when fixes land: the page then loads read-only (no permissions yet). Reload until editable.
    await r.act(
      async () => {
        await settingsLink.click();
        for (let i = 0; i < 4; i++) {
          await hide.waitFor({ timeout: 8000 }).catch(() => {});
          await p.waitForTimeout(800);
          const paths = await p.evaluate(() => Array.from(document.querySelectorAll('input')).some((i) => i.value === 'produtos'));
          const editable = paths && (await hide.isEnabled().catch(() => false)) && !(await main.getByText(/não alterá-la/).isVisible().catch(() => false));
          if (editable) break;
          await p.reload();
          await p.waitForTimeout(2500);
        }
        await noTourCard(r);
      },
      'Com todos os produtos com preço, vá em Configurações.',
      { target: settingsLink },
    );
    if (SPLICE) return;
    await r.wait(500);
    await r.say('Na aba Geral fica Ocultar preços dos clientes. Ligado, como agora, o site mostra Consultar preço.', {
      point: [
        [main.getByText('Ocultar preços dos clientes'), 'Ocultar preços dos clientes'],
        [hide, 'Ligado, como agora'],
      ],
    });
    if (process.env.L1_DRY) return; // rehearsal: stop before the switch
    await r.click(hide, 'Para mostrar os preços, desligue.');
    await r.wait(400);
    const mode = main.getByRole('radiogroup').first();
    await r.say('O Modo de venda volta a valer. Em Orçamento, todo carrinho vira pedido de orçamento.', {
      point: [
        [main.getByText('Modo de venda', { exact: true }).first(), 'Modo de venda'],
        [mode.getByRole('radio', { name: 'Orçamento' }), 'Orçamento'],
        [main.getByText(/Todo carrinho é enviado como orçamento/).first(), 'todo carrinho'],
      ],
    });
    const saveSettings = p.getByRole('button', { name: 'Salvar alterações' });
    await r.act(
      async () => {
        await saveSettings.click();
        const t = p.getByText('Modo de venda salvo').first();
        await t.waitFor({ timeout: 5000 }).catch(() => {});
        await t.hover().catch(() => {});
      },
      'Clique em Salvar alterações. Vale na hora.',
      { target: saveSettings },
    );
    await r.wait(800);

    // 6. The shop with prices.
    await r.openSite(`${SX}?variant=${SX100}`);
    await r.wait(800);
    const shopMain = p.getByRole('main');
    await r.say('No site, a bucha já mostra o preço do pacote, com a etiqueta Pacote com 100.', {
      point: [
        [shopMain.getByText(/^R\$\s?13,95$/).first(), 'o preço do pacote'],
        [shopMain.getByText('Pacote c/ 100').first(), 'Pacote com 100'],
      ],
    });
    const addQuote = p.getByRole('button', { name: 'Adicionar ao orçamento' }).first();
    await center(addQuote);
    await r.say('E o botão continua Adicionar ao orçamento: o cliente vê o preço, mas ainda pede o orçamento.', {
      point: [
        [addQuote, 'Adicionar ao orçamento'],
        [p.getByRole('button', { name: 'Pedir no WhatsApp' }).first(), 'ainda pede o orçamento'],
      ],
    });
    await r.say('A diferença: o pedido já chega com os preços do site. Vocês conferem e enviam, como sempre.', {
      point: [[addQuote, 'já chega com os preços']],
    });
    await r.say('E os orçamentos que já foram enviados não mudam. Cada um guarda o preço que vocês deram.');

    await r.openSite('/loja/buchas');
    await r.wait(800);
    await r.say('Nas categorias, cada produto mostra o preço. Quem tem várias medidas aparece com a partir de.', {
      point: [
        [shopMain.getByText(/^R\$\s?25,95$/).first(), 'cada produto mostra o preço'],
        [shopMain.getByText(/a partir de/i).first(), 'a partir de'],
      ],
    });
    await r.say('E onde estava Consultar disponibilidade, agora aparece Disponível, em tudo: a Boca não controla estoque pelo site.', {
      point: [[shopMain.getByText('Disponível', { exact: true }).first(), 'Disponível']],
    });
    await r.say('Antes de ligar de verdade, confiram o filtro Sem preço e revisem os preços das medidas que mais vendem.', {
      hold: 0.5,
    });
  },
});
