// 5.4 Atalhos de categorias na página inicial. The home page "Compre por categoria" shortcuts: section toolbar
// "Editar" opens "Editar categorias"; items, reorder with the position chooser and back, the layout options.
// The home page must end exactly as it started: the run compares it and fails otherwise.
import { defineVideo } from '../../lib/rec';
import { morePrivacy, quietTours } from '../_m1-lib/helpers';
import { clean, publishDocs, siteDiff, state } from '../_m45-lib/helpers';

export default defineVideo({
  id: '5.4',
  slug: 'atalhos-de-categorias',
  module: 5,
  title: 'Atalhos de categorias na página inicial',
  device: 'desktop',
  tip: 'Na página inicial, deixe na frente as categorias que mais vendem no balcão. No celular só aparecem três de cada vez, então as primeiras contam mais.',
  async run(r) {
    const p = r.page;
    await morePrivacy(r);
    await quietTours(r);
    const h0 = (await state(r)).docs.p_home;
    const before = JSON.stringify(h0.sections);
    await r.open('/store/edit');
    await clean(p);
    const frame = p.frameLocator('main iframe');
    const sec = frame.locator('[data-ve-section="s_aisles"]');
    await sec.waitFor();
    await sec.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await r.wait(800);
    await p.mouse.move(560, 28);
    const card = (name: string) => sec.getByText(name, { exact: true }).first();

    await r.say('Na página inicial, a seção Compre por categoria leva o cliente direto para as categorias da loja.', {
      point: [
        [sec.locator('.bo-title').first(), 'Compre por categoria'],
        [card('Parafusos'), 'categorias da loja'],
      ],
    });
    await r.say('São nove atalhos: Parafusos, Porcas, Arruelas, até Elétrica.', {
      point: [
        [card('Parafusos'), 'Parafusos'],
        [card('Porcas'), 'Porcas'],
        [card('Arruelas'), 'Arruelas'],
        [card('Elétrica'), 'Elétrica'],
      ],
    });
    await r.click(sec.locator('.bo-title').first(), 'Clique no título da seção para selecioná-la.', { at: 0.6 });
    await r.wait(500);
    await clean(p);
    const edit = p.getByRole('button', { name: 'Editar', exact: true }).first();
    await r.click(edit, 'Na barra da seção, clique em Editar.');
    const dlg = p.getByRole('dialog').filter({ hasText: 'Sincronizar com o mega menu' }).last();
    await dlg.waitFor();
    await r.wait(800);
    await p.mouse.move(700, 790);
    const row = (name: string) => dlg.getByRole('button', { name: new RegExp(`^${name}`) }).first();
    await r.say('Abre o painel dos atalhos. Em cima fica a prévia, e embaixo, à esquerda, a lista com os nove itens.', {
      point: [
        [dlg.getByText('Compre por categoria').first(), 'a prévia'],
        [row('Parafusos'), 'a lista'],
      ],
    });
    await r.say('Cada item mostra a foto, o nome e quantos produtos a categoria tem. Máquinas é um link personalizado, que leva para uma página.', {
      point: [
        [row('Parafusos'), 'a foto, o nome'],
        [dlg.getByText('38 produtos').first(), 'quantos produtos'],
        [dlg.getByText('Link personalizado').first(), 'link personalizado'],
      ],
    });
    await r.say('Uma coisa importante: mudar um atalho aqui muda só o atalho. A categoria da loja continua igual.', {
      point: [[row('Porcas'), 'só o atalho']],
    });

    // Reorder with the chooser, then back
    const grip = dlg.getByRole('button', { name: 'Mover Buchas' });
    await r.say('Para mudar a ordem, arraste pela alça ou toque nela, como diz a dica embaixo da lista.', {
      point: [
        [grip, 'pela alça'],
        [dlg.getByText(/toque na alça para escolher uma posição/).first(), 'a dica'],
      ],
    });
    await r.click(grip, 'Toque na alça de Buchas.');
    await r.wait(500);
    const chooser = () => p.getByRole('dialog').filter({ hasText: 'Escolha uma posição' }).last();
    await r.click(chooser().getByRole('button', { name: /^2 / }), 'Escolha a posição dois, logo depois de Parafusos.');
    await r.wait(700);
    await p.mouse.move(700, 790);
    await r.say('Na prévia, Buchas já aparece em segundo lugar.', {
      point: [[dlg.getByText('Buchas', { exact: true }).first(), 'Buchas']],
    });
    await r.click(grip, 'Para voltar, toque de novo na alça de Buchas.');
    await r.wait(500);
    await r.click(chooser().getByRole('button', { name: /^4 / }), 'E escolha a posição quatro, onde ela estava.');
    await r.wait(700);
    await p.mouse.move(700, 790);
    await r.say('Pronto, a ordem voltou: Parafusos, Porcas, Arruelas e Buchas.', {
      point: [
        [row('Parafusos'), 'Parafusos'],
        [row('Porcas'), 'Porcas'],
        [row('Arruelas'), 'Arruelas'],
        [row('Buchas'), 'Buchas'],
      ],
    });

    // Layout
    await r.say('À direita fica o Layout: o estilo da imagem, carrossel ou grade, e quantos itens por linha no computador e no celular.', {
      point: [
        [dlg.getByText('Estilo da imagem').first(), 'estilo da imagem'],
        [dlg.getByText('Carrossel', { exact: true }).first(), 'carrossel'],
        [dlg.getByText('Grade', { exact: true }).first(), 'grade'],
        [dlg.getByText('Itens por linha').first(), 'itens por linha'],
      ],
    });
    await r.say('E Sincronizar com o mega menu faz os atalhos seguirem os departamentos do mega menu. Aqui ele fica desligado.', {
      point: [[dlg.getByText('Sincronizar com o mega menu').first(), 'Sincronizar com o mega menu']],
    });
    const done = dlg.getByRole('button', { name: 'Concluído' });
    await r.act(
      async () => {
        await done.click();
        await p.waitForTimeout(800);
        await p.mouse.move(560, 28);
      },
      'Clique em Concluído. Quando mudar algo de verdade, publique a página para o atalho mudar no site.',
      { target: done },
    );

    const h1 = (await state(r)).docs.p_home;
    if (JSON.stringify(h1.sections) !== before) throw new Error('The home page changed during the take');
    if (h0.rev === h0.publishedRev && h1.rev !== h1.publishedRev) {
      const diff = await siteDiff(r);
      if (diff && !diff.length) await publishDocs(r, ['p_home']);
      else process.stdout.write('    ! home left with a new revision (same content); site settings differ, not publishing\n');
    }
  },
});
