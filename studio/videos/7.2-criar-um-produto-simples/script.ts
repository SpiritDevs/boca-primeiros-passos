// 7.2 Criar um produto simples. Novo produto › name, category, empty price (Preço sob consulta), SKU, one variant,
// created as a draft; description; No site › Publicado › Salvar (live without Publicar); then the shop page.
// The product stays for 7.3/7.4 and is deleted at the end of module 7.
import { defineVideo, type Rec } from '../../lib/rec';
import { hideStrayEnglish, noTour, productsNamed, quietTours, sheet, storeOps } from '../_m7-lib/helpers';

export const ARRUELA = 'Arruela lisa zincada 1/4" (pacote c/ 100)';

export default defineVideo({
  id: '7.2',
  slug: 'criar-um-produto-simples',
  module: 7,
  title: 'Criar um produto simples',
  device: 'desktop',
  tip: 'Escreva o nome do jeito que o cliente pede no balcão: o que é, o acabamento, a medida e a embalagem. Assim ele acha o produto na busca do site e no Google.',
  async run(r) {
    await quietTours(r);
    await hideStrayEnglish(r, ['Add', 'GST 10%']);
    // A clean start: no copy of this example product left from an earlier take.
    for (const old of await productsNamed(r, ARRUELA)) await storeOps(r, [{ op: 'product.delete', productId: old.id }]);
    await film(r);
  },
});

