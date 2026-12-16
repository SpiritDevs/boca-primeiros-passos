// 7.1 Encontrar e editar um produto. Comércio › Produtos: the list, filters, search by SKU and name, the product
// sheet and its tabs, then a small edit (Resumo curto) that is saved and undone with "Desfazer".
import { defineVideo, type Rec } from '../../lib/rec';
import { api, hideStrayEnglish, noTour, quietTours, sheet, storeOps } from '../_m7-lib/helpers';

const CHIP = 'prod_88c2c9779eef';

export default defineVideo({
  id: '7.1',
  slug: 'encontrar-e-editar-um-produto',
  module: 7,
  title: 'Encontrar e editar um produto',
  device: 'desktop',
  tip: 'Escreva o resumo curto dos produtos que mais saem. Uma frase com o uso e as medidas, como "para MDF, de 3 a 6 milímetros", ajuda o cliente a escolher sem precisar ligar.',
  async run(r) {
    await quietTours(r);
    await hideStrayEnglish(r);

    // The summary starts empty, as on the real site.
    const before = await api(r, 'GET', `/admin/api/commerce/products/${CHIP}`);
    if (before.product?.draft?.summary) throw new Error(`Parafuso Chipboard already has a summary: ${before.product.draft.summary}`);

    try {
      await film(r);
    } finally {
      // Make sure the summary is really back (off camera), even if the recording failed half way.
      const after = await api(r, 'GET', `/admin/api/commerce/products/${CHIP}`);
      if (after.product?.draft?.summary) {
        console.warn('! The summary was still set; clearing it');
        await storeOps(r, [{ op: 'product.set', productId: CHIP, path: 'summary', value: null }, { op: 'product.putLive', productId: CHIP }]);
      }
    }
  },
});

