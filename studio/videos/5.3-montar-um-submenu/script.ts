// 5.3 Montar um submenu: categorias, produtos em destaque e banner. "Editar mega menu" › "Organizar menu" ›
// Ferragens (a direct link): "Monte seu submenu", "Adicionar uma categoria" (Preencher com, Ferragens and Drywall
// collections), featured products linked to the Ferragens collection, a banner, then "Editar na página" to see it as
// the customer does. Nothing is published: off camera the header goes back to the published one (the run checks it).
import { readFileSync } from 'node:fs';
import { defineVideo, type Rec } from '../../lib/rec';
import { morePrivacy, quietTours } from '../_m1-lib/helpers';
import { clean, ops, publishDocs, siteDiff, state } from '../_m45-lib/helpers';

/** The header as published when this video was planned (16/12): the menu must end exactly like this. */
const START = '/Users/coreybaines/wb-tut/m53/snap-start.json';
const BANNER_TITLE = 'Kits para suporte de TV';

function published() {
  const g = JSON.parse(readFileSync(START, 'utf8')).globals;
  return { sections: g.sections as any[], departments: g.sections.find((s: any) => s.id === 's_header').data.departments };
}

/** Put the mega menu's departments back to the published ones. Off camera. */
async function restoreMenu(r: Rec) {
  const want = published().departments;
  const g = (await state(r)).docs.globals;
  const now = g.sections.find((s: any) => s.id === 's_header').data.departments;
  if (JSON.stringify(now) !== JSON.stringify(want))
    await ops(r, [{ op: 'section.set', docId: 'globals', sectionId: 's_header', path: 'departments', value: want }]);
}

/** The local builder is a Vite dev server, and other people edit its files while we film: each change reloads the
 * editor and closes the mega menu mid-take. Keep Vite's reload socket (ws://host/?token=…) open but silent in this
 * browser only. The editor's own live sync (/admin/ws…) is untouched. */
export async function noDevReloads(r: Rec) {
  const port = new URL(r.cfg.adminBase).port;
  await r.context.routeWebSocket((u) => u.port === port && !u.pathname.startsWith('/admin'), () => {});
}

