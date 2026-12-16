// 8.1 Categorias e subcategorias. Comércio › Produtos › Categorias: the tree, nesting, "Oculta", "Nova categoria"
// (an example subcategory "Parafuso Autobrocante" inside Parafusos, created hidden), the row menu's move options,
// and deleting the example again. The tree ends as it started.
import { defineVideo } from '../../lib/rec';
import type { Page } from 'playwright';
import { morePrivacy, noTourCard, quietTours } from '../_m6-lib/helpers';

const EXAMPLE = 'Parafuso Autobrocante';

/** Off camera: delete the example category if an earlier take left it behind. */
async function removeExample(p: Page) {
  const row = p.getByRole('button', { name: EXAMPLE, exact: true });
  if (!(await row.isVisible().catch(() => false))) return;
  await row.click();
  const d = p.getByRole('dialog').last();
  await d.getByRole('button', { name: 'Mais' }).click();
  await p.getByText('Excluir categoria').click();
  await p.getByRole('dialog', { name: `Excluir ${EXAMPLE}?` }).getByRole('button', { name: 'Excluir' }).click();
  await p.waitForTimeout(1500);
}

export default defineVideo({
  id: '8.1',
  slug: 'categorias-e-subcategorias',
  module: 8,
  title: 'Categorias e subcategorias',
  device: 'desktop',
  tip: 'Dê às categorias o nome que o cliente fala no balcão, como Parafuso Autobrocante, e não o código do fornecedor. É isso que ele digita na busca.',
  async run(r) {
    const p = r.page;
    morePrivacy(r);
    await quietTours(r);

    await r.open('/store/commerce/products/categories');
    await noTourCard(r);
    await removeExample(p);
    await r.open('/store/commerce/products');
    await noTourCard(r);

    const tabs = p.getByRole('navigation', { name: 'Seções' });
    await r.click(tabs.getByRole('link', { name: /^Categorias/ }), 'Marcelo, Roberta: as categorias ficam em Comércio, Produtos, na aba Categorias.', {
      point: [[p.getByRole('list', { name: 'Comércio' }).getByRole('link', { name: 'Produtos' }), 'Produtos']],
    });
    const tree = p.getByRole('list', { name: 'Árvore de categorias' });
    const item = (name: string) => tree.getByRole('listitem').filter({ has: p.getByRole('button', { name: new RegExp(`^${name}( Oculta)?$`) }) });
    await r.say('Cada linha é uma categoria. O número ao lado diz quantos produtos ela tem.', {
      point: [
        [tree.getByRole('button', { name: 'Parafusos', exact: true }), 'Cada linha'],
        [item('Parafusos').getByText(/^\d+$/).first(), 'O número'],
      ],
    });
    await r.say('As recuadas são subcategorias. Parafuso Chipboard fica dentro de Parafusos. A setinha abre e fecha o grupo.', {
      point: [
        [tree.getByRole('button', { name: 'Parafuso Chipboard', exact: true }), 'Parafuso Chipboard'],
        [tree.getByRole('button', { name: 'Parafusos', exact: true }), 'dentro de Parafusos'],
        [tree.getByRole('button', { name: 'Recolher Parafusos' }), 'A setinha'],
      ],
    });
    await r.say('Oculta quer dizer que a categoria existe, mas não aparece no site. Chumbadores, por exemplo, está oculta.', {
      point: [
        [item('Chumbadores').getByText('Oculta'), 'Oculta quer dizer'],
        [tree.getByRole('button', { name: /^Chumbadores/ }), 'Chumbadores'],
      ],
    });

    await r.click(p.getByRole('button', { name: 'Nova categoria' }), 'Vamos criar uma de exemplo. Clique em Nova categoria.');
    await r.wait(500);
    const d = p.getByRole('dialog').last();
    await r.type(d.getByRole('textbox', { name: 'Nome' }), EXAMPLE, 'Em Nome, escreva como o cliente procura. Por exemplo, Parafuso Autobrocante.');
    await r.say('O Endereço acompanha o nome sozinho. É o link da página da categoria no site.', {
      point: [[d.getByRole('textbox', { name: 'Endereço' }), 'O Endereço']],
    });
    await r.click(d.getByRole('button', { name: /^Dentro de/ }), 'Em Dentro de, você escolhe onde ela fica. Clique aqui.');
    await r.wait(300);
    await r.click(p.getByRole('option', { name: /^Parafusos \d+/ }), 'Escolha Parafusos. Assim ela vira uma subcategoria.');
    await r.wait(300);
    await r.say('Repare no caminho logo abaixo: Loja, Parafusos, Parafuso Autobrocante. É assim que o cliente vê no site.', {
      point: [[d.getByText(/Menus e trilhas de navegação mostram como/), 'o caminho']],
    });
    await r.click(d.getByRole('button', { name: /^Visibilidade/ }), 'No alto fica a visibilidade. Clique em Visível.');
    await r.wait(300);
    await r.click(p.getByRole('option', { name: /^Oculto/ }), 'Escolha Oculto enquanto prepara a categoria. Ninguém vê no site até você mostrar.');
    await r.wait(300);
    await r.click(d.getByRole('button', { name: 'Adicionar', exact: true }).last(), 'Agora clique em Adicionar. Repare: entra no ar ao salvar, sem publicar o site.', {
      point: [[d.getByText(/entra no ar ao salvar/i).first(), 'entra no ar ao salvar']],
    });
    await r.wait(600);
    const mine = item(EXAMPLE);
    await r.say('Pronto: ela apareceu dentro de Parafusos, com a etiqueta Oculta.', {
      point: [
        [tree.getByRole('button', { name: new RegExp(`^${EXAMPLE}`) }), 'dentro de Parafusos'],
        [mine.getByText('Oculta'), 'Oculta'],
      ],
    });

    await r.click(p.getByRole('button', { name: `Mais opções para ${EXAMPLE}` }), 'Para mudar de lugar, use o menu dos três pontinhos.');
    await r.wait(300);
    const menu = p.getByRole('menu', { name: `Mais opções para ${EXAMPLE}` });
    await r.say('Mover para fora tira da categoria-mãe. Mover para dentro põe sob a de cima. E Escolha uma posição leva para qualquer lugar.', {
      point: [
        [menu.getByRole('menuitem', { name: /^Mover para fora/ }), 'Mover para fora'],
        [menu.getByRole('menuitem', { name: /^Mover para dentro/ }), 'Mover para dentro'],
        [menu.getByRole('menuitem', { name: 'Escolha uma posição' }), 'Escolha uma posição'],
      ],
    });
    await r.act(() => p.keyboard.press('Escape'), 'Feche o menu com Esc.');
    await r.say('No computador, também dá para arrastar pela alça: para a direita, entra na de cima; para a esquerda, sai.', {
      point: [[mine.locator('[aria-roledescription], [data-drag-handle], svg').first(), 'pela alça']],
    });

    await r.click(tree.getByRole('button', { name: new RegExp(`^${EXAMPLE}`) }), 'Para mostrar ou excluir, abra a categoria. Clique no nome.');
    await r.wait(500);
    const sheet = p.getByRole('dialog').last();
    await r.say('Quando ela estiver pronta, é aqui que você troca Oculto por Visível.', {
      point: [[sheet.getByRole('button', { name: /^Visibilidade/ }), 'Oculto por Visível']],
    });
    await r.click(sheet.getByRole('button', { name: 'Mais' }), 'Esta foi só de exemplo, então vamos excluir. Clique nos três pontinhos.');
    await r.wait(300);
    await r.click(p.getByText('Excluir categoria'), 'E em Excluir categoria.');
    const confirm = p.getByRole('dialog', { name: `Excluir ${EXAMPLE}?` });
    await r.say('O aviso explica: os produtos continuam nas outras categorias, e dá para desfazer.', {
      point: [[confirm.getByText(/Os produtos continuam/), 'os produtos continuam']],
    });
    await r.click(confirm.getByRole('button', { name: 'Excluir' }), 'Clique em Excluir.');
    await r.wait(300);
    await r.say('Pronto, a árvore voltou como estava. Se excluir sem querer, clique em Desfazer logo em seguida.', {
      point: [[p.getByRole('button', { name: 'Desfazer' }).last(), 'Desfazer']],
      hold: 0.5,
    });
  },
});
