// 7.4 Fotos de produto que vendem (phone). On the 7.2 example product: "Tirar uma foto", "Adicionar fotos" (several
// at once), the main photo ("Principal", "Definir como imagem principal"), "Descreva esta imagem", Salvar, the shop.
// The camera itself can't be filmed: the file chooser gets a real Boca washer photo.
import { devices } from 'playwright';
import { defineVideo, type Rec } from '../../lib/rec';
import { hideStrayEnglish, noTour, productsNamed, quietTours, sheet, storeOps } from '../_m7-lib/helpers';

const ARRUELA = 'Arruela lisa zincada 1/4" (pacote c/ 100)';
const PHOTOS = '/Users/coreybaines/wb-tut/m7/upload';

export default defineVideo({
  id: '7.4',
  slug: 'fotos-de-produto',
  module: 7,
  title: 'Fotos de produto que vendem',
  device: 'phone',
  tip: 'Separe um cantinho da loja para fotos: uma folha branca, uma régua e luz da janela. Fotografe as peças novas assim que chegarem, antes de ir para a prateleira.',
  async run(r) {
    await quietTours(r);
    await hideStrayEnglish(r, ['Add', 'GST 10%']);
    const [prod] = await productsNamed(r, ARRUELA);
    if (!prod) throw new Error(`Run 7.2 first: "${ARRUELA}" is missing`);
    // Start without photos (an earlier take may have saved some).
    await storeOps(r, [{ op: 'product.set', productId: prod.id, path: 'media', value: [] }, { op: 'product.putLive', productId: prod.id }]);
    await film(r);
  },
});

