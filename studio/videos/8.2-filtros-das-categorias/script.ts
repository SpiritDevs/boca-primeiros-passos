// 8.2 Filtros das categorias. The shop's filter panel on /loja/parafusos (where the filters come from, ticking 10 mm,
// the count, clearing), why option names must match on every product, then Comércio › Produtos › Categorias ›
// Parafusos › Filtros: empty = every filter the products have; "Adicionar um filtro…" to choose which and in what
// order. Nothing is saved (Cancelar): Parafusos keeps showing every filter.
import { defineVideo } from '../../lib/rec';
import { consentAnswered, morePrivacy, noTourCard, quietTours } from '../_m6-lib/helpers';

export default defineVideo({
  id: '8.2',
  slug: 'filtros-das-categorias',
  module: 8,
  title: 'Filtros das categorias',
  device: 'desktop',
  tip: 'Use sempre os mesmos nomes de opção: Comprimento, Diâmetro, Embalagem. Um nome diferente vira um filtro a mais, e o cliente não acha a medida.',
  async run(r) {
    const p = r.page;
    morePrivacy(r);
    await quietTours(r);
    await consentAnswered(r);

    // The shop (another address: no admin session there).
    await r.openSite('/loja/parafusos');
    const filtersTitle = p.getByRole('heading', { name: 'Filtros', level: 2 });
    const comprimento = p.getByText('Comprimento', { exact: true }).first();
    const diametro = p.getByText('Diâmetro', { exact: true }).first();
    await r.say('Marcelo, Roberta: na loja, cada categoria tem filtros do lado esquerdo. Aqui, em Parafusos.', {
      point: [
        [filtersTitle, 'filtros'],
        [p.getByRole('heading', { name: 'Parafusos', level: 1 }), 'em Parafusos'],
      ],
    });
    await r.say('Os filtros saem das medidas dos produtos, como o comprimento e o diâmetro.', {
      point: [
        [comprimento, 'o comprimento'],
        [diametro, 'o diâmetro'],
      ],
    });
    const ten = p.getByRole('checkbox', { name: /^10 mm/ }).first();
    await r.say('Ao lado de cada medida, o número diz quantos produtos têm aquela medida.', {
      point: [[p.locator('label[data-ve-item="comprimento-10-mm"] [data-field="count"]').first(), 'o número']],
    });
    await r.click(ten, 'O cliente quer parafuso de 10 milímetros? Marca 10 mm.');
    await r.wait(800);
    await r.say('A lista fica só com os produtos que têm essa medida. Para voltar, é só tocar no X ou em Limpar tudo.', {
      point: [
        [p.getByRole('status').filter({ hasText: /produtos/ }).first(), 'A lista'],
        [p.getByRole('link', { name: 'Remover 10 mm' }), 'no X'],
        [p.getByRole('link', { name: 'Limpar tudo' }).first(), 'Limpar tudo'],
      ],
    });
    await r.click(p.getByText(/^Ver mais \d+$/).first(), 'Ver mais abre o resto das medidas, em ordem de tamanho.');
    await r.wait(500);
    await r.say('Todo produto que tem a opção Comprimento entra neste mesmo filtro. É por isso que ele funciona.', {
      point: [[comprimento, 'Comprimento']],
    });
    await r.say('Então escreva o nome da opção sempre igual. Se um produto disser Tamanho em vez de Comprimento, aparece outro filtro, e o cliente se perde.', {
      point: [[comprimento, 'Comprimento']],
    });

    // The admin: Categorias › Parafusos › Filtros.
    await r.open('/store/commerce/products/categories');
    await noTourCard(r);
    const tabs = p.getByRole('navigation', { name: 'Seções' });
    await r.say('No painel, os filtros ficam em cada categoria: Comércio, Produtos, aba Categorias.', {
      point: [
        [p.getByRole('list', { name: 'Comércio' }).getByRole('link', { name: 'Produtos' }), 'Produtos'],
        [tabs.getByRole('link', { name: /^Categorias/ }), 'aba Categorias'],
      ],
    });
    const tree = p.getByRole('list', { name: 'Árvore de categorias' });
    const sheet = p.getByRole('dialog').last();
    const field = sheet.getByPlaceholder(/^Adicionar um filtro/);
    // Open and go straight to Filtros: the sheet's top still says "Dentro de: Top level" (ENGLISH-SEEN).
    const parafusos = tree.getByRole('button', { name: 'Parafusos', exact: true });
    await r.act(
      async () => {
        await parafusos.click();
        await field.waitFor();
        await p.waitForTimeout(500);
        await field.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior }));
      },
      'Abra Parafusos e desça até Filtros.',
      { target: parafusos },
    );
    await r.say('Está vazio. Vazio quer dizer que a loja mostra todos os filtros que os produtos têm, como você acabou de ver.', {
      point: [[field, 'Está vazio']],
    });
    await r.click(field, 'Para escolher quais aparecem, e em que ordem, clique em Adicionar um filtro.');
    await r.wait(500);
    const opt = (name: RegExp) => p.getByRole('option', { name });
    await r.say('Em cima ficam os filtros prontos, como Marca. Embaixo, as opções que os produtos usam, com quantos produtos têm cada uma.', {
      point: [
        [opt(/^Marca/), 'Marca'],
        [opt(/^Comprimento/), 'as opções que os produtos usam'],
        [opt(/^Comprimento/).getByText(/produtos$/), 'quantos produtos'],
      ],
    });
    await r.click(opt(/^Comprimento/), 'Marque Comprimento…');
    await r.click(opt(/^Diâmetro \d/), 'depois Diâmetro…');
    await r.click(opt(/^Embalagem/), 'e Embalagem, para quem compra em pacote.');
    await r.act(() => p.keyboard.press('Escape'), 'Feche a lista com Esc.');
    await r.wait(400);
    await r.say('Os escolhidos ficam nesta ordem, e só eles aparecem na loja. Para mudar a ordem, arraste.', {
      point: [
        [sheet.getByText('Comprimento', { exact: true }).first(), 'Os escolhidos'],
        [sheet.getByText('Embalagem', { exact: true }).first(), 'arraste'],
      ],
    });
    await r.say('A mudança entra no ar quando você salva, sem precisar publicar o site.', {
      point: [[sheet.getByText(/entra no ar ao salvar/), 'entra no ar']],
    });
    await r.click(sheet.getByRole('button', { name: 'Cancelar', exact: true }), 'Aqui era só para mostrar. Clique em Cancelar.');
    await r.wait(500);
    const ask = p.getByRole('dialog', { name: /^Descartar alterações/ });
    await r.click(ask.getByRole('button', { name: 'Descartar alterações' }), 'O painel confere antes de jogar fora. Clique em Descartar alterações, e Parafusos continua com todos os filtros.', {
      point: [[ask.getByRole('heading').first(), 'confere']],
    });
    await r.wait(600);
  },
});
