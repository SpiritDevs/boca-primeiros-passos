// 4.1 Criar uma página nova. Creates the example page "Promoções de fim de ano" under Ofertas and keeps it for 4.2
// and 4.3 (4.3 deletes it). Each take starts by removing the page from an earlier take.
import { defineVideo } from '../../lib/rec';
import { morePrivacy, quietTours } from '../_m1-lib/helpers';
import { clean, EXAMPLE_TITLE, noDevReloads, removeExample } from '../_m45-lib/helpers';

export default defineVideo({
  id: '4.1',
  slug: 'criar-uma-pagina-nova',
  module: 4,
  title: 'Criar uma página nova',
  device: 'desktop',
  tip: 'Dê às páginas nomes curtos, do jeito que o cliente fala no balcão: Promoções, Parafusos inox, Trocas. O endereço sai do nome.',
  async run(r) {
    const p = r.page;
    await morePrivacy(r);
    await quietTours(r);
    await noDevReloads(r);
    await removeExample(r);
    await r.open('/store/edit');
    await clean(p);
    const side = p.getByRole('complementary').first();
    const frame = p.frameLocator('main iframe');
    await side.getByRole('button', { name: 'Ofertas', exact: true }).waitFor();
    await frame.locator('section').first().waitFor();
    await p.mouse.move(560, 28);

    await r.say('Marcelo, Roberta: neste vídeo vocês vão criar uma página nova no site. O exemplo é uma página de promoções de fim de ano.', {
      point: [[p.getByRole('tab', { name: 'Páginas' }), 'página nova']],
    });
    await r.say('As páginas ficam aqui, na aba Páginas, em dois grupos: Navegação principal e Sem link.', {
      point: [
        [p.getByRole('tab', { name: 'Páginas' }), 'aba Páginas'],
        [side.getByText('Navegação principal', { exact: true }), 'Navegação principal'],
        [side.getByText('Sem link', { exact: true }), 'Sem link'],
      ],
    });
    await r.say('Na Navegação principal estão as páginas dos departamentos, como Ferragens e Drywall. Em Sem link ficam as outras, como Contato e Sobre nós.', {
      point: [
        [side.getByRole('button', { name: 'Ferragens', exact: true }), 'Ferragens'],
        [side.getByRole('button', { name: 'Drywall', exact: true }), 'Drywall'],
        [side.getByRole('button', { name: 'Contato', exact: true }), 'Contato'],
        [side.getByRole('button', { name: 'Sobre nós', exact: true }), 'Sobre nós'],
      ],
    });
    await r.say('No site da Boca, o grupo não muda o menu do alto. O menu de Departamentos e os atalhos são montados à parte, e o módulo de menus mostra como.', {
      point: [
        [frame.getByRole('button', { name: /Departamentos/ }).first(), 'menu de Departamentos'],
        [frame.getByRole('link', { name: 'Ferramentas elétricas', exact: true }).first(), 'os atalhos'],
      ],
    });

    // The quick way: the + on a group
    const plus = side.getByRole('button', { name: 'Adicionar página em sem link' });
    await r.click(plus, 'O jeito mais rápido de criar é o sinal de mais, ao lado do grupo. Clique no mais de Sem link.');
    await r.wait(400);
    const name = side.getByPlaceholder('Nome da página');
    await r.type(name, EXAMPLE_TITLE, 'Digite o nome da página.');
    await r.say('Se você apertar Enter, sai uma página em branco. E Layout ou link abre mais opções.', {
      point: [
        [side.getByText('página em branco', { exact: true }), 'Enter'],
        [side.getByRole('button', { name: /Layout ou link/ }), 'Layout ou link'],
      ],
    });
    await r.act(
      async () => {
        await p.keyboard.press('Escape');
        await p.waitForTimeout(600);
        await p.mouse.move(560, 28);
      },
      'Mas esta página combina mais dentro de Ofertas. Então aperte Esc para desistir daqui.',
    );

    // A subpage of Ofertas
    const dots = side.getByRole('button', { name: 'Opções de Ofertas' });
    await r.click(dots, 'Clique nos três pontinhos ao lado de Ofertas.', {
      point: [[side.getByRole('button', { name: 'Ofertas', exact: true }), 'Ofertas']],
    });
    await r.wait(300);
    await r.click(p.getByRole('menuitem', { name: 'Adicionar subpágina' }), 'Escolha Adicionar subpágina.');
    const d = p.getByRole('dialog', { name: 'Nova subpágina' });
    await d.waitFor();
    await r.wait(400);
    await r.type(d.getByRole('textbox', { name: /Título da página/ }), EXAMPLE_TITLE, 'Digite o título da página.');
    await r.say('Logo embaixo aparece o endereço. E em Fica abaixo de está Ofertas: a página nova vai ficar dentro dela.', {
      point: [
        [d.getByText(/Endereço: \/ofertas\//), 'o endereço'],
        [d.getByText('Fica abaixo de', { exact: true }), 'Fica abaixo de'],
        [d.getByText('Ofertas', { exact: true }), 'dentro dela'],
      ],
    });
    await r.say('Agora, o tipo. Página em branco começa vazia. A partir de um layout já vem com seções prontas. E Link é só um item de menu, que leva a outro lugar.', {
      point: [
        [d.getByRole('radio', { name: /Página em branco/ }), 'Página em branco'],
        [d.getByRole('radio', { name: /A partir de um layout/ }), 'A partir de um layout'],
        [d.getByRole('radio', { name: /^Link/ }), 'E Link'],
      ],
    });
    await r.say('Vamos de Página em branco. E repare no aviso: ela começa como rascunho, e ninguém vê até você publicar.', {
      point: [
        [d.getByRole('radio', { name: /Página em branco/ }), 'Página em branco'],
        [d.getByText(/Começa como rascunho/), 'começa como rascunho'],
      ],
    });
    const create = d.getByRole('button', { name: 'Criar página' });
    await r.act(
      async () => {
        await create.click();
        await p.getByText(/ainda não publicado/).first().waitFor({ timeout: 15_000 });
        await p.waitForTimeout(1200);
        await clean(p);
        await p.mouse.move(560, 28);
      },
      'Clique em Criar página.',
      { target: create },
    );

    const row = side.getByRole('button', { name: new RegExp(EXAMPLE_TITLE.slice(0, 12)) }).first();
    await r.say('Pronto. A página nova aparece dentro de Ofertas, com a etiqueta Rascunho.', {
      point: [
        [side.getByRole('button', { name: 'Ofertas', exact: true }), 'dentro de Ofertas'],
        [row.getByText('Rascunho'), 'Rascunho'],
      ],
    });
    await r.say('No alto, o editor confirma: rascunho, ainda não publicado.', {
      point: [[p.getByText(/ainda não publicado/).first(), 'ainda não publicado']],
    });
    await r.say('Ela ainda está vazia. Para colocar conteúdo, use Adicionar uma seção, como no vídeo de seções.', {
      point: [[p.getByRole('button', { name: /Adicionar uma seção/ }), 'Adicionar uma seção']],
    });

    // Changing the group later
    const rowDots = side.getByRole('button', { name: `Opções de ${EXAMPLE_TITLE}` });
    await r.click(rowDots, 'E se mudar de ideia sobre o lugar da página? Clique nos três pontinhos dela.');
    await r.wait(300);
    const move = p.getByRole('menuitem', { name: /Mover para/ });
    await r.act(
      async () => {
        await move.hover();
        await p.waitForTimeout(700);
      },
      'Depois, em Mover para.',
      { target: move, press: false },
    );
    const sub = p.getByRole('menu', { name: 'Mover para' });
    await r.say('Daqui você leva a página para a Navegação principal, para Sem link ou para dentro de outra página.', {
      point: [
        [sub.getByRole('menuitem', { name: 'Navegação principal' }), 'Navegação principal'],
        [sub.getByRole('menuitem', { name: 'Sem link' }), 'Sem link'],
        [sub.getByRole('menuitem', { name: /Dentro de uma página/ }), 'dentro de outra página'],
      ],
    });
    await r.act(
      async () => {
        await p.keyboard.press('Escape');
        await p.waitForTimeout(300);
        await p.keyboard.press('Escape');
        await p.waitForTimeout(500);
        await p.mouse.move(560, 28);
      },
      'Aqui está tudo certo, então aperte Esc. No próximo vídeo, a gente prepara esta página para aparecer bem no Google.',
    );
  },
});
