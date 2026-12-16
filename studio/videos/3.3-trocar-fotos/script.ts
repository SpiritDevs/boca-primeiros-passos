// 3.3 Trocar fotos e a biblioteca de arquivos. On "Sobre nós": the photo panel (ponto focal, Texto alternativo,
// Substituir), uploading a photo, then Conteúdo › Biblioteca. Leaves the new photo in the draft of "Sobre nós".
import { readFileSync } from 'node:fs';
import { defineVideo } from '../../lib/rec';
import { SOBRE, clean, deleteUploads, press, resetPage, rest, scrollTo, spot } from '../_editar/lib';

// A photo from the Boca theme's own pictures, uploaded under a shop-like name.
const PHOTO = '/Users/coreybaines/wb-tut/themes-fix/themes/boca-oficina/theme/assets/bench.webp';
const NAME = 'bancada-furadeira.webp';

export default defineVideo({
  id: '3.3',
  slug: 'trocar-fotos',
  module: 3,
  title: 'Trocar fotos e a biblioteca de arquivos',
  device: 'desktop',
  tip: 'Foto de produto boa é simples: fundo liso, luz do dia e uma régua ou trena do lado, para o cliente entender o tamanho do parafuso.',
  async run(r) {
    const p = r.page;
    await resetPage(r, SOBRE);
    await deleteUploads(r, 'bancada-furadeira');
    await r.open(`/store/edit?doc=${SOBRE}`);
    await clean(p);
    const side = p.getByRole('complementary').first();
    const frame = p.frameLocator('main iframe');
    const story = frame.locator('[data-ve-section="s_story"]');
    const img = story.locator('img').first();
    await scrollTo(r, story);
    await rest(p);

    await r.say('Marcelo, Roberta: agora vamos trocar uma foto. Vamos mexer nesta aqui, da história da Boca, na página Sobre nós.', {
      point: [
        [side.getByRole('button', { name: 'Sobre nós', exact: true }), 'Sobre nós'],
        [img, 'nesta aqui'],
      ],
    });
    await press(r, img, 'Clique na foto.');
    const panel = p.getByRole('dialog').filter({ has: p.getByRole('button', { name: 'Substituir' }) });
    const preview = panel.locator('img').first();
    const alt = panel.getByRole('textbox', { name: /Texto alternativo/ });
    await r.say('Abre o painel Foto. Nele você escolhe o ponto focal, escreve o texto alternativo e pode substituir ou remover a foto.', {
      point: [
        [preview, 'ponto focal'],
        [alt, 'texto alternativo'],
        [panel.getByRole('button', { name: 'Substituir' }), 'substituir'],
        [panel.getByRole('button', { name: 'Remover' }), 'remover'],
      ],
    });
    await press(
      r,
      spot(preview, 0.55, 0.35),
      'Primeiro, o ponto focal. Clique na parte mais importante da foto. Quando a tela é menor, como no celular, o site corta as bordas, mas esse ponto fica sempre à vista.',
    );
    await r.say('O texto alternativo é uma descrição curta da foto. O Google lê esse texto, e quem usa leitor de tela também.', {
      point: [[alt, 'texto alternativo']],
      zoom: panel,
    });
    await press(r, panel.getByRole('button', { name: 'Substituir' }), 'Para trocar a foto, clique em Substituir.');
    const firstPhoto = p.getByRole('dialog').getByRole('button').filter({ has: p.locator('img') }).first();
    await r.say('Aparecem as fotos que já estão no site. Em Envios ficam as que vocês mandaram. Em Tema, as que vieram com o visual do site. É só clicar numa delas para usar.', {
      point: [
        [firstPhoto, 'fotos que já estão no site'],
        [p.getByRole('radio', { name: 'Envios' }), 'Em Envios'],
        [p.getByRole('radio', { name: 'Tema' }), 'Em Tema'],
      ],
    });
    const enviar = p.getByRole('button', { name: 'Enviar', exact: true });
    await r.act(
      async () => {
        const chooser = p.waitForEvent('filechooser');
        await enviar.click();
        await (await chooser).setFiles({ name: NAME, mimeType: 'image/webp', buffer: readFileSync(PHOTO) });
        await p.getByText('Imagem enviada').first().waitFor({ timeout: 20_000 }).catch(() => {});
        await p.waitForTimeout(1200);
        await rest(p);
      },
      'Para usar uma foto nova, clique em Enviar e escolha o arquivo. No celular, dá para pegar da galeria ou tirar a foto na hora. A foto nova entra no lugar da antiga.',
      { target: enviar },
    );
    const alt2 = p.getByRole('dialog').getByRole('textbox', { name: /Texto alternativo/ });
    await r.type(alt2, 'Furadeira e trena sobre uma bancada de madeira', 'O nome do arquivo virou o texto alternativo. Troque por uma descrição de verdade: furadeira e trena sobre uma bancada de madeira.');
    const close = p.getByRole('dialog').getByRole('button', { name: 'Fechar' }).first();
    if (await close.isVisible().catch(() => false)) await press(r, close, 'Clique no X para fechar o painel.');
    await clean(p);
    await rest(p);
    await r.say('Pronto: a foto nova já está na página. Como todo o resto, ela fica no rascunho até você publicar.', { highlight: img });

    // The library
    await r.act(
      async () => {
        await p.getByRole('button', { name: 'Voltar ao painel' }).click();
        await p.getByRole('link', { name: 'Conteúdo', exact: true }).first().waitFor();
        await p.waitForTimeout(800);
        await clean(p);
        await rest(p, 700, 400);
      },
      'Agora, a biblioteca. Volte ao painel.',
      { target: p.getByRole('button', { name: 'Voltar ao painel' }) },
    );
    await r.act(
      async () => {
        await p.getByRole('link', { name: 'Conteúdo', exact: true }).first().click();
        await p.getByRole('button', { name: 'Enviar arquivos' }).waitFor();
        await p.waitForTimeout(1200);
        await clean(p);
        await rest(p, 700, 400);
      },
      'E clique em Conteúdo, na barra lateral.',
      { target: p.getByRole('link', { name: 'Conteúdo', exact: true }).first() },
    );
    const card = p.getByRole('button', { name: NAME, exact: true }).first();
    await r.say('Esta é a Biblioteca. Toda foto e todo documento enviado ficam guardados aqui. A foto que acabamos de enviar aparece em primeiro.', {
      point: [
        [p.getByRole('link', { name: /^Biblioteca/ }).first(), 'Biblioteca'],
        [card, 'aparece em primeiro'],
      ],
    });
    await r.act(
      async () => {
        await card.click();
        await p.getByRole('dialog', { name: 'Detalhes do arquivo' }).waitFor();
        await p.waitForTimeout(1000);
        await clean(p);
        await rest(p, 700, 400);
      },
      'Clique numa foto para ver os detalhes.',
      { target: card },
    );
    const sheet = p.getByRole('dialog', { name: 'Detalhes do arquivo' });
    await r.say('Aqui aparecem o tamanho do arquivo e, na aba Usado em, as páginas que usam a foto.', {
      point: [
        [sheet.getByText(/Imagem WebP/).first(), 'tamanho do arquivo'],
        [sheet.getByRole('tab', { name: /Usado em/ }), 'Usado em'],
      ],
    });
    await r.say('E repare aqui embaixo: uma foto em uso não pode ser excluída. Assim nenhuma página fica com um buraco no lugar da foto.', {
      point: [
        [sheet.getByRole('button', { name: 'Excluir foto' }), 'aqui embaixo'],
        [sheet.getByText('Em uso, por isso ainda não pode ser excluído.'), 'não pode ser excluída'],
      ],
    });
    await press(r, sheet.getByRole('button', { name: 'Fechar' }).last(), 'Feche os detalhes no X.');
    await r.say('Para mandar várias fotos de uma vez, como as fotos novas das prateleiras, use Enviar arquivos, aqui no alto.', {
      highlight: p.getByRole('button', { name: 'Enviar arquivos' }),
    });
  },
});