export default defineVideo({
  id: '5.3',
  slug: 'montar-um-submenu',
  module: 5,
  title: 'Montar um submenu: categorias, produtos em destaque e banner',
  device: 'desktop',
  tip: 'Use o banner para o que está saindo bem no balcão e troque quando mudar a época. Banner parado há meses, o cliente nem vê mais.',
  async run(r) {
    const p = r.page;
    await morePrivacy(r);
    await quietTours(r);
    await noDevReloads(r);
    await restoreMenu(r);
    await r.open('/store/edit');
    await clean(p);
    const side = p.getByRole('complementary').first();
    const frame = p.frameLocator('main iframe');
    await frame.locator('[data-ve-section="s_header"]').first().waitFor();
    await r.wait(600);
    await p.mouse.move(560, 28);

    await r.say('Marcelo, Roberta: neste vídeo vocês vão montar o submenu de um departamento, com categorias, produtos em destaque e um banner.', {
      point: [[frame.getByRole('button', { name: /Departamentos/ }).first(), 'submenu de um departamento']],
    });
    await r.click(side.getByRole('button', { name: 'Editar mega menu' }), 'Clique em Editar mega menu, no alto da aba Páginas.');
    const d = p.getByRole('dialog', { name: 'Editar mega menu' });
    await d.waitFor();
    await d.frameLocator('iframe').getByRole('dialog', { name: /Departamentos/ }).waitFor({ timeout: 20_000 });
    await r.wait(1200);
    await r.click(d.getByRole('button', { name: 'Organizar menu' }), 'O exemplo de hoje é Ferragens. Para montar o submenu, clique em Organizar menu.');
    await r.wait(800);
    await p.mouse.move(700, 790);
    const list = d.getByRole('region', { name: 'Departamentos' });
    const dep = (name: string) => list.getByRole('button', { name: new RegExp(`^${name}`) }).first();
    await r.scroll(dep('Ferragens'), 'Desça a lista até Ferragens.', { align: 0.6 });
    await r.say('Repare no ícone de corrente. Ele marca um link direto: o cliente clica em Ferragens e vai direto para a página, sem submenu.', {
      point: [
        [dep('Ferragens').getByRole('img', { name: 'Link direto' }), 'ícone de corrente'],
        [dep('Ferragens'), 'clica em Ferragens'],
      ],
    });
    // Selecting a department also opens its "Editar departamento" sheet, whose photo field is still labelled in
    // English ("Product photo"); this video doesn't need it, so it is closed in the same step.
    await r.act(
      async () => {
        await dep('Ferragens').click();
        const sheet = p.getByRole('complementary', { name: 'Editar departamento' });
        await sheet.waitFor();
        await sheet.getByRole('button', { name: 'Fechar detalhes' }).click();
        await sheet.waitFor({ state: 'hidden' });
        await p.waitForTimeout(400);
      },
      'Clique em Ferragens.',
      { target: dep('Ferragens') },
    );
    await r.wait(600);
    const reg = d.getByRole('region', { name: 'Ferragens' });
    await r.say('Do lado aparece Monte seu submenu. Enquanto ele estiver vazio, Ferragens continua levando direto para a página.', {
      point: [
        [reg.getByRole('heading', { name: 'Monte seu submenu' }), 'Monte seu submenu'],
        [reg.getByText(/abre o link diretamente/), 'continua levando direto'],
      ],
    });
    await r.say('Dá para pôr três coisas: categorias, produtos em destaque e um banner. Vamos começar pelas categorias.', {
      point: [
        [reg.getByRole('button', { name: 'Adicionar uma categoria' }), 'categorias'],
        [reg.getByRole('button', { name: 'Destacar um produto' }), 'produtos em destaque'],
        [reg.getByRole('button', { name: 'Adicionar um banner' }), 'um banner'],
      ],
    });

    // Categories
    await r.click(reg.getByRole('button', { name: 'Adicionar uma categoria' }), 'Clique em Adicionar uma categoria.');
    await r.wait(600);
    const cats = p.getByRole('complementary', { name: 'Categorias' });
    await r.say('À direita aparecem as categorias e as coleções da loja. Cada categoria mostra quantos produtos tem.', {
      point: [
        [cats.getByRole('button', { name: /^Parafusos \d+ produtos/ }), 'as categorias'],
        [cats.getByRole('button', { name: 'Ferragens Coleção' }), 'as coleções'],
        [cats.getByRole('button', { name: /^Parafusos \d+ produtos/ }).getByText(/produtos/), 'quantos produtos'],
      ],
    });
    await r.click(cats.getByRole('combobox', { name: 'Preencher com' }), 'No alto fica Preencher com. Clique nele para ver as opções.');
    await r.wait(400);
    await r.say('A lista pode se encher sozinha: com os departamentos da loja, as categorias de Parafusos, as coleções ou as marcas.', {
      point: [
        [p.getByRole('option', { name: 'Departamentos da loja' }), 'departamentos da loja'],
        [p.getByRole('option', { name: 'Categorias em Parafusos' }), 'categorias de Parafusos'],
        [p.getByRole('option', { name: 'Coleções de produtos' }), 'as coleções'],
        [p.getByRole('option', { name: 'Marcas' }), 'as marcas'],
      ],
    });
    await r.say('Assim, quando você cria uma categoria nova na loja, ela entra no menu sem você mexer aqui.', {
      point: [[p.getByRole('option', { name: 'Departamentos da loja' }), 'categoria nova']],
    });
    await r.act(
      async () => {
        await p.keyboard.press('Escape');
        await p.waitForTimeout(500);
        await p.mouse.move(1200, 790);
      },
      'Para Ferragens, a gente escolhe à mão. Aperte Esc.',
    );
    await r.click(cats.getByRole('button', { name: 'Ferragens Coleção' }), 'Escolha a coleção Ferragens.');
    await r.wait(700);
    await p.mouse.move(700, 790);
    await r.say('Ferragens entrou em Categorias. E na lista a corrente virou uma setinha: agora o departamento abre um submenu.', {
      point: [
        [reg.getByRole('button', { name: 'Ferragens', exact: true }), 'entrou em Categorias'],
        [dep('Ferragens'), 'virou uma setinha'],
      ],
    });
    await r.click(reg.getByRole('button', { name: 'Adicionar', exact: true }), 'Para pôr mais uma, clique em Adicionar, ao lado de Categorias.');
    await r.wait(600);
    await r.type(cats.getByRole('textbox', { name: 'Buscar categorias' }), 'drywall', 'Busque por drywall.');
    await r.click(
      cats.getByRole('button', { name: 'Drywall Coleção' }),
      'Quem vai pendurar uma TV na parede de drywall também precisa das buchas certas. Escolha Drywall.',
    );
    await r.wait(700);
    await p.mouse.move(700, 790);

    // Featured products, linked to a collection
    await r.click(reg.getByRole('button', { name: 'Adicionar produto' }), 'Agora, os produtos em destaque. Clique em Adicionar produto.');
    const pick = p.getByRole('dialog', { name: 'Escolher produtos' });
    await pick.waitFor();
    await r.wait(600);
    await r.click(pick.getByRole('button', { name: /^Coleções/ }), 'Clique em Coleções.');
    await r.wait(600);
    await r.say('Dá para marcar produto por produto, mas com uma coleção é mais prático: os destaques se atualizam sozinhos quando a coleção muda.', {
      point: [[pick.getByText(/atualizar estes produtos automaticamente/), 'se atualizam sozinhos']],
    });
    await r.click(pick.getByRole('button', { name: /^Ferragens \d+ em estoque/ }), 'Escolha Ferragens.');
    await r.wait(800);
    await r.say('Embaixo aparecem os produtos que vão para o menu: até três, e só os que estão em estoque.', {
      point: [
        [pick.getByRole('listitem').first(), 'os produtos'],
        [pick.getByRole('combobox', { name: 'Mostrar até' }), 'até três'],
        [pick.getByRole('button', { name: 'Só em estoque' }), 'só os que estão em estoque'],
      ],
    });
    await r.click(pick.getByRole('button', { name: 'Usar coleção' }), 'Clique em Usar coleção.');
    await r.wait(1000);
    await p.mouse.move(700, 790);
    await r.say('Os três parafusos de máquina da coleção apareceram em Produtos em destaque.', {
      point: [
        [reg.getByRole('heading', { name: 'Produtos em destaque' }), 'Produtos em destaque'],
        [reg.getByRole('button', { name: /^Parafuso de máquina/ }).first(), 'parafusos de máquina'],
      ],
    });

    // The banner
    await r.click(reg.getByRole('button', { name: 'Adicionar banner' }), 'Falta o banner, a faixa grande no alto do submenu. Clique em Adicionar banner.');
    await r.wait(600);
    const sh = p.getByRole('complementary', { name: 'Editar banner' });
    await r.click(sh.getByRole('button', { name: /^Destino/ }), 'Comece pelo destino, que é para onde o banner leva. Clique em Destino.');
    await r.wait(600);
    const linkPop = p.getByRole('dialog').filter({ has: p.getByRole('searchbox', { name: /Pesquisar páginas/ }) }).last();
    await r.click(linkPop.getByRole('option', { name: /^Ferragens \/ferragens/ }), 'Escolha a página Ferragens.');
    await r.wait(600);
    await p.mouse.move(1200, 700);
    await r.click(sh.getByRole('button', { name: /Sem imagem/ }), 'Agora a foto. Em Imagem do banner, clique em Escolher.', {
      point: [[sh.getByText('Imagem do banner', { exact: true }), 'Imagem do banner']],
    });
    await r.wait(800);
    const imgPop = p.getByRole('dialog').filter({ has: p.getByRole('searchbox', { name: 'Pesquisar imagens' }) }).last();
    const photo = imgPop.getByRole('button', { name: 'mf-0c76b5372d.webp' });
    await r.scroll(photo, 'A biblioteca de fotos abre aqui. Role até a foto do kit de parafusos.', { align: 0.4 });
    await r.click(photo, 'Clique na foto.');
    await r.wait(800);
    const imgSheet = p.getByRole('dialog').filter({ has: p.getByRole('textbox', { name: /Texto alternativo/ }) }).last();
    await r.type(
      imgSheet.getByRole('textbox', { name: /Texto alternativo/ }),
      'Kit de parafusos para suporte de TV',
      'Em Texto alternativo, descreva a foto em poucas palavras. Ajuda o Google e quem usa leitor de tela.',
    );
    await r.act(
      async () => {
        await p.keyboard.press('Escape');
        await p.waitForTimeout(600);
        await p.mouse.move(1200, 700);
      },
      'Aperte Esc para fechar.',
    );
    await r.type(sh.getByRole('textbox', { name: 'Adicionar título do banner' }), BANNER_TITLE, 'Em Título do banner, escreva a chamada.');
    await r.type(sh.getByRole('textbox', { name: 'Adicionar texto do botão' }), 'Ver ferragens', 'E em Texto do botão, o que o botão diz.');
    await p.mouse.move(1200, 700);
    await r.say('O banner já aparece no submenu, com a foto, a chamada e o botão.', {
      point: [[reg.getByText(BANNER_TITLE).first(), 'o banner']],
    });
    await r.click(sh.getByRole('button', { name: 'Concluído' }), 'Clique em Concluído.');
    await r.wait(600);

    // As the customer sees it
    await r.click(d.getByRole('button', { name: 'Editar na página' }), 'Para ver como o cliente vê, clique em Editar na página, no alto.');
    const pf = d.frameLocator('iframe');
    await pf.getByRole('heading', { name: 'Produtos em destaque' }).waitFor({ timeout: 20_000 });
    await r.wait(1200);
    await p.mouse.move(700, 790);
    await r.say('Pronto: Ferragens agora abre um submenu, com o banner, os produtos em destaque e as categorias.', {
      point: [
        [pf.getByRole('link', { name: new RegExp(BANNER_TITLE) }).first(), 'o banner'],
        [pf.getByRole('heading', { name: 'Produtos em destaque' }), 'os produtos em destaque'],
        [pf.getByRole('heading', { name: 'Categorias' }), 'as categorias'],
      ],
    });
    const close = d.getByRole('button', { name: 'Fechar' }).last();
    await r.act(
      async () => {
        await close.click();
        await p.waitForTimeout(800);
        await p.mouse.move(560, 28);
      },
      'Lembre: o submenu só aparece no site depois de publicar. No próximo vídeo, os atalhos de categorias da página inicial.',
      { target: close },
    );

    // Off camera: the menu goes back to the published one, and the run checks it.
    await restoreMenu(r);
    const g1 = (await state(r)).docs.globals;
    if (JSON.stringify(g1.sections) !== JSON.stringify(published().sections)) throw new Error('The header differs from the published one after the take');
    if (g1.rev !== g1.publishedRev) {
      const diff = await siteDiff(r);
      if (diff && !diff.length) await publishDocs(r, ['globals']);
      else process.stdout.write('    ! globals left with a new revision (same content); site settings differ, not publishing\n');
    }
  },
});
