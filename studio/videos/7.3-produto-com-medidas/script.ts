// 7.3 Produto com medidas: a grade de tamanhos. The customer's grid on a real product (Parafuso Chipboard), then a
// new example product "Com opções" (Comprimento × Diâmetro, values with a decimal comma, separated by ";"), the
// "Grade de medidas" selector, removing sizes that aren't made, "Combinações ausentes", "+ Adicionar", same names.
// The example product stays (as a draft) for 7.5 and is deleted at the end of module 7.
import { defineVideo, type Rec } from '../../lib/rec';
import { hideStrayEnglish, noTour, productsNamed, quietTours, sheet, storeOps } from '../_m7-lib/helpers';

export const EXEMPLO = 'Parafuso sextavado inox (exemplo)';

export default defineVideo({
  id: '7.3',
  slug: 'produto-com-medidas',
  module: 7,
  title: 'Produto com medidas: a grade de tamanhos',
  device: 'desktop',
  tip: 'Separe as medidas com ponto e vírgula e deixe a vírgula do número, como 4,2. E use sempre os mesmos nomes, Comprimento, Diâmetro, Espessura, em todos os produtos, para os filtros da loja juntarem tudo.',
  async run(r) {
    await quietTours(r);
    await hideStrayEnglish(r, ['Add', 'GST 10%']);
    for (const old of await productsNamed(r, EXEMPLO)) await storeOps(r, [{ op: 'product.delete', productId: old.id }]);
    await film(r);
  },
});

