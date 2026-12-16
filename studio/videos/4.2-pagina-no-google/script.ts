// 4.2 Página no Google: título, descrição e imagem. On the example page from 4.1 (re-made off camera if missing, with
// one section of text and no SEO), then published with "Só esta página" so 4.3 starts from a live page.
import { defineVideo } from '../../lib/rec';
import { morePrivacy, quietTours } from '../_m1-lib/helpers';
import { clean, ensureExample, EXAMPLE_TITLE, noDevReloads, removeExample } from '../_m45-lib/helpers';

export default defineVideo({
  id: '4.2',
  slug: 'pagina-no-google',
  module: 4,
  title: 'Página no Google: título, descrição e imagem',
  device: 'desktop',
  tip: 'Escreva o que o cliente digita no Google, não o nome técnico. Quem procura "parafuso sextavado Niterói" acha mais fácil uma página que usa essas palavras.',
  async run(r) {
    const p = r.page;
    await morePrivacy(r);
    await quietTours(r);
    await noDevReloads(r);
    await removeExample(r);
    const id = await ensureExample(r, { seo: null });
    await r.open(`/store/edit?doc=${id}`);
    await clean(p);
    const side = p.getByRole('complementary').first();
    const frame = p.frameLocator('main iframe');
    const banner = p.getByRole('banner').first();
    await frame.getByRole('heading', { name: EXAMPLE_TITLE }).waitFor();
    await p.mouse.move(560, 28);
    const row = side.getByRole('button', { name: new RegExp(EXAMPLE_TITLE.slice(0, 12)) }).first();

    await r.say('Esta é a página Promoções de fim de ano, criada no vídeo anterior. Já coloquei nela um título, um texto e um botão de WhatsApp.', {
      point: [
        [row, 'Promoções de fim de ano'],
        [frame.getByRole('heading', { name: EXAMPLE_TITLE }), 'um título'],
        [frame.getByText(/preço especial/).first(), 'um texto'],
        [frame.getByRole('link', { name: /Pedir no WhatsApp/ }).first(), 'botão de WhatsApp'],
      ],
    });
    await r.say('Agora vamos cuidar de como ela aparece no Google, e quando alguém manda o link dela pelo WhatsApp.');
    await r.click(side.getByRole('button', { name: `Opções de ${EXAMPLE_TITLE}` }), 'Clique nos três pontinhos da página.');
    await r.wait(300);
    await r.click(p.getByRole('menuitem', { name: 'Configurações da página' }), 'Escolha Configurações da página.');
    await r.wait(500);
    await clean(p);
    const insp = p.getByRole('complementary', { name: 'Inspetor' });
    await r.click(insp.getByRole('tab', { name: 'SEO' }), 'Abra a aba SEO.');
    await r.wait(400);

    const url = insp.getByText(/localhost\/ofertas\//).first();
    const gTitle = insp.getByText(`${EXAMPLE_TITLE} · Boca dos Parafusos`, { exact: true }).first();
    await r.say('No alto fica a Prévia na busca: é assim que a página aparece no Google. Primeiro o endereço, depois o título em azul e a descrição.', {
      point: [
        [insp.getByRole('heading', { name: 'Prévia na busca' }), 'Prévia na busca'],
        [url, 'o endereço'],
        [gTitle, 'o título em azul'],
        [insp.getByText(/Adicione uma descrição/), 'a descrição'],
      ],
    });
    await r.say('Por enquanto, o título é só o nome da página, e no lugar da descrição tem um aviso. O Google teria pouco o que mostrar.', {
      point: [
        [gTitle, 'o nome da página'],
        [insp.getByText(/Adicione uma descrição/), 'um aviso'],
      ],
    });

    await r.type(
      insp.getByRole('textbox', { name: 'Título de SEO' }),
      'Promoções de fim de ano em Niterói | Boca dos Parafusos',
      'Em Título de SEO, escreva o título para o Google. Diga o que é e onde fica.',
    );
    await r.say('O contador mostra quantas letras você usou. Passou de 60, o Google corta o final.', {
      point: [[insp.getByText(/^\d+\/60$/), 'O contador']],
    });
    await r.type(
      insp.getByRole('textbox', { name: 'Descrição' }),
      'Parafusos, buchas e ferramentas com preço especial até 31 de dezembro. Peça seu orçamento pelo WhatsApp e retire em Itaipu ou Piratininga.',
      'Na Descrição, conte em uma ou duas frases o que a pessoa encontra na página. Aqui o limite é 160 letras.',
    );
    await p.mouse.move(560, 28);
    await r.say('Olhe a prévia: agora o resultado diz o que é, onde fica e como pedir. Dá vontade de clicar.', {
      point: [
        [insp.getByText('Promoções de fim de ano em Niterói | Boca dos Parafusos', { exact: true }).first(), 'o que é'],
        [insp.getByText(/^Parafusos, buchas e ferramentas/).first(), 'como pedir'],
      ],
    });

    const kw = insp.getByRole('textbox', { name: 'Palavra-chave principal' });
    await r.type(kw, 'promoção parafusos Niterói', 'Em Palavras-chave, escreva a busca que o cliente faz no Google, do jeito que ele digita.');
    await r.act(
      async () => {
        await p.keyboard.press('Enter');
        await p.waitForTimeout(800);
      },
      'Aperte Enter. A estrela marca a palavra-chave principal.',
      { target: kw, press: false },
    );
    await r.say('Depois de publicar, o editor dá uma nota para ela: se essa busca aparece no título, na descrição e no texto da página.', {
      point: [
        [p.getByText('Palavra-chave principal', { exact: true }).first(), 'dá uma nota'],
        [p.getByText('Título de busca', { exact: true }).first(), 'no título'],
        [p.getByText('Descrição para buscas', { exact: true }).first(), 'na descrição'],
        [p.getByText('Texto de abertura', { exact: true }).first(), 'no texto da página'],
      ],
    });

    // Share image
    const pick = insp.getByRole('button', { name: /Sem imagem/ });
    await r.scroll(pick, 'Mais embaixo fica a Imagem de compartilhamento.', { align: 0.45, point: [[insp.getByText('Imagem de compartilhamento', { exact: true }), 'Imagem de compartilhamento']] });
    await r.click(pick, 'É a foto que aparece quando alguém manda o link no WhatsApp ou no Facebook. Clique para escolher.');
    await r.wait(800);
    const picker = p.getByRole('dialog').filter({ has: p.getByRole('searchbox', { name: 'Pesquisar imagens' }) });
    await r.click(picker.getByRole('button', { name: 'boca-parafusos.webp' }), 'Escolha uma foto da biblioteca. Uma foto de produto bem iluminada funciona bem.');
    await r.wait(800);
    const alt = p.getByRole('textbox', { name: 'Texto alternativo' });
    await r.say('Confira o Texto alternativo: ele descreve a foto para o Google e para quem usa leitor de tela.', {
      point: [[alt, 'Texto alternativo']],
    });
    await r.act(
      async () => {
        await p.keyboard.press('Escape');
        await p.waitForTimeout(600);
        await p.mouse.move(560, 28);
      },
      'Aperte Esc para fechar.',
    );

    // Publish this page only
    await r.say('Tudo isso já ficou salvo no rascunho. Para valer no Google, falta publicar.', {
      point: [
        [banner.getByText(/ainda não publicado/).first(), 'salvo no rascunho'],
        [banner.getByRole('button', { name: /^Publicar página/ }), 'falta publicar'],
      ],
    });
    await r.click(p.getByRole('button', { name: 'Opções de publicação' }), 'Clique na setinha ao lado de Publicar página.');
    await r.wait(500);
    const dlg = p.getByRole('dialog').filter({ hasText: 'O que você quer publicar?' });
    const only = dlg.getByRole('radio', { name: /Só esta página/ });
    await r.act(
      async () => {
        await only.click();
        await p.waitForTimeout(400);
      },
      'Marque Só esta página. Assim só a página de promoções vai para o ar.',
      { target: only },
    );
    const publish = dlg.getByRole('button', { name: 'Publicar esta página' });
    await r.act(
      async () => {
        await publish.click();
        await banner.getByRole('button', { name: /Página · Publicado/ }).first().waitFor({ timeout: 60_000 });
        await p.waitForTimeout(1500);
        await clean(p);
        await p.mouse.move(560, 28);
      },
      'Clique em Publicar esta página.',
      { target: publish },
    );
    await r.say('Pronto, publicada. O Google lê a página de novo na próxima visita dele, o que pode levar alguns dias. No próximo vídeo, a gente muda o endereço desta página.', {
      point: [[banner.getByRole('button', { name: /Página · Publicado/ }).first(), 'publicada']],
    });
  },
});
