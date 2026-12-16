// 8.4 Coleções inteligentes. Parafusos e fixadores looked at (its category rule and preview), then an example smart
// collection "Marcas parceiras": Marca é fischer ou Walsywa, plus Categoria é Buchas, comparing "Todas as regras"
// (2 products) with "Qualquer regra" (4), saved hidden and deleted again.
import { defineVideo } from '../../lib/rec';
import type { Page } from 'playwright';
import { morePrivacy, noTourCard, quietTours } from '../_m6-lib/helpers';

const EXAMPLE = 'Marcas parceiras';

/** Off camera: delete the example collection if an earlier take left it behind. */
async function removeExample(p: Page) {
  const row = p.getByRole('main').getByText(EXAMPLE, { exact: true }).first();
  if (!(await row.isVisible().catch(() => false))) return;
  await row.click();
  const d = p.getByRole('dialog').last();
  await d.getByRole('button', { name: 'Mais' }).click();
  await p.getByText('Excluir coleção').click();
  await p.getByRole('dialog', { name: new RegExp(`Excluir ${EXAMPLE}`) }).getByRole('button', { name: 'Excluir' }).click();
  await p.waitForTimeout(1500);
}

export default defineVideo({
  id: '8.4',
  slug: 'colecoes-inteligentes',
  module: 8,
  title: 'Coleções inteligentes',
  device: 'desktop',
  tip: 'Regra não enxerga medida nem acabamento. Para juntar tudo o que é inox ou zincado, ponha uma tag nos produtos e use a regra Tag.',
  async run(r) {
    const p = r.page;
    morePrivacy(r);
    await quietTours(r);

    await r.open('/store/commerce/products/collections');
    await noTourCard(r);
    await removeExample(p);
    const main = p.getByRole('main');

    await r.click(main.getByText('Parafusos e fixadores', { exact: true }), 'Marcelo, Roberta: em Produtos, Coleções, abra Parafusos e fixadores, a coleção inteligente da Boca.', {
      point: [[main.getByText('Inteligente · 1 regra'), 'coleção inteligente']],
    });
    await r.wait(800);
    let d = p.getByRole('dialog').last();
    const rule1 = d.getByRole('list').first().getByRole('listitem').first();
    await r.say('Ela não tem lista de produtos. Tem uma regra: Categoria é Parafusos, Porcas, Arruelas e as outras de fixação.', {
      point: [
        [rule1.getByRole('combobox', { name: 'Regra 1' }), 'Categoria'],
        [rule1.getByRole('combobox', { name: /^Comparação/ }), 'é'],
        [rule1.getByText('Parafusos', { exact: true }), 'Parafusos, Porcas, Arruelas'],
      ],
    });
    await r.say('Do lado direito fica a prévia: os produtos que entram. Produto novo numa dessas categorias entra sozinho.', {
      point: [
        [d.getByRole('button', { name: /^Produtos incluídos/ }), 'a prévia'],
        [d.getByRole('button', { name: /^Parafuso Sextavado Rosca Soberba ZB/ }), 'os produtos que entram'],
      ],
    });
    await r.click(d.getByRole('button', { name: 'Fechar' }).last(), 'Feche sem mudar nada.');
    await r.wait(300);

    await r.click(p.getByRole('button', { name: 'Nova coleção' }), 'Vamos montar uma de exemplo. Clique em Nova coleção…');
    await r.wait(300);
    const pick = p.getByRole('dialog', { name: 'Nova coleção' });
    await r.click(pick.getByRole('button', { name: /^Coleção inteligente/ }), 'e escolha Coleção inteligente.');
    await r.wait(600);
    d = p.getByRole('dialog').last();
    await r.type(d.getByRole('textbox', { name: 'Nome da coleção' }), EXAMPLE, 'Dê um nome. Por exemplo, Marcas parceiras.');
    const rules = d.getByRole('list').first();
    await r.click(rules.getByRole('combobox', { name: 'Regra 1' }), 'A primeira regra vem como Disponibilidade. Clique para trocar.');
    await r.wait(300);
    await r.click(p.getByRole('listbox', { name: 'Regra 1' }).getByRole('option', { name: 'Marca' }), 'A lista mostra tudo o que uma regra pode olhar: categoria, tag, preço, data… Escolha Marca.', {
      point: [
        [p.getByRole('listbox', { name: 'Regra 1' }).getByRole('option', { name: 'Categoria' }), 'categoria'],
        [p.getByRole('listbox', { name: 'Regra 1' }).getByRole('option', { name: 'Tag' }), 'tag'],
        [p.getByRole('listbox', { name: 'Regra 1' }).getByRole('option', { name: 'Preço' }), 'preço'],
      ],
    });
    await r.wait(400);
    const brandValue = rules.getByRole('listitem').first().getByRole('combobox').nth(2);
    await r.click(brandValue, 'Agora, quais marcas. Clique em Escolher.');
    await r.wait(300);
    const brands = p.getByRole('listbox', { name: 'Marca' });
    await r.click(brands.getByRole('option', { name: 'fischer' }), 'Marque fischer…');
    await r.click(brands.getByRole('option', { name: 'Walsywa' }), 'e Walsywa.');
    await r.click(p.getByRole('button', { name: 'Concluído' }), 'Clique em Concluído.');
    await r.wait(800);
    const included = d.getByRole('button', { name: /^Produtos incluídos/ });
    await r.say('A prévia já mostra quatro produtos: as buchas fischer e os pinos Walsywa. Duas marcas na mesma regra valem uma ou outra.', {
      point: [
        [included, 'quatro produtos'],
        [d.getByRole('button', { name: /^Bucha de nylon fischer SX/ }), 'as buchas fischer'],
        [d.getByRole('button', { name: /^Pino de aço Walsywa de ação direta/ }), 'os pinos Walsywa'],
      ],
    });
    const addRule = d.getByRole('combobox', { name: 'Adicionar regra' });
    await r.act(() => addRule.selectOption({ label: 'Categoria' }), 'Dá para juntar mais regras. Clique em Adicionar regra e escolha Categoria.', { target: addRule });
    await r.wait(400);
    const catValue = rules.getByRole('listitem').nth(1).getByRole('combobox').nth(2);
    await r.click(catValue, 'Clique para escolher a categoria…');
    await r.wait(300);
    await r.click(p.getByRole('listbox').last().getByRole('option', { name: /^Buchas/ }), 'marque Buchas…');
    await r.click(p.getByRole('button', { name: 'Concluído' }), 'e clique em Concluído.');
    await r.wait(800);
    await r.say('Com Todas as regras, o produto precisa cumprir as duas: ser dessas marcas e ser bucha. Sobram dois.', {
      point: [
        [d.getByRole('button', { name: 'Todas as regras' }), 'Todas as regras'],
        [included, 'Sobram dois'],
      ],
    });
    await r.click(d.getByRole('button', { name: 'Qualquer regra' }), 'Agora clique em Qualquer regra.');
    await r.wait(800);
    await r.say('Basta cumprir uma das regras. Voltam os pinos Walsywa: quatro produtos.', {
      point: [
        [d.getByRole('button', { name: /^Pino de aço Walsywa de ação direta/ }), 'os pinos Walsywa'],
        [included, 'quatro produtos'],
      ],
    });
    await r.say('A aba Excluídos mostra o que ficou de fora. Confira sempre antes de salvar.', {
      point: [[d.getByRole('button', { name: /^Excluídos/ }), 'Excluídos']],
    });
    await r.click(d.getByRole('button', { name: 'Salvar coleção' }), 'Clique em Salvar coleção. Ela começa Oculta, como toda coleção nova.', {
      point: [[d.getByRole('button', { name: /^Visibilidade/ }), 'Oculta']],
    });
    await r.wait(600);
    await r.say('Pronto, Marcas parceiras está na lista: inteligente, com qualquer uma das duas regras.', {
      point: [
        [main.getByText(EXAMPLE, { exact: true }), 'Marcas parceiras'],
        [main.getByText(/Qualquer uma das 2 regras/), 'qualquer uma das duas regras'],
      ],
    });

    // Clean up: this one was only an example.
    await r.click(main.getByText(EXAMPLE, { exact: true }), 'Esta foi só de exemplo. Abra de novo para excluir.');
    await r.wait(600);
    d = p.getByRole('dialog').last();
    await r.click(d.getByRole('button', { name: 'Mais' }), 'Clique nos três pontinhos…');
    await r.wait(300);
    await r.click(p.getByText('Excluir coleção'), 'e em Excluir coleção.');
    const confirm = p.getByRole('dialog', { name: new RegExp(`Excluir ${EXAMPLE}`) });
    await r.click(confirm.getByRole('button', { name: 'Excluir' }), 'Confirme em Excluir. Os produtos não mudam.');
    await r.wait(300);
    await r.say('Pronto, a lista voltou como estava.', { highlight: main.getByRole('list').first(), hold: 0.5 });
  },
});
