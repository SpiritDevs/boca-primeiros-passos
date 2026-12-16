// 7.8 Mostrar produtos numa página. A scratch page "Semana das buchas" (made off camera, never published), the
// Produtos grid from the section library, Editar produtos (title, a category), Nova coleção › Coleção manual with
// Escolher produtos (and where Salvar como coleção is), then a Carrossel de produtos with Novidades. The page and the
// collection are deleted off camera at the end (and before, if a failed take left them).
import type { Locator, Page } from 'playwright';
import { defineVideo, type Rec } from '../../lib/rec';
import { api, quietTours, storeOps } from '../_m7-lib/helpers';
import { clean, rest } from '../_editar/lib';

const PAGE = 'Semana das buchas';
const COLLECTION = 'Semana das buchas';

export default defineVideo({
  id: '7.8',
  slug: 'mostrar-produtos-numa-pagina',
  module: 7,
  title: 'Mostrar produtos numa página',
  device: 'desktop',
  tip: 'Faça uma coleção para cada campanha, como a semana das buchas. Na campanha seguinte, troque os produtos da coleção e toda página que usa ela muda junto.',
  async run(r) {
    await quietTours(r);
    await removeCollections(r);
    await r.open('/store/edit');
    await settle(r.page);
    await removePage(r.page);
    try {
      await film(r);
    } finally {
      await removeCollections(r);
      await r.page.goto(new URL('/store/edit', r.cfg.adminBase).href);
      await settle(r.page);
      await removePage(r.page);
    }
  },
});

async function settle(p: Page) {
  await p.waitForTimeout(2500);
  await clean(p);
}

/** Deletes the scratch page through its row menu (a page never published goes without a question). */
async function removePage(p: Page) {
  const opts = p.getByRole('button', { name: `Opções de ${PAGE}` });
  for (let i = 0; i < 3 && (await opts.count()); i++) {
    await opts.first().click();
    await p.getByRole('menuitem', { name: /Excluir página/ }).click();
    const confirm = p.getByRole('alertdialog').getByRole('button', { name: /^Excluir/ });
    if (await confirm.isVisible({ timeout: 1500 }).catch(() => false)) await confirm.click();
    await p.waitForTimeout(2000);
  }
}

/** Deletes every collection called COLLECTION (off camera). */
async function removeCollections(r: Rec) {
  const cat = await api<any>(r, 'GET', '/admin/api/commerce/catalogue');
  const mine = (cat.categories ?? []).filter((c: any) => c.kind === 'collection' && c.name === COLLECTION);
  if (mine.length) await storeOps(r, mine.map((c: any) => ({ op: 'category.delete', categoryId: c.id })));
}

/** Moves the real mouse to the top edge of a section so the editor shows "Adicionar seção" there. */
async function edgeOf(p: Page, section: Locator) {
  // Bring the section's bottom edge to the middle of the canvas first.
  await section.evaluate((el) => {
    const top = el.getBoundingClientRect().bottom + el.ownerDocument.defaultView!.scrollY;
    el.ownerDocument.defaultView!.scrollTo({ top: top - 380, behavior: 'instant' as ScrollBehavior });
  });
  await p.waitForTimeout(800);
  const bb = await section.boundingBox();
  if (!bb) throw new Error('no section box');
  await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height - 8);
  await p.waitForTimeout(250);
  await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height - 2);
  await p.getByRole('button', { name: 'Adicionar seção', exact: true }).waitFor();
  await p.waitForTimeout(500);
}