async function film(r: Rec) {
  const p = r.page;

  // What the customer sees (the shop doesn't get the admin's session: it is another address).
  await r.openSite('/produtos/parafuso-chipboard');
  const gridTitle = p.getByText('Escolha as medidas e as quantidades').first();
  await r.scroll(gridTitle, 'Quase todo parafuso da Boca vem em várias medidas. Na loja, elas aparecem assim, numa grade.', { align: 0.24 });
  const grid = p.locator('table').filter({ hasText: 'Comprimento' }).first();
  await r.say('O comprimento fica na horizontal, a espessura na vertical. O cliente toca numa medida e põe a quantidade.', {
    point: [
      [grid.locator('thead th').nth(1), 'O comprimento'],
      [grid.locator('tbody th').first(), 'a espessura'],
      [grid.locator('tbody td').first(), 'toca numa medida'],
    ],
  });
  await r.say('Onde a casa está riscada, aquela medida não é fabricada.', {
    point: [
      [grid.locator('tbody td').nth(10), 'riscada'],
      [p.getByText('Não fabricado', { exact: true }).first(), 'não é fabricada'],
    ],
  });

  // Build one in the admin
  await r.open('/store/commerce/products');
  await noTour(p);
  const novo = p.getByRole('button', { name: 'Novo produto' });
  await r.say('Vamos montar uma grade assim no painel, com um produto de exemplo.', { point: [[novo, 'produto de exemplo']] });
  await r.click(novo, 'Clique em Novo produto.');
  const d = sheet(p);
  await d.getByLabel('Nome', { exact: true }).waitFor();
  await r.type(d.getByLabel('Nome', { exact: true }), EXEMPLO, 'Dê um nome. Aqui, parafuso sextavado inox, exemplo.');
  await r.click(d.getByText('Nenhum ainda').first(), 'Em Categoria…');
  await r.click(p.getByRole('option', { name: 'Parafusos', exact: true }).or(p.getByText('Parafusos', { exact: true })).last(), 'escolha Parafusos.');
  await r.click(d.getByText('Com opções', { exact: true }), 'Em Variantes, clique em Com opções. Cada opção é um tipo de medida.');

  await r.type(d.getByLabel('Nome da opção 1'), 'Comprimento', 'Na primeira opção, escreva Comprimento.');
  await r.type(d.getByLabel('Valores da opção 1'), '13; 19; 25; 38', 'Ao lado, os comprimentos, do menor para o maior, separados por ponto e vírgula.');
  await r.click(d.getByRole('button', { name: 'Adicionar outra opção' }), 'Clique em Adicionar outra opção.');
  await r.type(d.getByLabel('Nome da opção 2'), 'Diâmetro', 'Esta se chama Diâmetro.');
  await r.type(d.getByLabel('Valores da opção 2'), '4,2; 4,8; 6,3', 'Nos diâmetros, a vírgula do número fica, como no resto da loja: 4,2, 4,8 e 6,3.');
  await d.getByText(/Cria 12 variantes/).first().evaluate((e) => e.scrollIntoView({ block: 'center' }));
  await r.say('O ponto e vírgula separa uma medida da outra. Quatro comprimentos vezes três diâmetros: o painel vai criar 12 variantes.', {
    point: [
      [d.getByLabel('Valores da opção 2'), 'O ponto e vírgula'],
      [d.getByText(/Cria 12 variantes/).first(), '12 variantes'],
    ],
  });
  await r.click(d.getByRole('button', { name: 'Criar o produto' }), 'Clique em Criar o produto.');

  const s = sheet(p);
  await s.getByText('Nome e descrição').waitFor();
  await r.wait(4500);
  const tab = (name: string) => s.getByRole('tab', { name: new RegExp(`^${name}`) });
  await r.click(tab('Variantes'), 'Abra a aba Variantes.');
  await markInputs(p);
  await r.say('Aqui estão as duas opções, com as medidas na ordem em que você digitou.', {
    point: [
      [s.locator('input[data-m7v="Comprimento"]'), 'as duas opções'],
      [s.locator('input[data-m7v="4,2"]'), 'as medidas'],
      [s.locator('input[data-m7v="6,3"]'), 'na ordem'],
    ],
  });
  await r.click(s.getByRole('radio', { name: 'Grade de medidas' }).or(s.getByText('Grade de medidas', { exact: true })).first(), 'Em Seletor na página do produto, escolha Grade de medidas. Ela aparece quando o produto tem duas opções.', {
    point: [[s.getByText('Seletor na página do produto'), 'Seletor na página do produto']],
  });
  const gridHead = s.getByText('Grade de medidas', { exact: true }).last();
  await r.say('Pronto: a grade mostra todas as combinações, comprimento de um lado e diâmetro do outro.', {
    point: [
      [gridHead, 'a grade'],
      [s.getByText('13', { exact: true }).last(), 'comprimento'],
      [s.getByText('4,2', { exact: true }).last(), 'diâmetro'],
    ],
  });

  // Remove the sizes that aren't made
  const pick = (title: string) => s.getByRole('checkbox', { name: `Selecionar ${title}` });
  await r.scroll(pick('38 / 4,2'), 'Agora, as medidas que não existem. Desça até a lista de variantes.', { align: 0.55 });
  await r.click(pick('38 / 4,2'), 'Marque as que não são fabricadas. Por exemplo, 38 por 4,2…');
  await r.click(pick('13 / 6,3'), 'e 13 por 6,3.');
  await r.click(s.getByRole('button', { name: 'Remover', exact: true }), 'Na barra que aparece, clique em Remover.', {
    point: [[s.getByText('2 selecionados'), 'Na barra']],
  });
  const confirm = p.getByRole('dialog').filter({ hasText: /Remover/ }).getByRole('button', { name: /Remover/ }).last();
  if (await confirm.isVisible().catch(() => false)) await r.click(confirm, 'Confirme em Remover.');

  await r.scroll(gridHead, 'Suba de volta até a grade.', { align: 0.1 });
  await r.say('As duas medidas viraram um espaço vazio. Na loja, o cliente vê essas casas riscadas, como não fabricadas.', {
    point: [[s.locator('[title^="Não existe"]').first(), 'espaço vazio']],
  });
  await r.say('E elas ficam guardadas em Combinações ausentes. Se a Boca passar a ter uma delas, é só clicar para incluir de volta.', {
    point: [
      [s.getByText('Combinações ausentes'), 'Combinações ausentes'],
      [s.getByRole('button', { name: /38 × 4,2/ }).last(), 'clicar para incluir'],
    ],
  });
  await r.scroll(s.locator('input[data-m7v="Comprimento"]'), 'Suba até as opções.', { align: 0.2 });
  await r.say('Para uma medida nova, use o Adicionar ao lado dos valores. Digite a medida e aperte Enter.', {
    point: [[s.getByPlaceholder('+ Adicionar').nth(1), 'o Adicionar']],
  });
  await r.say('Uma regra importante: use sempre os mesmos nomes de opção em todos os produtos, como Comprimento e Diâmetro. É assim que os filtros da categoria juntam os parafusos.', {
    point: [
      [s.locator('input[data-m7v="Comprimento"]'), 'Comprimento'],
      [s.locator('input[data-m7v="Diâmetro"]'), 'Diâmetro'],
    ],
  });
  await r.click(s.getByRole('button', { name: 'Salvar', exact: true }), 'Clique em Salvar. Este exemplo continua como rascunho, fora do site.');
  await r.wait(4500);
  await r.say('Pronto. Com a grade, o cliente acha a medida certa num toque, e vê na hora o que a Boca não tem.', {
    point: [[gridHead, 'a grade']],
    hold: 0.5,
  });
}

/** Tags each input with its current value (data-m7v) so a point can find "the field that says Comprimento". */
async function markInputs(p: Rec['page']) {
  await p.locator('input').evaluateAll((els) => {
    for (const el of els) el.setAttribute('data-m7v', (el as HTMLInputElement).value);
  });
}
