// 7.7 Organizar: marcas, etiquetas e status. Marcas tab (fischer, Orbi Química, Walsywa; the brand page), a product's
// Organizar card (Marca, Tags), adding the tag "inox" to the 7.3 example, filtering by tag, the list's "Organizar"
// dialog (shown, not saved) and "Alterar status" on the two example products. No real product is changed.
import { defineVideo, type Rec } from '../../lib/rec';
import { hideStrayEnglish, noTour, productsNamed, quietTours, storeOps } from '../_m7-lib/helpers';

const EXEMPLO = 'Parafuso sextavado inox (exemplo)';
const ARRUELA = 'Arruela lisa zincada 1/4" (pacote c/ 100)';

export default defineVideo({
  id: '7.7',
  slug: 'organizar-marcas-etiquetas-status',
  module: 7,
  title: 'Organizar: marcas, etiquetas e status',
  device: 'desktop',
  tip: 'Combinem uma lista curta de tags e usem sempre as mesmas palavras: inox, zincado, galvanizado, bicromatizado. Com a lista fixa, o filtro acha tudo e ninguém cria "Inox" e "inox" separados.',
  async run(r) {
    await quietTours(r);
    await hideStrayEnglish(r, ['GST 10%', 'Kept for orders']);
    const [ex] = await productsNamed(r, EXEMPLO);
    const [arr] = await productsNamed(r, ARRUELA);
    if (!ex || !arr) throw new Error('Run 7.2 and 7.3 first: the example products are missing');
    // Start state: the example has no tags and is a draft; the washer is live.
    await storeOps(r, [
      { op: 'product.set', productId: ex.id, path: 'tags', value: [] },
      { op: 'product.status', productId: ex.id, status: 'draft' },
      { op: 'product.status', productId: arr.id, status: 'live' },
    ]);
    await film(r);
  },
});

