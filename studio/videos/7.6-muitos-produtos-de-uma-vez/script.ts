// 7.6 Muitos produtos de uma vez. Importar e exportar (Nosso format, one row per real size, Associar colunas,
// "Conferir com uma simulação", Importar), then the Editor em massa (Custo for several sizes, Salvar).
// The CSV (wb-tut/m7/upload/produtos-novos.csv) makes 3 draft products; they are deleted before and after the take.
import { defineVideo, type Rec } from '../../lib/rec';
import { api, hideStrayEnglish, noTour, quietTours, sheet, storeOps } from '../_m7-lib/helpers';

const CSV = '/Users/coreybaines/wb-tut/m7/upload/produtos-novos.csv';
const NAMES = ['Porca sextavada inox A2', 'Arruela de pressão zincada', 'Parafuso Allen sem cabeça inox'];
const HANDLES = ['porca-sextavada-inox-a2', 'arruela-de-pressao-zincada', 'parafuso-allen-sem-cabeca-inox'];

export default defineVideo({
  id: '7.6',
  slug: 'muitos-produtos-de-uma-vez',
  module: 7,
  title: 'Muitos produtos de uma vez',
  device: 'desktop',
  tip: 'Antes de importar uma planilha grande, exporte os produtos e guarde o arquivo. Se algo sair errado, vocês têm uma cópia de como tudo estava.',
  async run(r) {
    await quietTours(r);
    await hideStrayEnglish(r, ['GST 10%']);
    await removeImported(r);
    try {
      await film(r);
    } finally {
      await removeImported(r);
    }
  },
});

/** Deletes only the three products this CSV creates (matched by their address). */
async function removeImported(r: Rec) {
  for (const name of NAMES) {
    const j = await api(r, 'GET', `/admin/api/commerce/products?q=${encodeURIComponent(name)}&limit=20`);
    for (const it of (j.items ?? []) as { id: string; title: string; handle: string }[]) {
      if (HANDLES.includes(it.handle)) await storeOps(r, [{ op: 'product.delete', productId: it.id }]);
    }
  }
}