async function film(r: Rec) {
  const p = r.page;
  await r.open('/store/commerce/products');
  await noTour(p);

  const novo = p.getByRole('button', { name: 'Novo produto' });
  await r.say('Marcelo, Roberta: agora vamos cadastrar um produto novo. Uma arruela lisa zincada de um quarto, em pacote com 100.', {
    point: [[novo, 'cadastrar um produto novo']],
  });
  await r.click(novo, 'Em Produtos, clique em Novo produto.');
  const d = sheet(p);
  await d.getByLabel('Nome', { exact: true }).waitFor();
  await r.wait(400);
  await r.say('Abre a ficha do produto novo. O aviso explica: ele é salvo como rascunho, e nada aparece no site até você colocá-lo no ar.', {
    point: [[d.getByText(/Salvo como rascunho/).first(), 'salvo como rascunho']],
  });

  await r.type(d.getByLabel('Nome', { exact: true }), 'Arruela lisa zincada 1/4" (pacote c/ 100)', 'Em Nome, escreva como o cliente procura: o produto, o acabamento, a medida e a embalagem.');
  await r.say('O endereço se preenche sozinho. É o final do link do produto no site.', {
    point: [
      [d.getByLabel('Endereço'), 'O endereço'],
      [d.getByText(/^\/produtos\//).first(), 'o final do link'],
    ],
  });
  await r.say('Marca é opcional. Esta arruela não tem marca, então deixo em branco.', {
    point: [[d.getByText('Busque ou adicione uma marca').first(), 'Marca']],
  });

  await r.click(d.getByText('Nenhum ainda').first(), 'Em Categoria, escolha onde o produto fica na loja.');
  await r.click(p.getByRole('option', { name: 'Arruelas', exact: true }).or(p.getByText('Arruelas', { exact: true })).last(), 'Escolha Arruelas.');

  const price = d.getByLabel('Preço');
  await r.say('Deixe o Preço vazio. Assim fica Preço sob consulta, e o cliente pede um orçamento pelo carrinho.', {
    point: [
      [price, 'Deixe o Preço vazio'],
      [d.getByText(/vira um orçamento/).first(), 'pede um orçamento'],
    ],
  });
  await r.type(d.getByLabel('SKU'), 'ARR-ZB-14-100', 'No SKU, coloque o código que vocês usam para este item. Ele aparece na página do produto.');
  await r.say('Esta arruela tem uma medida só, então fica em Uma variante. Para várias medidas, use Com opções, que está no próximo vídeo.', {
    point: [
      [d.getByText('Uma variante', { exact: true }), 'Uma variante'],
      [d.getByText('Com opções', { exact: true }), 'Com opções'],
    ],
  });
  await r.click(d.getByRole('button', { name: 'Criar o produto' }), 'Clique em Criar o produto.');

  const s = sheet(p);
  await s.getByText('Nome e descrição').waitFor();
  await r.wait(4500); // let the "criado" toast go
  await r.say('O produto foi criado. A etiqueta Rascunho, no alto, mostra que ele ainda não está no site.', {
    point: [[s.getByText('Rascunho', { exact: true }).first(), 'Rascunho']],
  });
  await r.say('O quadro Pronto para vender lista o que falta, como uma foto e uma descrição. Fotos têm um vídeo só para elas.', {
    point: [
      [s.getByText('Pronto para vender'), 'Pronto para vender'],
      [s.getByText('Uma foto', { exact: true }), 'uma foto'],
      [s.getByText('Uma descrição', { exact: true }), 'uma descrição'],
    ],
  });
  const desc = s.getByRole('textbox', { name: 'Descrição' });
  await r.scroll(desc, 'Desça até a Descrição.', { align: 0.35 });
  await r.type(desc, 'Arruela lisa de aço zincado para parafusos e barras roscadas de 1/4". Pacote com 100 peças.', 'Escreva o que é, do que é feito e o que vem no pacote.');

  const publicado = s.getByRole('radio', { name: /Publicado/ }).first();
  await r.scroll(s.getByText('Venda', { exact: true }).first(), 'Agora suba um pouco, até o quadro Venda, à direita.', { align: 0.25 });
  await r.click(publicado, 'Quando o produto estiver pronto, em No site, clique em Publicado.');
  await r.say('Ainda falta salvar. O rodapé avisa: Não salvo.', {
    point: [[s.getByText(/Não salvo/).first(), 'Não salvo']],
  });
  await r.click(s.getByRole('button', { name: 'Salvar', exact: true }), 'Clique em Salvar.');
  await r.wait(4500);
  await r.say('Pronto: a etiqueta agora diz Publicado. Não precisa clicar em Publicar no site. O produto já está no ar.', {
    point: [[s.getByText('Publicado', { exact: true }).first(), 'Publicado']],
  });

  // The shop, as a customer sees it (a separate, signed-out browser).
  const handle = (await s.getByText(/^\/produtos\//).first().innerText()).trim();
  await shopper(r);
  await r.openSite(handle);
  const sp = r.page;
  await r.say('E aqui está ele na loja, do jeito que o cliente vê. O nome, a categoria e o código.', {
    point: [
      [sp.getByRole('heading', { level: 1 }), 'O nome'],
      [sp.getByRole('navigation', { name: /trilha|breadcrumb|caminho/i }).getByText('Arruelas').first().or(sp.getByText('Arruelas', { exact: true }).first()), 'a categoria'],
      [sp.getByText(/Cód\./).first(), 'o código'],
    ],
  });
  await r.say('Sem preço, a página mostra Consultar preço, e o cliente coloca no orçamento.', {
    point: [
      [sp.getByText('Consultar preço').first(), 'Consultar preço'],
      [sp.getByRole('button', { name: /Adicionar ao orçamento/ }).first(), 'coloca no orçamento'],
    ],
  });
  await r.say('A descrição que você escreveu aparece mais abaixo, em Detalhes do produto. Produto criado e no ar.', {
    point: [[sp.getByText('Detalhes do produto').first(), 'Detalhes do produto']],
    hold: 0.5,
  });
}

/** Swaps the recorder onto a new signed-out browser (same device settings): the shop as a customer sees it. */
async function shopper(r: Rec) {
  const old = r.page;
  const vp = old.viewportSize()!;
  const ctx = await r.browser.newContext({
    viewport: vp,
    screen: vp,
    deviceScaleFactor: 2,
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    colorScheme: 'light',
  });
  await ctx.addInitScript({ content: 'window.__name = (f) => f;' });
  const page = await ctx.newPage();
  page.setDefaultTimeout(15_000);
  r.context = ctx;
  r.page = page;
  return page;
}
