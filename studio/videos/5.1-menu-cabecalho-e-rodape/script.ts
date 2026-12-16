// 5.1 O menu principal, o cabeçalho e o rodapé. Read-only tour of the header (quick links panel "Editar links do
// cabeçalho"), the footer links and what the page list does on Boca's theme. Nothing is changed; the run checks the
// header/footer doc is the same at the end.
import { defineVideo } from '../../lib/rec';
import { morePrivacy, quietTours } from '../_m1-lib/helpers';
import { clean, state } from '../_m45-lib/helpers';

export default defineVideo({
  id: '5.1',
  slug: 'menu-cabecalho-e-rodape',
  module: 5,
  title: 'O menu principal, o cabeçalho e o rodapé',
  device: 'desktop',
  tip: 'Use os atalhos do cabeçalho para o que mais sai no balcão. Se parafuso sextavado é o campeão de pedidos, ele merece um atalho.',
  async run(r) {
    const p = r.page;
    await morePrivacy(r);
    await quietTours(r);
    const before = JSON.stringify((await state(r)).docs.globals.sections);
    await r.open('/store/edit');
    await clean(p);
    const side = p.getByRole('complementary').first();
    const frame = p.frameLocator('main iframe');
    const header = frame.locator('[data-ve-section="s_header"]').first();
    await header.waitFor();
    await r.wait(600);
    await p.mouse.move(560, 28);

    await r.say('Marcelo, Roberta: o alto do site, o cabeçalho, aparece igual em todas as páginas. Neste vídeo, a gente vê o que tem nele e no rodapé.', {
      point: [[header, 'o cabeçalho']],
    });
    await r.say('Em cima ficam a busca, a escolha da loja e o carrinho de orçamento.', {
      point: [
        [frame.getByRole('link', { name: /Buscar produtos/ }).first(), 'a busca'],
        [frame.getByText('Minha loja').first(), 'a escolha da loja'],
        [frame.locator('.bh-cart').first(), 'o carrinho'],
      ],
    });
    await r.say('Na faixa de baixo vêm o menu Departamentos, os atalhos e o botão Fale pelo WhatsApp.', {
      point: [
        [frame.getByRole('button', { name: /Departamentos/ }).first(), 'menu Departamentos'],
        [frame.getByRole('link', { name: 'Parafusos', exact: true }).first(), 'os atalhos'],
        [frame.getByRole('link', { name: /Fale pelo WhatsApp/ }).first(), 'Fale pelo WhatsApp'],
      ],
    });
    await r.say('O menu Departamentos tem um vídeo só para ele, o próximo. Agora, os atalhos.', {
      point: [[frame.getByRole('button', { name: /Departamentos/ }).first(), 'menu Departamentos']],
    });
    const quick = frame.getByRole('link', { name: 'Ferramentas elétricas', exact: true }).first();
    await r.click(quick, 'Clique num atalho, por exemplo Ferramentas elétricas.');
    await r.wait(500);
    const editBtn = p.getByRole('button', { name: 'Editar', exact: true }).last();
    await r.say('Aparecem dois botões: Ir para, que abre a página do atalho, e Editar.', {
      point: [
        [p.getByRole('button', { name: /^Ir para/ }).last(), 'Ir para'],
        [editBtn, 'Editar'],
      ],
    });
    await r.click(editBtn, 'Clique em Editar.');
    await r.wait(700);
    const panel = p.getByRole('dialog', { name: 'Editar links do cabeçalho' });
    await panel.waitFor();
    await p.mouse.move(560, 28);
    await r.say('Este é o painel Editar links do cabeçalho. À esquerda ficam os cinco atalhos, na ordem em que aparecem no site.', {
      point: [
        [panel.getByRole('heading', { name: 'Editar links do cabeçalho' }), 'Editar links do cabeçalho'],
        [panel.getByRole('button', { name: 'Parafusos', exact: true }), 'os cinco atalhos'],
        [panel.getByRole('button', { name: 'Material elétrico', exact: true }), 'na ordem'],
      ],
    });
    await r.say('À direita, o atalho escolhido: o nome que aparece no site e o Destino, a página para onde ele leva.', {
      point: [
        [panel.getByRole('textbox', { name: 'Rótulo' }), 'o nome'],
        [panel.getByRole('button', { name: /^Destino/ }), 'o Destino'],
      ],
    });
    await r.say('Para mudar a ordem, arraste pela alça de pontinhos. Adicionar link cria um atalho novo, e Copiar um departamento traz um pronto do mega menu.', {
      point: [
        [panel.getByRole('button', { name: 'Mover Ferragens' }), 'alça de pontinhos'],
        [panel.getByRole('button', { name: 'Adicionar link' }), 'Adicionar link'],
        [panel.getByRole('combobox'), 'Copiar um departamento'],
      ],
    });
    await r.say('E repare no aviso: mudanças no menu só aparecem no site depois de publicar.', {
      point: [[panel.getByText('Publique o site para exibir as mudanças no menu.'), 'depois de publicar']],
    });
    const done = panel.getByRole('button', { name: 'Concluído' });
    await r.act(
      async () => {
        await done.click();
        await p.waitForTimeout(700);
        await p.keyboard.press('Escape');
        await p.waitForTimeout(300);
        await p.mouse.move(560, 28);
      },
      'Hoje não vamos mudar nada. Clique em Concluído.',
      { target: done },
    );

    // The footer
    const footer = frame.locator('[data-ve-section="s_footer"]').first();
    await r.act(
      async () => {
        await footer.evaluate((el) => el.scrollIntoView({ block: 'end' }));
        await p.waitForTimeout(900);
      },
      'Agora, o rodapé, lá no pé da página.',
      { target: footer, press: false },
    );
    const fl = (name: string) => footer.getByRole('link', { name, exact: true }).first();
    await r.say('Ele também é igual em todas as páginas: o catálogo, os horários e contatos, as políticas da loja e o contato.', {
      point: [
        [fl('Ver catálogo'), 'o catálogo'],
        [fl('Horários e contatos'), 'horários e contatos'],
        [fl('Trocas'), 'as políticas'],
        [fl('Contato'), 'o contato'],
      ],
    });
    await r.say('Para trocar o nome ou o destino de um link do rodapé, clique nele, como no vídeo de botões e links.', {
      point: [[fl('Trocas'), 'clique nele']],
    });
    await r.say('E a lista de páginas, à esquerda? No site da Boca, a ordem dela não muda o que o cliente vê. Ele navega pelos atalhos, pelo mega menu e pelo rodapé.', {
      point: [
        [side.getByText('Navegação principal', { exact: true }), 'a lista de páginas'],
        [fl('Departamentos'), 'pelo rodapé'],
      ],
    });
    await r.say('No próximo vídeo, o mega menu de Departamentos, com os dez departamentos da Boca.', {
      point: [[side.getByRole('button', { name: 'Editar mega menu' }), 'mega menu']],
    });

    const after = JSON.stringify((await state(r)).docs.globals.sections);
    if (before !== after) throw new Error('The header or footer changed during the take');
  },
});
