// L.7 A versão em inglês do site. Boca's site is live in pt-BR with an English version at /en (en-AU, shown as
// "English" to visitors). Configurações › Idiomas (the English row, its sheet: Visitantes, Traduzido), the shop's
// Idioma switch to /en, Traduções (a product name's English as "Textos do catálogo da loja", its sheet, the Filtros
// states), the review bar on the English site → Editar página → the editor in English (a title changed, saved and
// undone), and where to turn English off (Oculto / Remover, pointed at, never clicked).
//
// Facts checked in the code and on production (2026-12-17): production's translator is the AI Gateway, which isn't
// set up there (estimate `ready: false`), so nothing translates by itself today; out-of-date English still shows the
// old text; a missing one shows the Portuguese; a new or renamed product isn't registered for translation by the
// editor (POST catalogue-text is a team tool), so it shows in Portuguese on /en. Local coverage was brought in line
// with production first (22 missing, 0 out of date), see wb-tut/later/l7/fix-contact.mjs.
//
// The one English edit (the home title) is undone on camera. Undo still leaves p_home with two unpublished ops, so
// wb-tut/later/l7/clean-home.mjs publishes p_home alone afterwards (same content as live).
import { defineVideo } from '../../lib/rec';
import { consentAnswered, morePrivacy, noTourCard, quietTours } from '../_m6-lib/helpers';
import { use } from '../_m12-lib/helpers';

const EN = 'Australian English';

