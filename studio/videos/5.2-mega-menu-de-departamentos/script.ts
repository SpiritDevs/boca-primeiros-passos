// 5.2 O mega menu de Departamentos. "Editar mega menu" › "Organizar menu": the 10 departments in two groups, moving
// Buchas with the tap-to-reorder chooser ("Escolha uma posição", the phone way) and putting it back with Desfazer.
// The header must end exactly as it started: the run compares it and fails otherwise.
import { defineVideo } from '../../lib/rec';
import { morePrivacy, quietTours } from '../_m1-lib/helpers';
import { clean, noDevReloads, publishDocs, siteDiff, state } from '../_m45-lib/helpers';

export default defineVideo({
  id: '5.2',
  slug: 'mega-menu-de-departamentos',
  module: 5,
  title: 'O mega menu de Departamentos',
  device: 'desktop',
  tip: 'Ponha no alto de cada grupo o que o cliente mais procura. Na Boca, parafuso vem antes de tudo.',
  async run(r) {
    const p = r.page;
    await morePrivacy(r);
    await quietTours(r);
    await noDevReloads(r);
    const g0 = (await state(r)).docs.globals;
    const before = JSON.stringify(g0.sections);
    await r.open('/store/edit');
    await clean(p);
    const side = p.getByRole('complementary').first();
    const frame = p.frameLocator('main iframe');
    await frame.locator('[data-ve-section="s_header"]').first().waitFor();
    await r.wait(600);
    await p.mouse.move(560, 28);

    await r.say('O botão Departamentos, no alto do site, abre o mega menu: a lista com os dez departamentos da Boca.', {
      point: [[frame.getByRole('button', { name: /Departamentos/ }).first(), 'Departamentos']],
    });
    await r.click(side.getByRole('button', { name: 'Editar mega menu' }), 'Para mexer nele, clique em Editar mega menu, no alto da aba Páginas.');
    const d = p.getByRole('dialog', { name: 'Editar mega menu' });
    await d.waitFor();
    await r.wait(1500);
    const organize = d.getByRole('button', { name: 'Organizar menu' });
    await r.click(organize, 'Ele abre do jeito que o cliente vê. Para arrumar a lista, clique em Organizar menu.');
    await r.wait(800);
    await p.mouse.move(700, 790);
    const list = d.getByRole('region', { name: 'Departamentos' });
    const dep = (name: string) => list.getByRole('button', { name: new RegExp(`^${name}`) }).first();
    await r.say('À esquerda ficam os departamentos, em dois grupos: Fixação, e Ferramentas e materiais.', {
      point: [
        [list.getByText('Fixação', { exact: true }), 'Fixação'],
        [list.getByText('Ferramentas e materiais', { exact: true }), 'Ferramentas e materiais'],
      ],
    });
    await r.say('Em Fixação estão Parafusos, Porcas, Arruelas, Buchas e Outros fixadores.', {
      point: [
        [dep('Parafusos'), 'Parafusos'],
        [dep('Porcas'), 'Porcas'],
        [dep('Buchas'), 'Buchas'],
        [dep('Outros fixadores'), 'Outros fixadores'],
      ],
    });
    await r.scroll(dep('Material elétrico'), 'Rolando a lista, aparece o segundo grupo.', { align: 0.55 });
    await r.say('Em Ferramentas e materiais estão as ferramentas elétricas e manuais, Brocas, Ferragens e Material elétrico.', {
      point: [
        [dep('Ferramentas elétricas'), 'ferramentas elétricas'],
        [dep('Brocas'), 'Brocas'],
        [dep('Ferragens'), 'Ferragens'],
        [dep('Material elétrico'), 'Material elétrico'],
      ],
    });
    await r.say('O ícone de corrente marca um link direto: o departamento leva direto para a página, sem submenu.', {
      point: [[list.getByRole('img', { name: 'Link direto' }).first(), 'ícone de corrente']],
    });

    // Reorder with the position chooser (the phone way), then undo
    await r.scroll(dep('Parafusos'), 'Agora, mudar a ordem.', { align: 0.3 });
    const grip = list.getByRole('button', { name: 'Mover Buchas' });
    await r.say('No computador, dá para arrastar pela alça de pontinhos. Mas tem um jeito mais fácil, que é o do celular: tocar na alça.', {
      point: [[grip, 'alça de pontinhos']],
    });
    await r.click(grip, 'Toque na alça de Buchas.');
    await r.wait(500);
    const chooser = p.getByRole('dialog').filter({ hasText: 'Escolha uma posição' }).last();
    await r.say('Aparece Escolha uma posição, com a lista numerada. Buchas está na posição quatro.', {
      point: [
        [chooser.getByText('Escolha uma posição'), 'Escolha uma posição'],
        [chooser.getByRole('button', { name: '4 Buchas' }), 'posição quatro'],
      ],
    });
    await r.click(chooser.getByRole('button', { name: '3 Arruelas' }), 'Toque na posição três, e Buchas sobe para antes de Arruelas.');
    await r.wait(600);
    await p.mouse.move(700, 790);
    await r.say('Pronto, Buchas subiu. No site, o mega menu mostra a ordem nova depois de publicar.', {
      point: [
        [dep('Buchas'), 'Buchas subiu'],
        [dep('Arruelas'), 'ordem nova'],
      ],
    });
    const undo = d.getByRole('button', { name: 'Desfazer' }).first();
    await r.click(undo, 'Mas a ordem de antes estava boa. Para voltar, clique em Desfazer, aqui no alto.');
    await r.wait(700);
    await p.mouse.move(700, 790);
    await r.say('Voltou ao que era: primeiro Arruelas, depois Buchas.', {
      point: [
        [dep('Arruelas'), 'Arruelas'],
        [dep('Buchas'), 'Buchas'],
      ],
    });
    await r.say('E o botão Prévia mostra o menu como o cliente vai ver, no computador ou no celular.', {
      point: [
        [d.getByRole('button', { name: 'Prévia' }), 'Prévia'],
        [d.getByRole('button', { name: 'Visualização no celular' }), 'no celular'],
      ],
    });
    const close = d.getByRole('button', { name: 'Fechar' }).last();
    await r.act(
      async () => {
        await close.click();
        await p.waitForTimeout(800);
        await p.mouse.move(560, 28);
      },
      'Lembre: mudanças no mega menu só aparecem no site depois de publicar. No próximo vídeo, a gente monta o submenu de um departamento.',
      { target: close },
    );

    // The header must be exactly as before. If its draft now only differs from the live one by its revision, publish
    // it again (same content) so nobody sees a pending change, but only when the site settings match the live ones.
    const g1 = (await state(r)).docs.globals;
    if (JSON.stringify(g1.sections) !== before) throw new Error('The mega menu changed during the take');
    if (g0.rev === g0.publishedRev && g1.rev !== g1.publishedRev) {
      const diff = await siteDiff(r);
      if (diff && !diff.length) await publishDocs(r, ['globals']);
      else process.stdout.write('    ! globals left with a new revision (same content); site settings differ, not publishing\n');
    }
  },
});