async function film(r: Rec) {
  const p = r.page;
  await r.open('/store/commerce/products');
  await noTour(p);
  const marcas = p.getByRole('link', { name: /^Marcas/ });
  await r.say('Com muitos produtos, organizar faz diferença. Vamos ver três ferramentas: as marcas, as tags, que são etiquetas, e o status.', {
    point: [
      [marcas, 'as marcas'],
      [p.getByRole('columnheader', { name: 'Status', exact: true }), 'o status'],
    ],
  });

  // Brands
  await r.click(marcas, 'Comece por Marcas.');
  const main = p.locator('main');
  await r.say('A Boca tem três marcas cadastradas: Orbi Química, Walsywa e fischer. Cada uma mostra quantos produtos tem.', {
    point: [
      [main.getByText('Orbi Química', { exact: true }).first(), 'Orbi Química'],
      [main.getByText('Walsywa', { exact: true }).first(), 'Walsywa'],
      [main.getByText('fischer', { exact: true }).first(), 'fischer'],
    ],
  });
  await r.click(main.getByText('fischer', { exact: true }).first(), 'Clique na fischer.');
  const b = p.getByRole('dialog').last();
  await b.getByText('Produtos em destaque').waitFor();
  await r.say('Cada marca tem uma página na loja, com a capa, o texto sobre a marca e os produtos em destaque.', {
    point: [
      [b.getByText('Página da marca', { exact: true }).first(), 'uma página na loja'],
      [b.getByText('Editar capa'), 'a capa'],
      [b.getByText('Produtos em destaque'), 'os produtos em destaque'],
    ],
  });
  await r.click(b.getByRole('button', { name: 'Fechar' }).or(b.getByRole('button', { name: 'Cancelar' })).first(), 'Feche a marca.');

  // A product's brand and tags
  await r.click(p.getByRole('link', { name: /^Produtos/ }).first(), 'Volte para Produtos.');
  const exRow = p.locator('tbody tr').filter({ hasText: EXEMPLO }).first();
  await r.click(exRow.getByText(EXEMPLO, { exact: true }), 'Abra o parafuso de exemplo.');
  const s = p.getByRole('dialog').filter({ hasText: 'Nome e descrição' });
  await s.getByText('Nome e descrição').waitFor();
  const org = s.getByText('Organizar', { exact: true }).first();
  await r.scroll(org, 'Desça até o quadro Organizar, à direita.', { align: 0.12 });
  await r.say('Aqui ficam a categoria, a marca e as tags do produto. A marca liga o produto à página da marca.', {
    point: [
      [s.getByText('Categoria principal', { exact: true }).last(), 'a categoria'],
      [s.getByText('Busque ou adicione uma marca').first(), 'a marca'],
      [s.getByText('Adicionar tags').first(), 'as tags'],
    ],
  });
  await r.click(s.getByText('Adicionar tags').first(), 'Clique em Adicionar tags.');
  const search = p.getByPlaceholder('Busque ou adicione uma tag');
  await r.say('Aparecem as tags que a loja já usa, com quantos produtos têm cada uma. Tags servem para filtros, coleções e descontos.', {
    point: [
      [p.getByRole('option', { name: /fixação/ }).first(), 'as tags que a loja já usa'],
      [p.getByRole('option', { name: /fixação/ }).first().getByText('27'), 'quantos produtos'],
    ],
  });
  await r.type(search, 'inox', 'Para uma tag nova, digite. Aqui, inox.');
  await r.click(p.getByRole('option', { name: /Adicionar tag/ }), 'Clique em Adicionar tag inox.');
  await r.click(p.getByRole('button', { name: 'Concluído' }), 'E em Concluído.');
  await r.say('A tag inox entrou no produto. Falta salvar.', {
    point: [[s.getByText('inox', { exact: true }).first(), 'A tag inox']],
  });
  await r.click(s.getByRole('button', { name: 'Salvar', exact: true }), 'Clique em Salvar.');
  await r.wait(4500);
  await r.click(s.getByRole('button', { name: 'Fechar' }).first(), 'Feche a ficha.');

  // Filter by tag
  await r.click(p.getByRole('button', { name: 'Filtros' }), 'Para achar tudo o que é inox, abra os filtros.');
  await r.click(p.getByRole('menuitem', { name: 'Tag' }).or(p.getByText('Tag', { exact: true })).first(), 'Escolha Tag…');
  await r.click(p.getByText('inox', { exact: true }).last(), 'e depois inox.');
  await r.say('Pronto: só os produtos com a tag inox. Quanto mais produtos com tag, mais útil fica.', {
    point: [[p.locator('tbody tr').first(), 'só os produtos com a tag inox']],
  });
  await r.click(p.getByRole('button', { name: 'Limpar' }), 'Clique em Limpar para ver tudo.');

  // Many at once: Organizar and Alterar status
  const arrRow = p.locator('tbody tr').filter({ hasText: ARRUELA }).first();
  await r.click(arrRow.getByRole('checkbox'), 'Para vários produtos de uma vez, marque os produtos na lista.');
  await r.click(exRow.getByRole('checkbox'), 'Aqui, os dois de exemplo.');
  await r.click(p.getByRole('button', { name: 'Organizar', exact: true }), 'Na barra de baixo, Organizar…');
  const o = p.getByRole('dialog').last();
  await r.say('serve para pôr numa coleção, adicionar ou tirar tags, ou trocar a marca de todos os marcados de uma vez.', {
    point: [
      [o.getByText('Coleção', { exact: true }), 'numa coleção'],
      [o.getByText('Tags', { exact: true }), 'tags'],
      [o.getByText('Marca', { exact: true }), 'a marca'],
    ],
  });
  await r.click(o.getByRole('button', { name: 'Cancelar' }), 'Hoje não vamos mudar nada aqui. Cancelar.');

  const status = p.getByRole('button', { name: 'Alterar status' });
  await r.click(status, 'Agora, Alterar status.');
  const menu = p.getByRole('menu').last();
  await r.say('Publicado está no site. Rascunho fica fora do site, só a equipe vê. Arquivado sai da loja, mas continua nos pedidos antigos.', {
    point: [
      [menu.getByText('Publicado', { exact: true }), 'Publicado'],
      [menu.getByText('Rascunho', { exact: true }), 'Rascunho'],
      [menu.getByText('Arquivado', { exact: true }), 'Arquivado'],
    ],
  });
  await r.click(menu.getByRole('menuitem', { name: /Rascunho/ }).or(menu.getByText('Rascunho', { exact: true })).first(), 'Escolha Rascunho.');
  await r.wait(1500);
  await r.say('Pronto: a arruela saiu do site, sem apagar nada. Para voltar, é só escolher Publicado.', {
    point: [[arrRow.getByText('Rascunho').first(), 'saiu do site']],
    hold: 0.5,
  });
}