async function film(r: Rec) {
  const p = r.page;
  await r.open('/store/commerce/products');
  await noTour(p);
  const tabIE = p.getByText('Importar e exportar', { exact: true }).first();
  await r.say('Cadastrar um produto de cada vez cansa quando são muitos. Para isso existe Importar e exportar: uma planilha com vários produtos de uma vez.', {
    point: [[tabIE, 'Importar e exportar']],
  });
  await r.click(tabIE, 'Clique em Importar e exportar.');

  const main = p.locator('main');
  const exp = main.getByText('Exportar', { exact: true }).first();
  await r.say('À direita fica Exportar. Baixe os produtos no formato Nosso e use o arquivo como modelo para a planilha.', {
    point: [
      [exp, 'Exportar'],
      [main.getByRole('radio', { name: 'Nosso' }).or(main.getByText('Nosso', { exact: true })).last(), 'formato Nosso'],
      [main.getByText('Baixar', { exact: true }).first(), 'Baixe os produtos'],
    ],
  });
  await r.say('Na planilha, a regra é uma linha para cada medida que existe. Medida que a Boca não tem, simplesmente não entra.', {
    point: [[main.getByText('Importar produtos', { exact: true }), 'uma linha para cada medida']],
  });
  await r.click(main.getByRole('radio', { name: 'Nosso' }).or(main.getByText('Nosso', { exact: true })).first(), 'À esquerda, em O arquivo vem de, escolha Nosso.');
  const choose = main.getByText('Escolha um arquivo CSV');
  await r.act(
    async () => {
      const [fc] = await Promise.all([p.waitForEvent('filechooser'), choose.click()]);
      await fc.setFiles(CSV);
      await main.getByText('Lendo o arquivo…').waitFor({ state: 'detached', timeout: 30_000 }).catch(() => undefined);
      await main.getByText('Coluna no arquivo').waitFor();
    },
    'Clique em Escolha um arquivo CSV e escolha a planilha. Esta tem três produtos novos.',
    { target: choose },
  );
  await r.say('O painel leu o arquivo e associou cada coluna sozinho. Os nomes das colunas ficam em inglês: é o padrão da planilha.', {
    point: [
      [main.getByText('Coluna no arquivo'), 'cada coluna'],
      [main.getByText('Vai para', { exact: true }), 'associou'],
    ],
  });
  await r.click(main.getByRole('button', { name: 'Conferir com uma simulação' }), 'Desça e clique em Conferir com uma simulação. Até aqui, nada mudou.');
  const created = main.getByRole('button', { name: /Novos produtos/ }).or(main.getByText(/Novos produtos/)).first();
  await created.waitFor();
  await r.say('A simulação mostra o que vai acontecer: três produtos novos, nenhuma atualização e nenhum erro.', {
    point: [
      [created, 'três produtos novos'],
      [main.getByRole('button', { name: /Atualizações/ }).or(main.getByText(/Atualizações/)).first(), 'nenhuma atualização'],
      [main.getByRole('button', { name: /Erros/ }).or(main.getByText(/^Erros/)).first(), 'nenhum erro'],
    ],
  });
  await r.say('Cada produto mostra a linha do arquivo onde começa. Se uma linha tivesse problema, ela apareceria aqui, com o motivo.', {
    point: [
      [main.getByText('Linha 2', { exact: true }), 'a linha do arquivo'],
      [main.getByText('Linha 9', { exact: true }), 'com o motivo'],
    ],
  });
  await r.click(main.getByRole('button', { name: /^Importar \d/ }), 'Tudo certo? Clique em Importar.');
  await r.wait(2500);
  await r.say('Pronto: importado. Cada importação fica no histórico dos produtos, então dá para desfazer.', {
    point: [
      [main.getByText('Importado', { exact: true }), 'importado'],
      [main.getByText(/histórico dos/).first(), 'histórico'],
    ],
  });

  // The result
  await r.click(main.getByText('Ver os produtos', { exact: true }), 'Clique em Ver os produtos.');
  await p.locator('tbody tr').filter({ hasText: NAMES[0] }).first().waitFor();
  const row = (name: string) => p.locator('tbody tr').filter({ hasText: name }).first();
  await r.say('Os três estão na lista, como Rascunho, porque a planilha pedia rascunho. Ninguém vê na loja até vocês publicarem.', {
    point: [
      [row(NAMES[0]), 'Os três'],
      [row(NAMES[0]).getByText('Rascunho'), 'Rascunho'],
    ],
  });
  await r.click(row(NAMES[2]).getByText(NAMES[2], { exact: true }), 'Abra o parafuso Allen.');
  const s = sheet(p);
  await s.getByText('Nome e descrição').waitFor();
  await r.click(s.getByRole('tab', { name: /^Variantes/ }), 'Clique em Variantes.');
  await r.say('Ele tinha três linhas na planilha: M5 por 10, M5 por 16 e M6 por 10. O M6 por 16 não estava, então ficou em Combinações ausentes.', {
    point: [
      [s.getByText(/3 variantes|Variantes/).first(), 'três linhas'],
      [s.getByRole('button', { name: /M6 × 16|16 × M6/ }).last(), 'Combinações ausentes'],
    ],
  });
  await r.click(s.getByRole('button', { name: 'Fechar' }).first(), 'Feche a ficha.');

  // Bulk editor
  for (const name of NAMES) await row(name).getByRole('checkbox').check();
  await r.say('Para mexer em muitas medidas de uma vez, marque os produtos na lista.', {
    point: NAMES.map((n) => [row(n).getByRole('checkbox'), 'marque os produtos'] as [ReturnType<typeof row>, string]),
  });
  await r.click(p.getByRole('button', { name: 'Abrir no editor em massa' }), 'Na barra de baixo, clique em Abrir no editor em massa.');
  const grid = p.getByRole('grid');
  await grid.waitFor();
  await r.say('É uma tabela com todas as medidas: o SKU, o preço, o custo e o estoque de cada loja. Funciona como uma planilha.', {
    point: [
      [grid.getByText('SKU', { exact: true }).first(), 'o SKU'],
      [grid.getByText('Preço', { exact: true }).first(), 'o preço'],
      [grid.getByText('Custo', { exact: true }).first(), 'o custo'],
    ],
  });
  const costCell = (sku: string) => grid.getByRole('row').filter({ hasText: sku }).getByRole('gridcell').nth(6);
  for (const [sku, value, text] of [
    ['PSX-A2-M4', '0,18', 'Clique numa casa e digite. Por exemplo, o custo da porca M4. O custo só a equipe vê.'],
    ['PSX-A2-M5', '0,22', 'E aperte Enter para passar para a próxima.'],
  ] as const) {
    const cell = costCell(sku);
    await r.act(
      async () => {
        await cell.click();
        await p.keyboard.type(value, { delay: 40 });
        await p.keyboard.press('Enter');
      },
      text,
      { target: cell },
    );
  }
  const save = p.getByRole('button', { name: /^Salvar \d/ });
  await r.say('As casas alteradas ficam amarelas até você salvar.', {
    point: [
      [costCell('PSX-A2-M4'), 'amarelas'],
      [save, 'até você salvar'],
    ],
  });
  await r.click(save, 'Clique em Salvar.');
  await r.wait(2000);
  await r.say('Pronto. Planilha para cadastrar muitos de uma vez, editor em massa para ajustar muitas medidas. E sempre confira a simulação antes de importar.', {
    point: [[grid, 'editor em massa']],
    hold: 0.5,
  });
}