async function film(r: Rec) {
  const p = r.page;
  await r.open('/store/commerce/products');
  await noTour(p);
  const row = p.getByRole('button', { name: ARRUELA, exact: true }).filter({ visible: true }).first();
  await r.say('Foto boa vende. Neste vídeo, vamos pôr fotos na arruela que cadastramos, direto pelo celular.', {
    point: [[row, 'na arruela']],
  });
  await r.tap(row, 'Na lista de produtos, toque no produto.');
  const s = sheet(p);
  await s.getByText('Nome e descrição').waitFor();
  await r.wait(500);
  await r.say('O quadro Pronto para vender avisa: falta uma foto.', {
    point: [[s.getByText('Uma foto', { exact: true }), 'falta uma foto']],
  });
  const card = s.getByText('Adicione fotos deste produto');
  await r.scroll(card, 'Desça até Fotos.', { align: 0.3 });
  await r.say('Antes de fotografar, três cuidados: fundo liso e claro, boa luz, e uma régua ao lado da peça, para o cliente ver o tamanho.', {
    point: [[card, 'fundo liso e claro']],
  });

  // Take a photo (the phone's camera opens; here the camera roll file is the photo it takes)
  const take = s.getByRole('button', { name: 'Tirar uma foto' });
  await r.act(
    async () => {
      const [fc] = await Promise.all([p.waitForEvent('filechooser'), take.tap()]);
      await fc.setFiles(`${PHOTOS}/arruela-lisa-1.jpg`);
      await uploaded(r);
    },
    'Toque em Tirar uma foto. O celular abre a câmera: fotografe e confirme.',
    { target: take },
  );
  await r.say('A foto já está no produto. Ela ganhou a etiqueta Principal, porque a primeira foto é a que aparece na lista da loja e na busca.', {
    point: [[s.getByText('Principal', { exact: true }), 'Principal']],
  });
  const more = s.getByRole('button', { name: 'Adicionar fotos' });
  await r.act(
    async () => {
      const [fc] = await Promise.all([p.waitForEvent('filechooser'), more.tap()]);
      await fc.setFiles([`${PHOTOS}/arruela-lisa-2.jpg`, `${PHOTOS}/arruela-lisa-3.jpg`]);
      await uploaded(r);
    },
    'Fotos que já estão no celular entram por Adicionar fotos. Dá para escolher várias de uma vez.',
    { target: more },
  );
  await r.say('Agora são três fotos. Vale mostrar a peça de frente, de lado e, se puder, dentro da embalagem.', {
    point: [
      [s.getByRole('button', { name: /^Imagem principal/ }), 'três fotos'],
      [s.getByRole('button', { name: /^Imagem 3/ }), 'a embalagem'],
    ],
  });

  // Change the main photo without dragging
  await r.tap(s.getByRole('button', { name: 'Mais opções da imagem 2' }), 'Para trocar a principal, toque nos três pontinhos da foto.');
  await r.tap(p.getByRole('menuitem', { name: /Definir como imagem principal/ }).or(p.getByText('Definir como imagem principal')).first(), 'Depois, em Definir como imagem principal. Também dá para segurar a foto e arrastar.');
  await r.say('Pronto: a foto com as duas arruelas virou a principal.', {
    point: [[s.getByText('Principal', { exact: true }), 'a principal']],
  });

  // Describe it
  await r.tap(s.getByRole('button', { name: /^Imagem principal/ }), 'Agora toque na foto principal para descrevê-la.');
  const d = p.getByRole('dialog').last();
  const alt = d.getByRole('textbox').first();
  await r.say('O painel já preenche com o nome do produto. Uma descrição de verdade é melhor: ajuda quem não enxerga e ajuda o Google.', {
    point: [
      [d.getByText('Descreva esta imagem', { exact: true }), 'uma descrição'],
      [alt, 'o nome do produto'],
    ],
  });
  await r.type(alt, 'Duas arruelas lisas zincadas de 1/4 polegada, sobre fundo branco', 'Em Descreva esta imagem, escreva o que aparece na foto.');
  await r.say('O botão Próxima passa para a foto seguinte, para você descrever todas de uma vez.', {
    point: [[d.getByRole('button', { name: /Próxima/ }), 'Próxima']],
  });
  const outside = p.getByRole('dialog').first().getByText('Arruela lisa zincada', { exact: false }).first();
  await r.act(
    async () => {
      const b = (await outside.boundingBox())!;
      await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
    },
    'Quando terminar, toque fora da janela para fechar.',
    { target: outside },
  );
  await r.tap(s.getByRole('button', { name: 'Salvar', exact: true }), 'E toque em Salvar.');
  await r.wait(4500);
  await r.say('Pronto: salvo. As fotos e a descrição já estão no site.', {
    point: [[s.getByRole('button', { name: /^Imagem principal/ }), 'As fotos']],
  });

  // The shop, on a phone, signed out
  const handle = '/produtos/arruela-lisa-zincada-1-4-pacote-c-100';
  await shopper(r);
  await r.openSite(handle);
  const sp = r.page;
  await r.say('Na loja, no celular do cliente, a foto principal aparece primeiro. As outras ficam logo ao lado.', {
    point: [
      [sp.locator('main img').first(), 'a foto principal'],
      [sp.locator('main img').nth(1), 'As outras'],
    ],
    hold: 0.5,
  });
}

/** Waits until the sheet has no upload in progress. */
async function uploaded(r: Rec) {
  const s = sheet(r.page);
  await r.page.waitForTimeout(600);
  await s.getByText(/Enviando/).first().waitFor({ state: 'detached', timeout: 20_000 }).catch(() => undefined);
  await r.page.waitForTimeout(800);
}

/** Swaps the recorder onto a new signed-out phone browser: the shop as a customer sees it. */
async function shopper(r: Rec) {
  const vp = r.page.viewportSize()!;
  const ctx = await r.browser.newContext({
    viewport: vp,
    screen: vp,
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    userAgent: devices['iPhone 13']?.userAgent,
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    colorScheme: 'light',
  });
  await ctx.addInitScript({ content: 'window.__name = (f) => f;' });
  const page = await ctx.newPage();
  page.setDefaultTimeout(15_000);
  r.context = ctx;
  r.page = page;
}