export default defineVideo({
  id: 'L.7',
  slug: 'versao-em-ingles',
  module: 'L',
  title: 'A versão em inglês do site',
  device: 'desktop',
  tip: 'Mudou um texto em português? Confira a mesma página em inglês, porque o inglês não muda sozinho.',
  async run(r) {
    morePrivacy(r);
    await quietTours(r);
    await consentAnswered(r);
    let p = r.page;

    // ------------------------------------------------------------ Idiomas
    await r.open('/store/settings');
    await noTourCard(r);
    await r.say('Marcelo, Roberta: o site da Boca tem uma versão em inglês, com barra en no endereço. Vou mostrar onde ela fica, como conferir e como desligar.');
    const main = p.getByRole('main');
    const idiomas = main.getByRole('button', { name: /^Idiomas/ }).or(main.getByRole('link', { name: /^Idiomas/ })).first();
    await r.click(idiomas, 'Os idiomas ficam em Configurações, na parte Site. Clique em Idiomas.', {
      point: [
        [p.getByRole('button', { name: 'Configurações do site' }), 'Configurações'],
        [p.getByRole('button', { name: 'Site', exact: true }).or(p.getByRole('link', { name: 'Site', exact: true })).first(), 'Site'],
      ],
    });
    await r.wait(500);
    const ptRow = main.getByText('Idioma padrão · em que tudo é escrito primeiro');
    const enRow = main.getByRole('button', { name: EN, exact: true });
    await r.say('O português é o idioma padrão: tudo é escrito nele primeiro.', {
      point: [
        [ptRow, 'O português'],
        [main.getByText('Padrão', { exact: true }).first(), 'idioma padrão'],
      ],
    });
    await r.say('Logo abaixo, o inglês. A barra mostra quanto já foi traduzido, e Publicado quer dizer que os clientes já veem.', {
      point: [
        [enRow, 'o inglês'],
        [main.getByText(/^\d+%$/).filter({ visible: true }).first(), 'A barra'],
        [main.getByText('Publicado', { exact: true }).filter({ visible: true }).first(), 'Publicado'],
      ],
    });
    await r.say('Em Tradutor fica a tradução automática. Na Boca, ela ainda não está ligada: o inglês não muda sozinho.', {
      point: [
        [main.getByText('Tradutor', { exact: true }).first(), 'Em Tradutor'],
        [main.getByText('AI Gateway', { exact: true }), 'a tradução automática'],
      ],
    });
    await r.click(enRow, 'Clique no inglês para ver os detalhes.');
    await r.wait(700);
    const sheet = p.getByRole('dialog').filter({ hasText: 'Visitantes' }).last();
    await r.say('Em Traduzido, quase tudo é Editado, escrito por uma pessoa. O que falta são fotos do menu sem descrição.', {
      point: [
        [sheet.getByText('Traduzido', { exact: true }), 'Em Traduzido'],
        [sheet.locator('li').filter({ hasText: /^Editado/ }).first(), 'Editado'],
        [sheet.locator('li').filter({ hasText: /^Faltando/ }).first(), 'O que falta'],
      ],
    });
    await sheet.getByRole('button', { name: 'Concluído' }).click();
    await r.wait(500);

    // ------------------------------------------------------------ the visitor
    await r.openSite('/');
    const lang = p.locator('details.bh-lang');
    await r.say('Agora o site, como o cliente vê. Ao lado do WhatsApp fica o Idioma.', {
      point: [
        [p.getByRole('link', { name: /Fale pelo WhatsApp/ }).first(), 'WhatsApp'],
        [lang.locator('summary'), 'o Idioma'],
      ],
    });
    await r.click(lang.locator('summary'), 'Clique em Idioma.');
    await r.wait(300);
    await r.click(lang.getByRole('link', { name: 'English' }), 'E escolha English.');
    await r.wait(800);
    await r.say('O site inteiro passa para o inglês: o menu, os botões e as categorias.', {
      point: [
        [p.getByRole('button', { name: 'Departments' }).first(), 'o menu'],
        [p.getByRole('link', { name: /Shop screws/ }).first(), 'os botões'],
        [p.getByRole('heading', { name: 'Shop by category' }), 'as categorias'],
      ],
    });
    const depts = p.getByRole('button', { name: 'Departments' }).first();
    await r.click(depts, 'Abra o menu Departments.');
    await r.wait(900);
    const drawer = p.getByRole('dialog').filter({ hasText: 'Featured products' }).last();
    await r.say('As categorias e os produtos em destaque também aparecem em inglês.', {
      point: [
        [drawer.getByText('Nuts', { exact: true }).first(), 'As categorias'],
        [drawer.getByText('Chipboard screw', { exact: true }).first(), 'os produtos em destaque'],
      ],
    });

    // ------------------------------------------------------------ Traduções
    await r.open('/store');
    await noTourCard(r);
    const trLink = p.locator('a[href="/store/translations"]').first();
    const search = p.getByPlaceholder('Pesquisar páginas e campos').filter({ visible: true }).first();
    await r.act(
      async () => {
        await trLink.click();
        await search.waitFor({ timeout: 30_000 });
        await search.fill('Arruela lisa ZB');
        await p.waitForTimeout(1200);
      },
      'De volta ao painel, os textos em inglês ficam em Traduções. Procure pelo nome em português, como arruela lisa.',
      { target: trLink },
    );
    const table = p.getByRole('main');
    const row = table.getByRole('button', { name: 'Configurações do site · Textos do catálogo da loja' }).first();
    await r.say('Cada linha tem o português, o inglês e o estado. Nomes de produtos aparecem como Textos do catálogo da loja.', {
      point: [
        [table.getByText('Arruela lisa ZB em pacote', { exact: true }).first(), 'o português'],
        [table.getByText('Zinc-plated flat washers (packs)', { exact: true }).filter({ visible: true }).first(), 'o inglês'],
        [table.getByText('Editado', { exact: true }).filter({ visible: true }).first(), 'o estado'],
        [table.getByText('Textos do catálogo da loja').first(), 'Textos do catálogo da loja'],
      ],
    });
    await r.click(row, 'Clique na linha para abrir.');
    await r.wait(600);
    const field = p.getByRole('dialog').filter({ hasText: 'Marcar como revisada' }).last();
    await r.say('Em cima, o português. Embaixo, o inglês: corrija e clique em Salvar.', {
      point: [
        [field.getByText('Arruela lisa ZB em pacote', { exact: true }), 'o português'],
        [field.locator('textarea'), 'o inglês'],
        [field.getByRole('button', { name: 'Salvar' }), 'Salvar'],
      ],
    });
    await r.say('Se já está certo, Marcar como revisada.', {
      point: [[field.getByRole('button', { name: 'Marcar como revisada' }), 'Marcar como revisada']],
    });
    await r.say('Produto novo ou renomeado aparece em português no site em inglês. Peçam a tradução à equipe Webbuildr.', {
      point: [[field.getByText('Arruela lisa ZB em pacote', { exact: true }), 'renomeado']],
    });
    await field.getByRole('button', { name: 'Fechar' }).first().click();
    await r.wait(500);
    const filters = p.getByRole('button', { name: 'Filtros' });
    await r.click(filters, 'O botão de filtros separa o que precisa de atenção.');
    await r.wait(400);
    const menu = p.getByRole('menu').or(p.getByRole('dialog')).last();
    await r.say('Desatualizada: o português mudou depois da tradução, e o cliente ainda vê o inglês antigo.', {
      point: [[menu.getByText('Desatualizada', { exact: true }), 'Desatualizada']],
    });
    await r.say('Precisa de revisão junta essas e as traduções automáticas.', {
      point: [
        [menu.getByText('Precisa de revisão', { exact: true }), 'Precisa de revisão'],
        [menu.getByText('IA', { exact: true }), 'traduções automáticas'],
      ],
    });
    await r.say('E Faltando é texto sem inglês, que aparece em português.', {
      point: [[menu.getByText('Faltando', { exact: true }), 'Faltando']],
    });
    await p.keyboard.press('Escape');
    await r.wait(400);

    // ------------------------------------------------------------ the review bar and the editor in English
    const open = p.getByRole('button', { name: /^Abrir o site/ }).first();
    const popup = r.context.waitForEvent('page');
    await r.click(open, 'Para conferir na página, abra o site por este botão.');
    const site = await popup;
    await site.waitForLoadState('load');
    use(r, { context: r.context, page: site });
    p = site;
    const intro = site.getByRole('dialog', { name: 'Esta é a barra de revisão' });
    await intro.waitFor({ timeout: 8000 }).catch(() => {});
    if (await intro.isVisible().catch(() => false)) await intro.getByRole('button', { name: 'Agora não' }).click();
    await r.wait(600);
    const noTour = site.getByRole('button', { name: 'Ocultar o tour' });
    if (await noTour.isVisible().catch(() => false)) await noTour.click();
    await r.wait(300);
    const siteLang = site.locator('details.bh-lang');
    await r.click(siteLang.locator('summary'), 'O site abre numa aba nova. Em Idioma...');
    await r.wait(300);
    await r.click(siteLang.getByRole('link', { name: 'English' }), '...escolha English.');
    await r.wait(1000);
    const bar = site.getByRole('toolbar', { name: 'Barra de revisão' });
    await r.say('Embaixo aparece a barra de revisão. Só a equipe vê.', {
      point: [[bar, 'a barra de revisão']],
    });
    const edit = bar.getByRole('link', { name: 'Editar página' }).or(bar.getByRole('button', { name: 'Editar página' })).first();
    await r.click(edit, 'Achou alguma coisa para corrigir? Clique em Editar página.');
    await site.waitForURL(/\/edit/);
    await r.wait(4000);
    await noTourCard(r);
    const strip = site.getByRole('status').filter({ hasText: 'toque em qualquer texto' }).first();
    await r.say('O editor abre em inglês, com a faixa roxa no alto.', {
      point: [
        [site.getByRole('button', { name: /^Idioma:/ }), 'em inglês'],
        [strip, 'a faixa roxa'],
      ],
    });
    const canvas = site.frameLocator('iframe[title="Tela da página"]');
    const title = canvas.getByText('Find your screw size').first();
    await r.click(title, 'Clique no texto que quer conferir, como o título.');
    await r.wait(800);
    const card = site.getByRole('dialog', { name: /^Título em / });
    await r.say('Abre um quadro com o português em cima e o inglês embaixo.', {
      point: [
        [card.getByText('Parafusos na medida', { exact: true }), 'o português'],
        [card.locator('textarea'), 'o inglês'],
      ],
    });
    await r.type(card.locator('textarea'), 'Find the right screw size', 'Para corrigir, escreva aqui.');
    await r.click(card.getByRole('button', { name: 'Salvar' }), 'E clique em Salvar.');
    await r.wait(800);
    await r.say('O título muda na página. Para valer no site, é só publicar.', {
      point: [
        [canvas.getByText('Find the right screw size').first(), 'O título muda'],
        [site.getByRole('button', { name: 'Publicar página' }), 'publicar'],
      ],
    });
    await r.click(site.getByRole('button', { name: /^Desfazer/ }).first(), 'Aqui foi só um exemplo. Clique em Desfazer.');
    await r.wait(1500);
    await r.say('Voltou como estava. Como não publicamos, nada mudou no site.', {
      point: [[canvas.getByText('Find your screw size').first(), 'voltou como estava']],
    });

    // ------------------------------------------------------------ turning English off (pointed at, never clicked)
    await site.keyboard.press('Escape');
    const langBtn = site.getByRole('button', { name: /^Idioma:/ });
    await r.click(langBtn, 'Para desligar o inglês, clique no idioma...');
    await r.wait(300);
    await r.click(site.getByRole('menuitem', { name: 'Configurações de idiomas' }).or(site.getByRole('menuitemradio', { name: 'Configurações de idiomas' })).first(), '...e em Configurações de idiomas.');
    await r.wait(800);
    await r.click(site.getByRole('button', { name: new RegExp(`^(${EN}|Inglês \\(Austrália\\))`) }).last(), 'Abra o inglês.');
    await r.wait(700);
    const off = site.getByRole('dialog').filter({ hasText: 'Visitantes' }).last();
    await r.say('Em Visitantes, escolham Oculto e publiquem o site. O inglês sai do ar e some do seletor de idiomas.', {
      point: [
        [off.getByText('Oculto', { exact: true }).first(), 'Oculto'],
      ],
    });
    await r.say('As traduções ficam guardadas. Para voltar, escolham Publicado e publiquem.', {
      point: [[off.getByText('Publicado', { exact: true }).first(), 'Publicado']],
    });
    const remove = off.getByRole('button', { name: 'Remover' });
    await r.scroll(remove, 'Mais abaixo fica Remover.', { align: 0.6 });
    await r.say('Remover também guarda as traduções, mas Oculto é mais fácil de desfazer.', {
      point: [[remove, 'Remover']],
    });
    await r.say('Antes de desligar, conversem com a equipe Webbuildr.', {
      point: [[remove, 'desligar']],
    });
  },
});
