// 7.5 Estoque e disponibilidade (what Boca has today): stock isn't counted, so the shop shows "Consultar
// disponibilidade"; "Não fabricado" for sizes that aren't made; hiding a size for a while with "Ocultar ou mostrar"
// (filmed on the real Parafuso Chipboard and shown again before the end).
import { defineVideo, type Rec } from '../../lib/rec';
import { api, hideStrayEnglish, noTour, quietTours, sheet, storeOps } from '../_m7-lib/helpers';

const CHIP = 'prod_88c2c9779eef';
const SIZE = '10 mm × 3 mm';

export default defineVideo({
  id: '7.5',
  slug: 'estoque-e-disponibilidade',
  module: 7,
  title: 'Estoque e disponibilidade',
  device: 'desktop',
  tip: 'Acabou uma medida e o fornecedor demora? Oculte a medida em vez de apagar. Quando o pacote chegar, é só mostrar de novo, e o produto continua igualzinho.',
  async run(r) {
    await quietTours(r);
    await hideStrayEnglish(r, ['GST 10%']);
    await unhideAll(r);
    try {
      await film(r);
    } finally {
      await unhideAll(r); // the real product must end as it started
    }
  },
});

async function unhideAll(r: Rec) {
  const one = await api(r, 'GET', `/admin/api/commerce/products/${CHIP}`);
  const hidden = (one.variants as { id: string; hidden?: boolean; title: string }[]).filter((v) => v.hidden);
  if (!hidden.length) return;
  console.warn(`! showing again: ${hidden.map((v) => v.title).join(', ')}`);
  await storeOps(r, hidden.map((v) => ({ op: 'variant.set', variantId: v.id, path: 'hidden', value: false })));
}

async function film(r: Rec) {
  const p = r.page;

  // The shop today
  await r.openSite('/produtos/parafuso-chipboard');
  const title = p.getByText('Escolha as medidas e as quantidades').first();
  await r.scroll(title, 'Marcelo, Roberta: vamos ver o que a loja mostra sobre o estoque. Esta é a grade do parafuso chipboard.', { align: 0.24 });
  const grid = p.locator('table').filter({ hasText: 'Comprimento' }).first();
  await r.say('Cada medida que existe tem uma bolinha: Consultar disponibilidade. As casas riscadas são Não fabricado.', {
    point: [
      [p.getByText('Consultar disponibilidade', { exact: true }).first(), 'Consultar disponibilidade'],
      [grid.locator('tbody td').nth(10), 'As casas riscadas'],
      [p.getByText('Não fabricado', { exact: true }).first(), 'Não fabricado'],
    ],
  });
  await r.say('Hoje o site da Boca não conta o estoque. Então ele não promete o que está na prateleira: o cliente pede no orçamento, e vocês confirmam se tem.', {
    point: [[grid.locator('tbody td').first(), 'o cliente pede no orçamento']],
  });

  // The admin: stock isn't counted
  await r.open(`/store/commerce/products?product=${CHIP}`);
  await noTour(p);
  const s = sheet(p);
  await s.getByText('Nome e descrição').waitFor();
  const tab = (name: string) => s.getByRole('tab', { name: new RegExp(`^${name}`) });
  await r.click(tab('Estoque'), 'No painel, abra o produto e clique na aba Estoque.');
  await r.say('Ela confirma: o estoque não é contado para este produto. É assim em todos os produtos da Boca, por enquanto.', {
    point: [[s.getByText(/O estoque não é contado/).first(), 'o estoque não é contado']],
  });
  await r.say('Quando vocês quiserem mostrar Em estoque e Poucas unidades na loja, a equipe da Webbuildr liga a contagem. Aí vocês lançam as quantidades de cada loja.', {
    point: [
      [s.getByText('Loja Itaipu', { exact: true }).first(), 'cada loja'],
      [s.getByText('Loja Piratininga', { exact: true }).first(), 'cada loja'],
    ],
  });

  // Não fabricado = combinations that don't exist
  await r.click(tab('Variantes'), 'Agora a aba Variantes.');
  const gridHead = s.getByText('Grade de medidas', { exact: true }).last();
  await r.scroll(gridHead, 'Desça até a grade de medidas.', { align: 0.15 });
  await r.say('Aqui, as casas vazias são as medidas que não existem. Na loja, elas aparecem como Não fabricado. A lista fica em Combinações ausentes.', {
    point: [
      [s.locator('[title^="Não existe"]').first(), 'as casas vazias'],
      [s.getByText('Combinações ausentes'), 'Combinações ausentes'],
    ],
  });

  // Hide a size for a while
  const pick = s.getByRole('checkbox', { name: `Selecionar ${SIZE}` });
  await r.scroll(pick, 'E quando uma medida acaba por um tempo? Não apague: oculte. Desça até a lista de variantes.', { align: 0.45 });
  await r.click(pick, 'Marque a medida. Aqui, 10 por 3.');
  await r.click(s.getByRole('button', { name: 'Ocultar ou mostrar', exact: true }), 'Clique em Ocultar ou mostrar.');
  const row = s.locator('tbody tr').filter({ hasText: SIZE }).first();
  await r.scroll(row, 'Volte até a medida.', { align: 0.4 });
  await r.say('A medida ganhou a etiqueta oculta. Continua no produto, com o código e tudo, só não aparece para o cliente.', {
    point: [[row.getByText(/oculta/).first(), 'oculta']],
  });
  await r.click(s.getByRole('button', { name: 'Salvar', exact: true }), 'Clique em Salvar.');
  await r.wait(2500);

  await r.openSite('/produtos/parafuso-chipboard');
  await r.scroll(p.getByText('Escolha as medidas e as quantidades').first(), 'Na loja, a grade já mudou.', { align: 0.24 });
  const cell = p.locator('table').filter({ hasText: 'Comprimento' }).first().locator('tbody td').first();
  await r.say('A medida 10 por 3 agora aparece riscada, e o cliente não consegue pedir.', {
    point: [[cell, 'riscada']],
  });

  // Show it again
  await r.open(`/store/commerce/products?product=${CHIP}`);
  await noTour(p);
  await s.getByText('Nome e descrição').waitFor();
  await r.click(tab('Variantes'), 'Quando a medida voltar, abra Variantes de novo.');
  await r.scroll(pick, 'Desça até a medida oculta.', { align: 0.45 });
  await r.click(pick, 'Marque…');
  await r.click(s.getByRole('button', { name: 'Ocultar ou mostrar', exact: true }), 'e clique em Ocultar ou mostrar.');
  await r.scroll(row, 'A etiqueta oculta sumiu.', { align: 0.4 });
  await r.click(s.getByRole('button', { name: 'Salvar', exact: true }), 'Salve, e a medida volta para a loja.');
  await r.wait(2500);
  await r.say('Pronto. Consultar disponibilidade, Não fabricado, e ocultar quando falta: é assim que a disponibilidade funciona hoje na Boca.', {
    point: [[row, 'ocultar quando falta']],
    hold: 0.5,
  });
}
