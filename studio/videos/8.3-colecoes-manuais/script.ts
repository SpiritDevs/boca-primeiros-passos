// 8.3 Coleções manuais. Comércio › Produtos › Coleções: manual vs smart, Ferragens from the inside ("Usada em 1
// lugar", order), and an example manual collection "Para fixar prateleiras" (two fischer anchors and a chipboard
// pack) made hidden, saved, then deleted. Ferragens is only looked at.
import { defineVideo } from '../../lib/rec';
import type { Page } from 'playwright';
import { morePrivacy, noTourCard, quietTours } from '../_m6-lib/helpers';

const EXAMPLE = 'Para fixar prateleiras';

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
  id: '8.3',
  slug: 'colecoes-manuais',
  module: 8,
  title: 'Coleções manuais',
  device: 'desktop',
  tip: 'Monte coleções pensando na obra do cliente, como Para fixar prateleiras ou Kit para portão. Ele leva tudo de uma vez e não esquece a bucha.',
  async run(r) {
    const p = r.page;
    morePrivacy(r);
    await quietTours(r);

    await r.open('/store/commerce/products/collections');
    await noTourCard(r);
    await removeExample(p);
    await r.open('/store/commerce/products');
    await noTourCard(r);

    const tabs = p.getByRole('navigation', { name: 'Seções' });
    await r.click(tabs.getByRole('link', { name: /^Coleções/ }), 'Marcelo, Roberta: as coleções ficam em Comércio, Produtos, na aba Coleções.', {
      point: [[p.getByRole('list', { name: 'Comércio' }).getByRole('link', { name: 'Produtos' }), 'Produtos']],
    });
    const main = p.getByRole('main');
    await r.say('Uma coleção junta produtos para uma vitrine do site. Ferragens e Drywall são manuais: vocês escolhem cada produto.', {
      point: [
        [main.getByText('Ferragens', { exact: true }), 'Ferragens'],
        [main.getByText('Drywall', { exact: true }), 'Drywall'],
        [main.getByText('5 selecionados manualmente'), 'vocês escolhem cada produto'],
      ],
    });
    await r.say('Já Parafusos e fixadores é inteligente: ela se monta sozinha, por regras. Essa fica para o próximo vídeo.', {
      point: [[main.getByText('Inteligente · 1 regra'), 'inteligente']],
    });
    await r.click(main.getByText('Ferragens', { exact: true }), 'Abra Ferragens para ver por dentro.');
    await r.wait(500);
    let d = p.getByRole('dialog').last();
    await r.say('São cinco produtos, nesta ordem. A ordem daqui é a ordem da vitrine no site. Para mudar, arraste pela alça.', {
      point: [
        [d.getByRole('listitem').first().getByText(/^Parafuso de máquina Phillips inox/), 'cinco produtos'],
        [d.getByRole('button', { name: /^Mover Parafuso de máquina Phillips inox/ }), 'arraste pela alça'],
      ],
    });
    await r.click(d.getByText('Usada em 1 lugar'), 'Usada em 1 lugar mostra onde a coleção aparece. Clique para ver.');
    await r.say('Ela está na página Ferragens do site. Por isso, mexer aqui muda aquela vitrine.', {
      point: [[d.getByText(/^Ferragens · /), 'na página Ferragens']],
    });
    await r.click(d.getByRole('button', { name: 'Fechar' }).last(), 'Feche sem mudar nada.');
    await r.wait(300);

    await r.click(p.getByRole('button', { name: 'Nova coleção' }), 'Agora vamos criar uma de exemplo. Clique em Nova coleção.');
    await r.wait(300);
    const pick = p.getByRole('dialog', { name: 'Nova coleção' });
    await r.click(pick.getByRole('button', { name: /^Coleção manual/ }), 'Há dois tipos: inteligente e manual. Escolha Coleção manual.', {
      point: [[pick.getByRole('button', { name: /^Coleção inteligente/ }), 'inteligente']],
    });
    await r.wait(500);
    d = p.getByRole('dialog').last();
    await r.type(d.getByRole('textbox', { name: 'Nome da coleção' }), EXAMPLE, 'Dê um nome que o cliente entende. Por exemplo, Para fixar prateleiras.');
    await r.click(d.getByRole('button', { name: 'Adicionar produtos' }), 'Clique em Adicionar produtos.');
    await r.wait(500);
    const picker = p.getByRole('dialog', { name: 'Escolher produtos' });
    const search = picker.getByRole('textbox', { name: 'Buscar por produto, marca ou SKU' });
    await r.type(search, 'bucha', 'Busque pelo nome. Por exemplo, bucha.');
    await r.wait(800);
    await r.click(picker.getByRole('button', { name: /^Bucha de nylon fischer SX/ }), 'Marque a bucha de nylon…');
    await r.click(picker.getByRole('button', { name: /^Bucha basculante fischer DuoTec/ }), 'e a bucha basculante.');
    await r.type(search, 'chipboard', 'Agora, os parafusos. Busque chipboard.');
    await r.wait(800);
    await r.click(picker.getByRole('button', { name: /^Parafuso chipboard bicromatizado em pacote/ }), 'E marque o chipboard em pacote.');
    await r.say('Embaixo aparecem os três escolhidos, na ordem em que você marcou.', {
      point: [[picker.getByText(/3 selecionados/), 'os três escolhidos']],
    });
    await r.click(picker.getByRole('button', { name: /^Adicionar 3 produtos/ }), 'Clique em Adicionar 3 produtos.');
    await r.wait(500);
    await r.say('Toda coleção nova começa Oculta. Ela só aparece no site quando você trocar para Visível.', {
      point: [
        [d.getByRole('button', { name: /^Visibilidade/ }), 'Oculta'],
        [d.getByText('Oculta para os clientes'), 'só aparece no site'],
      ],
    });
    await r.click(d.getByRole('button', { name: 'Salvar coleção' }), 'Clique em Salvar coleção.');
    await r.wait(600);
    await r.say('Pronto: Para fixar prateleiras entrou na lista, com três produtos escolhidos à mão.', {
      point: [
        [main.getByText(EXAMPLE, { exact: true }), 'Para fixar prateleiras'],
        [main.getByText('3 selecionados manualmente'), 'três produtos'],
      ],
    });
    await r.say('Para mostrar no site, ponha a coleção numa página pelo editor, com uma seção de produtos. Essa parte fica num vídeo próprio.');

    // Clean up: this one was only an example.
    await r.click(main.getByText(EXAMPLE, { exact: true }), 'Esta foi só de exemplo. Abra de novo para excluir.');
    await r.wait(500);
    d = p.getByRole('dialog').last();
    await r.click(d.getByRole('button', { name: 'Mais' }), 'Clique nos três pontinhos…');
    await r.wait(300);
    await r.click(p.getByText('Excluir coleção'), 'e em Excluir coleção.');
    const confirm = p.getByRole('dialog', { name: new RegExp(`Excluir ${EXAMPLE}`) });
    await r.click(confirm.getByRole('button', { name: 'Excluir' }), 'Confirme em Excluir. Os produtos continuam na loja; só a coleção sai.');
    await r.wait(300);
    await r.say('Pronto, a lista voltou como estava.', { highlight: main.getByRole('list').first(), hold: 0.5 });
  },
});