async function film(r: Rec) {
  const p = r.page;
  // The scratch page, off camera.
  await p.getByRole('button', { name: 'Adicionar página em sem link' }).click();
  await p.keyboard.type(PAGE);
  await p.keyboard.press('Enter');
  await p.waitForURL(/doc=/);
  await settle(p);
  await rest(p);

  const frame = p.frameLocator('iframe[title="Tela da página"]');
  const row = p.getByRole('button', { name: PAGE, exact: true });
  await r.say('Marcelo, Roberta: neste vídeo vamos mostrar produtos numa página. Eu criei uma página nova, Semana das buchas, para uma campanha.', {
    point: [[row, 'Semana das buchas']],
  });
  const addFirst = p.getByText('Adicionar uma seção', { exact: true });
  await r.click(addFirst, 'Ela ainda está vazia. Clique em Adicionar uma seção.');
  const lib = p.getByRole('dialog', { name: 'Adicionar seção' });
  await lib.waitFor();
  await r.wait(800);
  await r.type(lib.getByRole('searchbox').or(lib.getByPlaceholder(/Pesquise seções/)).first(), 'produtos', 'Na busca da biblioteca, digite produtos.');
  await r.wait(800);
  const gridCard = lib.getByText(/^Produtos de uma categoria/).first();
  const shop = lib.getByRole('button', { name: /^Comércio \d+/ }).first();
  await gridCard.scrollIntoViewIfNeeded();
  await r.wait(500);
  await rest(p);
  await r.say('Aparecem as seções da loja, do Comércio. Produtos de uma categoria é uma grade, com várias linhas de produtos.', {
    point: [
      [shop, 'do Comércio'],
      [gridCard, 'Produtos de uma categoria'],
    ],
  });
  const grid = frame.locator('[data-ve-type="commerce:grid"]').first();
  await r.act(
    async () => {
      await gridCard.click();
      await grid.waitFor({ timeout: 15_000 });
      await p.waitForTimeout(1500);
      await clean(p);
      await rest(p);
    },
    'Clique em Produtos de uma categoria para colocar a grade na página.',
    { target: gridCard },
  );
  const heading = grid.locator('h1, h2').first();
  await r.say('A seção chega com um título de exemplo e ainda sem produtos. Vamos dizer a ela o que mostrar.', {
    point: [
      [heading, 'título de exemplo'],
      [grid.getByText('Nenhum produto').first(), 'sem produtos'],
    ],
  });
  await r.click(heading, 'Clique na seção.');
  const edit = p.getByRole('button', { name: 'Editar produtos' });
  await edit.waitFor();
  await r.click(edit, 'No alto dela aparece Editar produtos. Clique.');
  const sheet = p.getByRole('dialog').filter({ hasText: 'Escolha quais produtos aparecem nesta seção.' }).last();
  await sheet.waitFor();
  await r.wait(800);
  const field = (label: string) => sheet.getByText(label, { exact: true }).first();
  await r.say('Aqui você escolhe o título, de onde vêm os produtos e quantos aparecem.', {
    point: [
      [field('Título'), 'o título'],
      [field('Produtos'), 'de onde vêm os produtos'],
      [field('Quantidade'), 'quantos aparecem'],
    ],
  });
  await r.type(sheet.getByRole('textbox').first(), 'Buchas e chumbadores', 'Troque o título. Por exemplo, Buchas e chumbadores.');
  await r.say('Em Produtos, deixe Uma categoria ou coleção. Assim a seção mostra o que estiver numa categoria da loja.', {
    point: [[sheet.getByText('Uma categoria ou coleção', { exact: true }).first(), 'Uma categoria ou coleção']],
  });
  const chooser = sheet.getByText('Escolha uma categoria', { exact: true });
  await r.click(chooser, 'Clique em Categoria ou coleção.');
  const find = p.getByPlaceholder('Buscar categorias');
  await find.waitFor();
  await r.type(find, 'Buchas', 'Busque por Buchas.');
  await r.wait(600);
  await r.click(p.getByText('Buchas', { exact: true }).last(), 'E escolha a categoria Buchas.');
  await r.wait(2500);
  const cards = grid.locator('a[href*="/produtos/"]');
  await r.say('Pronto: a grade já mostra as buchas. Produto novo que entrar nessa categoria aparece aqui sozinho.', {
    point: [
      [cards.first(), 'a grade já mostra as buchas'],
      [heading, 'aparece aqui sozinho'],
    ],
  });

  // A collection picked by hand
  const newCol = sheet.getByRole('button', { name: 'Nova coleção' });
  await r.say('E se você quiser escolher os produtos um por um? Para isso existe Nova coleção.', {
    point: [[newCol, 'Nova coleção']],
  });
  await r.click(newCol, 'Clique em Nova coleção.');
  const smart = p.getByText('Coleção inteligente', { exact: true });
  const manual = p.getByText('Coleção manual', { exact: true });
  await smart.waitFor();
  await r.say('A coleção inteligente se monta sozinha, por regras. Na coleção manual, é você quem escolhe os produtos.', {
    point: [
      [smart, 'coleção inteligente'],
      [manual, 'coleção manual'],
    ],
  });
  await r.click(manual, 'Clique em Coleção manual.');
  const name = p.getByPlaceholder('Nome da coleção');
  await name.waitFor();
  await r.wait(600);
  await r.type(name, COLLECTION, 'Dê um nome para a coleção: Semana das buchas.');
  const addProducts = p.getByRole('button', { name: 'Adicionar produtos' });
  await r.click(addProducts, 'Agora clique em Adicionar produtos.');
  const picker = p.getByRole('dialog').filter({ hasText: 'Escolher produtos' }).last();
  await picker.waitFor();
  await r.wait(1200);
  const search = picker.getByLabel('Buscar por produto, marca ou SKU');
  await r.say('Abre a janela Escolher produtos, com a lista da loja e uma busca.', {
    point: [
      [picker.getByText('Escolher produtos', { exact: true }).first(), 'Escolher produtos'],
      [search, 'uma busca'],
    ],
  });
  await r.type(search, 'bucha', 'Busque por bucha.');
  await r.wait(1500);
  const pick = (title: string) => picker.getByText(title, { exact: true }).first();
  await r.click(pick('Bucha de nylon fischer SX'), 'Marque a bucha de nylon…');
  await r.click(pick('Bucha basculante fischer DuoTec'), 'e a bucha basculante.');
  await r.wait(600);
  await r.say('Embaixo ficam os escolhidos, na ordem em que vão aparecer. Para mudar a ordem, é só arrastar.', {
    point: [
      [picker.getByText(/^2 selecionados/).first(), 'os escolhidos'],
      [picker.getByText('Arraste para reordenar').first(), 'é só arrastar'],
    ],
  });
  const saveAs = picker.getByRole('button', { name: 'Salvar como coleção' });
  await r.say('O link Salvar como coleção guarda uma escolha como coleção nova, quando você escolhe produtos em outros lugares, como no menu. Aqui a coleção já está sendo criada.', {
    point: [[saveAs, 'Salvar como coleção']],
  });
  await r.click(picker.getByRole('button', { name: /^Adicionar 2 produtos/ }), 'Clique em Adicionar 2 produtos.');
  await r.wait(1000);
  const vis = p.getByRole('button', { name: /^Visibilidade/ });
  await r.say('As duas buchas entraram. Repare em Oculto: uma coleção oculta não aparece no site, nem para escolher na seção.', {
    point: [
      [p.getByText('Bucha de nylon fischer SX').first(), 'As duas buchas'],
      [vis, 'Oculto'],
    ],
  });
  await r.click(vis, 'Clique em Oculto…');
  await r.click(p.getByRole('option', { name: /^Visível/ }).or(p.getByText('Visível', { exact: true })).first(), 'e escolha Visível.');
  await r.click(p.getByRole('button', { name: 'Salvar coleção' }), 'Clique em Salvar coleção.');
  await r.wait(5000); // let the toast go

  await r.say('A coleção foi salva e já ficou escolhida na seção. A grade mostra as duas buchas, na ordem que você escolheu.', {
    point: [
      [sheet.getByText(COLLECTION, { exact: true }).first(), 'já ficou escolhida'],
      [cards.first(), 'as duas buchas'],
    ],
  });
  await r.say('Se depois você mudar a coleção, a página muda junto.', {
    point: [[sheet.getByRole('button', { name: /Editar coleção/ }).or(sheet.locator('button:has(svg.lucide-pencil)')).first(), 'mudar a coleção']],
  });
  await r.click(sheet.getByRole('button', { name: 'Concluído' }), 'Clique em Concluído.');
  await r.wait(800);
  await rest(p);

  // A rail under the grid
  await r.act(() => edgeOf(p, grid), 'Agora um carrossel embaixo. Passe o mouse na linha de baixo da grade. Aparece Adicionar seção.', { target: grid, press: false });
  const addBtn = p.getByRole('button', { name: 'Adicionar seção', exact: true });
  await r.act(
    async () => {
      await addBtn.click();
      await lib.waitFor();
      await p.waitForTimeout(1000);
    },
    'Clique nele.',
    { target: addBtn },
  );
  await r.type(lib.getByRole('searchbox').or(lib.getByPlaceholder(/Pesquise seções/)).first(), 'carrossel', 'Busque por carrossel.');
  await r.wait(800);
  const rail = frame.locator('[data-ve-type="commerce:rail"]').first();
  const best = lib.getByText(/^Mais vendidos —/).first();
  await r.say('O Carrossel de produtos é uma fileira só, que o cliente rola para o lado. Ocupa pouco espaço.', {
    point: [[best, 'Carrossel de produtos']],
  });
  await r.act(
    async () => {
      await best.click();
      await rail.waitFor({ timeout: 15_000 });
      await p.waitForTimeout(1500);
      await clean(p);
      await rest(p);
    },
    'Escolha Mais vendidos.',
    { target: best },
  );
  const railHeading = rail.locator('h1, h2').first();
  await r.click(railHeading, 'Clique no carrossel novo.');
  await edit.waitFor();
  await r.click(edit, 'E em Editar produtos.');
  await sheet.waitFor();
  await r.wait(800);
  const source = sheet.getByText('Mais vendidos', { exact: true }).first();
  const railCards = rail.locator('a[href*="/produtos/"]');
  await r.say('Este carrossel vem com Mais vendidos: os produtos que mais saem entram sozinhos, e a lista se atualiza.', {
    point: [
      [source, 'Mais vendidos'],
      [railCards.first(), 'entram sozinhos'],
    ],
  });
  await r.click(source, 'Em Produtos, você pode trocar.');
  await r.say('Dá para mostrar Novidades, o que está Em promoção, ou uma categoria ou coleção, como na grade.', {
    point: [
      [p.getByRole('option', { name: 'Novidades' }), 'Novidades'],
      [p.getByRole('option', { name: 'Em promoção' }), 'Em promoção'],
      [p.getByRole('option', { name: 'Uma categoria ou coleção' }), 'uma categoria ou coleção'],
    ],
  });
  await r.click(p.getByRole('option', { name: 'Mais vendidos' }), 'Aqui eu fico com Mais vendidos.');
  await r.type(sheet.getByRole('textbox').first(), 'Os mais pedidos', 'Só troque o título: Os mais pedidos.');
  await r.wait(1500);
  await r.click(sheet.getByRole('button', { name: 'Concluído' }), 'Clique em Concluído.');
  await r.wait(800);
  await rest(p);
  await r.say('Quando a página estiver pronta, é só clicar em Publicar página. Esta aqui é só um exemplo, então eu não vou publicar.', {
    point: [[p.getByRole('button', { name: 'Publicar página' }), 'Publicar página']],
    hold: 0.5,
  });
  await p.waitForTimeout(1000);
}