async function film(r: Rec) {
    const p = r.page;
    await r.open('/store/commerce/products');
    await noTour(p);

    const nav = p.locator('nav, aside').first();
    await r.say('Marcelo, Roberta: os produtos da loja ficam no menu da esquerda, em Comércio, Produtos.', {
      point: [
        [nav.getByText('Comércio', { exact: true }).first(), 'Comércio'],
        [nav.getByText('Produtos', { exact: true }).first(), 'Produtos.'],
      ],
    });
    const row = p.locator('tbody tr').first();
    const col = (name: string) => p.getByRole('columnheader', { name, exact: true });
    await r.say('Cada linha é um produto: a foto e o nome, quantas variantes, ou seja, quantas medidas ele tem, e o status, se está publicado.', {
      point: [
        [row.locator('img').first(), 'a foto e o nome'],
        [col('Variantes'), 'quantas variantes'],
        [col('Status'), 'o status'],
      ],
    });
    await r.say('Como a Boca trabalha com orçamento, a coluna Preço mostra Preço sob consulta.', {
      point: [
        [col('Preço'), 'a coluna Preço'],
        [row.getByText('Preço sob consulta'), 'Preço sob consulta.'],
      ],
    });

    // Search and filters
    const search = p.getByPlaceholder('Pesquisar nome, SKU ou código de barras');
    const filters = p.getByRole('button', { name: 'Filtros' });
    await r.say('Para achar um produto, você tem a busca e, ao lado, o botão de filtros.', {
      point: [
        [search, 'a busca'],
        [filters, 'o botão de filtros'],
      ],
    });
    await r.click(filters, 'Comece pelos filtros. Clique no ícone.');
    const menu = p.getByRole('menu').last();
    const item = (name: string) => p.getByRole('menuitem', { name }).or(p.getByText(name, { exact: true })).first();
    await r.say('Dá para separar por categoria, marca, tag, estoque, publicado ou rascunho, e os produtos sem preço.', {
      point: [
        [item('Categoria'), 'categoria'],
        [item('Marca'), 'marca'],
        [item('Status do estoque'), 'estoque'],
        [item('Publicado ou rascunho'), 'publicado ou rascunho'],
      ],
    });
    await r.click(item('Marca'), 'Escolha Marca.');
    await r.click(p.getByText('fischer', { exact: true }).last(), 'Agora, fischer.');
    const table = p.locator('table').first();
    await r.say('Pronto: a lista mostra só os produtos da fischer. O filtro fica marcado aqui em cima.', {
      point: [
        [table, 'a lista'],
        [p.getByText('Marca', { exact: true }).first(), 'O filtro'],
      ],
    });
    await r.click(p.getByRole('button', { name: 'Limpar' }), 'Para ver tudo de novo, clique em Limpar.');

    await r.type(search, '0420005', 'A busca acha pelo nome e também pelo SKU, que é o código de cada medida. Aqui eu digitei o código de uma arruela.');
    await r.say('Achou a arruela lanterneiro, que tem esse código numa das medidas.', {
      point: [[p.locator('tbody tr').first().getByText(/Arruela lanterneiro/).first(), 'a arruela lanterneiro']],
    });
    await r.type(search, 'chipboard', 'Pelo nome, basta digitar uma parte. Por exemplo, chipboard.');
    await r.say('Aparecem os três produtos com chipboard no nome.', {
      point: [
        [p.locator('tbody tr').nth(0), 'três produtos'],
        [p.locator('tbody tr').nth(2), 'chipboard no nome'],
      ],
    });

    // The sheet
    const chipRow = p.locator('tbody tr').filter({ has: p.getByText('Parafuso Chipboard', { exact: true }) });
    await r.click(chipRow.getByText('Parafuso Chipboard', { exact: true }), 'Clique no produto para abrir a ficha.');
    const s = sheet(p);
    await s.getByText('Nome e descrição').waitFor();
    await r.wait(400);
    await r.say('A ficha abre do lado direito. No alto estão o nome, o status Publicado, a categoria e o endereço do produto no site.', {
      point: [
        [s.getByText('Parafuso Chipboard', { exact: true }).first(), 'o nome'],
        [s.getByText('Publicado', { exact: true }).first(), 'o status Publicado'],
        [s.getByText(/^Parafusos › Parafuso Chipboard/).first(), 'a categoria'],
        [s.getByText(/\/produtos\/parafuso-chipboard/).first(), 'o endereço'],
      ],
    });
    const tab = (name: string) => s.getByRole('tab', { name: new RegExp(`^${name}`) });
    await r.say('As abas dividem a ficha: Detalhes, Variantes, Preços, Estoque, Opções e SEO.', {
      point: [
        [tab('Detalhes'), 'Detalhes'],
        [tab('Variantes'), 'Variantes'],
        [tab('Preços'), 'Preços'],
        [tab('Estoque'), 'Estoque'],
        [tab('SEO'), 'SEO'],
      ],
    });
    await r.say('Em Detalhes ficam as fotos, o nome e a descrição que o cliente lê na página do produto.', {
      point: [
        [s.getByText('Principal').first(), 'as fotos'],
        [s.getByLabel('Nome', { exact: true }), 'o nome'],
        [s.getByText('Nome e descrição'), 'a descrição'],
      ],
    });
    const ready = s.getByText('Pronto para vender');
    await r.say('O quadro Pronto para vender mostra o que ainda falta. Aqui faltam o preço das variantes, o que é normal numa loja de orçamento, e a descrição para buscas.', {
      point: [
        [ready, 'Pronto para vender'],
        [s.getByText(/variantes sem preço/).first(), 'o preço das variantes'],
        [s.getByText('Descrição para buscas').first(), 'a descrição para buscas'],
      ],
    });

    await r.click(tab('Variantes'), 'Clique em Variantes.');
    await markInputs(p);
    await r.say('Aqui ficam as medidas. Este parafuso tem duas opções, Comprimento e Espessura, e a grade de medidas mostra as 61 combinações.', {
      point: [
        [s.locator('input[data-m7v="Comprimento"]'), 'Comprimento'],
        [s.locator('input[data-m7v="Espessura"]'), 'Espessura'],
        [s.getByText('Grade de medidas').last(), 'a grade de medidas'],
      ],
    });
    await r.click(tab('SEO'), 'Agora clique em SEO.');
    await r.say('Esta prévia mostra, mais ou menos, como o produto aparece no Google.', {
      point: [[s.getByText('Prévia').first(), 'Esta prévia']],
    });

    // A small edit
    await r.click(tab('Detalhes'), 'Volte para Detalhes. Vamos fazer uma mudança pequena.');
    const summary = s.getByLabel('Resumo curto');
    await r.type(summary, 'Para MDF, MDP e aglomerado. Espessuras de 3 a 6 mm e comprimentos de 10 a 100 mm.', 'No Resumo curto, escreva uma frase que ajude o cliente a escolher. Ela aparece no cartão do produto e na busca.');
    const footer = s.getByText(/Não salvo/).first();
    await r.say('No rodapé aparece Não salvo. Até você salvar, nada muda no site. Se errou, o botão Descartar joga a mudança fora.', {
      point: [
        [footer, 'Não salvo'],
        [s.getByRole('button', { name: 'Descartar' }), 'Descartar'],
      ],
    });
    await r.say('Repare no quadro: agora são 6 de 7. O resumo também serve de descrição para as buscas.', {
      point: [
        [s.getByText('6 de 7').first(), '6 de 7'],
        [s.getByText('Descrição para buscas').first(), 'descrição para as buscas'],
      ],
    });
    const salvar = s.getByRole('button', { name: 'Salvar', exact: true });
    await r.click(salvar, 'Clique em Salvar.');
    await r.wait(4500); // let the "Salvo" toast go before the next shot
    await r.say('Pronto, já está no ar. Produto não espera o botão Publicar do site: vai ao ar na hora em que você salva.', {
      point: [
        [s.getByText(/Vai ao ar ao salvar/).first(), 'já está no ar'],
        [s.getByText('Publicado', { exact: true }).first(), 'vai ao ar na hora'],
      ],
    });
    await r.act(() => summary.fill(''), 'Neste vídeo, vou deixar o produto como estava. Apago o resumo…', { target: summary });
    await r.click(salvar, 'e salvo de novo.');
    await r.wait(4500);
    await r.say('O resumo voltou a ficar vazio. Agora você já sabe achar qualquer produto e mudar o que precisar.', {
      point: [[summary, 'O resumo']],
      hold: 0.5,
    });

    await p.waitForTimeout(1500);
}

/** Tags each input with its current value (data-m7v) so a point can find "the field that says Comprimento". */
async function markInputs(p: Rec['page']) {
  await p.locator('input').evaluateAll((els) => {
    for (const el of els) el.setAttribute('data-m7v', (el as HTMLInputElement).value);
  });
}
