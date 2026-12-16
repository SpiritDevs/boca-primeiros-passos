// 4.3 Mudar o endereço, tirar do ar ou excluir uma página. On the example page, live from 4.2 (re-made off camera
// if missing): shortens its address with a redirect and publishes "Só esta página", then deletes it with a redirect
// to Ofertas. The delete is published only when nothing else is waiting; the redirects are removed at the end.
import { defineVideo } from '../../lib/rec';
import { morePrivacy, quietTours } from '../_m1-lib/helpers';
import { clean, ensureExample, EXAMPLE_TITLE, examplePage, noDevReloads, onlyOursPending, publishAllIfOurs, removeExample, removeRedirects, SEO_42 } from '../_m45-lib/helpers';

export default defineVideo({
  id: '4.3',
  slug: 'endereco-e-excluir',
  module: 4,
  title: 'Mudar o endereço, tirar do ar ou excluir uma página',
  device: 'desktop',
  tip: 'Antes de excluir uma página, pense em quem já tem o link: clientes no WhatsApp, o Google, um panfleto. Mande essas pessoas para a página mais parecida.',
  async run(r) {
    const p = r.page;
    await morePrivacy(r);
    await quietTours(r);
    await noDevReloads(r);
    // Start from the page as 4.2 leaves it: live, long address, no redirects.
    const doc = await examplePage(r);
    if (!doc || doc.slug !== 'promocoes-de-fim-de-ano' || !doc.publishedRev || doc.rev !== doc.publishedRev) await removeExample(r);
    await removeRedirects(r);
    const id = await ensureExample(r, { slug: 'promocoes-de-fim-de-ano', seo: SEO_42, publish: true });
    await r.open(`/store/edit?doc=${id}`);
    await clean(p);
    const side = p.getByRole('complementary').first();
    const frame = p.frameLocator('main iframe');
    const banner = p.getByRole('banner').first();
    await frame.getByRole('heading', { name: EXAMPLE_TITLE }).waitFor();
    await p.mouse.move(560, 28);
    const row = side.getByRole('button', { name: new RegExp(EXAMPLE_TITLE.slice(0, 12)) }).first();
    const dots = side.getByRole('button', { name: `Opções de ${EXAMPLE_TITLE}` });

    await r.say('Marcelo, Roberta: a página Promoções de fim de ano já está no ar. Neste vídeo, a gente encurta o endereço dela e, no fim, exclui a página.', {
      point: [
        [row, 'Promoções de fim de ano'],
        [banner.getByRole('button', { name: /Página · Publicado/ }).first(), 'já está no ar'],
      ],
    });
    await r.click(dots, 'Clique nos três pontinhos da página.');
    await r.wait(300);
    await r.click(p.getByRole('menuitem', { name: 'Configurações da página' }), 'Escolha Configurações da página.');
    await r.wait(500);
    await clean(p);
    const insp = p.getByRole('complementary', { name: 'Inspetor' });
    const slug = insp.getByRole('textbox', { name: /Slug da URL/ });
    await r.say('Na aba Configurações, o Slug da URL é a última parte do endereço. Logo embaixo aparece o endereço completo.', {
      point: [
        [insp.getByRole('tab', { name: 'Configurações' }), 'aba Configurações'],
        [slug, 'Slug da URL'],
        [insp.getByText(/localhost\/ofertas\/promocoes-de-fim-de-ano/).last(), 'endereço completo'],
      ],
    });
    await r.say('É comprido para ditar no telefone ou mandar no WhatsApp. Vamos trocar por uma palavra só.', {
      point: [[slug, 'comprido']],
    });
    await r.type(slug, 'promocoes', 'Apague e digite promocoes, sem acento e sem espaço.');
    const title = insp.getByRole('textbox', { name: 'Título' });
    await r.act(
      async () => {
        await p.keyboard.press('Tab');
        await p.waitForTimeout(1200);
      },
      'Para confirmar, aperte Tab ou clique fora do campo.',
      { target: title, press: false },
    );
    const dlg = p.getByRole('dialog').filter({ has: p.getByRole('button', { name: 'Alterar endereço' }) });
    await r.say('O editor avisa que o endereço antigo está no site publicado, e mostra o novo do lado.', {
      point: [
        [dlg.getByText('/ofertas/promocoes-de-fim-de-ano', { exact: true }), 'endereço antigo'],
        [dlg.getByText('/ofertas/promocoes', { exact: true }), 'o novo'],
      ],
    });
    await r.say('Deixe marcado Enviar visitantes dos endereços antigos para os novos. Quem tiver o link antigo, num favorito ou no Google, cai na página certa.', {
      point: [[dlg.getByRole('checkbox'), 'Enviar visitantes']],
    });
    await r.click(dlg.getByRole('button', { name: 'Alterar endereço' }), 'Clique em Alterar endereço.');
    await r.wait(600);
    await p.mouse.move(560, 28);
    await r.say('Pronto. A aba Redirecionamentos guarda os endereços antigos que agora levam para esta página. Um deles é o da versão em inglês do site.', {
      point: [[insp.getByRole('tab', { name: /Redirecionamentos/ }), 'aba Redirecionamentos']],
    });
    await r.say('E, como toda mudança de página, o endereço novo só vale depois de publicar.', {
      point: [[banner.getByText(/não publicada/).first(), 'depois de publicar']],
    });
    await r.click(p.getByRole('button', { name: 'Opções de publicação' }), 'Clique na setinha ao lado de Publicar página.');
    await r.wait(500);
    const pub = p.getByRole('dialog').filter({ hasText: 'O que você quer publicar?' });
    await r.say('Só esta página já vem marcada. Ótimo: só a página de promoções vai para o ar.', {
      point: [[pub.getByRole('radio', { name: /Só esta página/ }), 'Só esta página']],
    });
    const publishOne = pub.getByRole('button', { name: 'Publicar esta página' });
    await r.act(
      async () => {
        await publishOne.click();
        await banner.getByRole('button', { name: /Página · Publicado/ }).first().waitFor({ timeout: 60_000 });
        await p.waitForTimeout(1500);
        await p.keyboard.press('Escape');
        await p.waitForTimeout(500);
        await clean(p);
        await p.mouse.move(560, 28);
      },
      'Clique em Publicar esta página.',
      { target: publishOne },
    );
    await r.say('Publicado. Agora o endereço é barra ofertas, barra promocoes, e o antigo leva direto para ele.', {
      point: [[banner.getByRole('button', { name: /Página · Publicado/ }).first(), 'Publicado']],
    });

    // Taking it off the site: delete with a redirect
    await r.say('E para tirar uma página do ar? No site da Boca, você exclui a página. O editor pergunta para onde mandar quem chegar pelo endereço dela.', {
      point: [[row, 'exclui a página']],
    });
    await r.click(dots, 'Clique nos três pontinhos da página.');
    await r.wait(300);
    await r.click(p.getByRole('menuitem', { name: 'Excluir página' }), 'Escolha Excluir página.');
    await r.wait(500);
    const del = p.getByRole('dialog').filter({ has: p.getByRole('radiogroup', { name: 'Redirecionar visitantes para' }) });
    await r.say('O aviso lembra que a página está no site publicado. Em Redirecionar visitantes para, você escolhe o destino.', {
      point: [
        [del.locator('code').first(), 'está no site publicado'],
        [del.getByText('Redirecionar visitantes para', { exact: true }).first(), 'Redirecionar visitantes para'],
      ],
    });
    await r.say('Ofertas já vem marcada, porque é a página de cima. Combina: quem procurava promoções cai nas ofertas da semana.', {
      point: [[del.getByRole('radio', { name: /^Ofertas/ }), 'Ofertas já vem marcada']],
    });
    await r.say('Embaixo, o editor confirma: links antigos, favoritos e o Google vão para Ofertas.', {
      point: [[del.getByText(/^Links antigos, favoritos/), 'links antigos']],
    });
    const delBtn = del.getByRole('button', { name: /^Excluir/ });
    await r.act(
      async () => {
        await delBtn.click();
        await row.waitFor({ state: 'detached', timeout: 15_000 });
        await p.waitForTimeout(1500);
        await clean(p);
        await p.mouse.move(560, 28);
      },
      'Clique no botão vermelho, Excluir.',
      { target: delBtn },
    );
    const menu = p.getByRole('button', { name: 'Opções de publicação' });
    await r.say('A página saiu da lista. Mas, no site no ar, ela continua até você publicar tudo.', {
      point: [
        [side.getByRole('button', { name: 'Ofertas', exact: true }), 'saiu da lista'],
        [menu, 'publicar tudo'],
      ],
    });
    await r.click(menu, 'Clique na setinha de publicar.');
    await r.wait(500);
    const all = p.getByRole('dialog').filter({ hasText: 'O que você quer publicar?' });
    await r.say('Aqui o editor avisa: inclui uma página que você excluiu. Antes de publicar tudo, confira em Ver o que está incluído se só tem mudanças suas.', {
      point: [
        [all.getByText(/página que você excluiu/), 'uma página que você excluiu'],
        [all.getByRole('button', { name: 'Ver o que está incluído' }), 'Ver o que está incluído'],
      ],
    });
    const onlyMine = await onlyOursPending(r);
    if (onlyMine) {
      const review = all.getByRole('button', { name: 'Revisar e publicar tudo' });
      await r.click(review, 'Hoje só tem mudanças minhas na lista. Clique em Revisar e publicar tudo.');
      await r.wait(500);
      const rv = p.getByRole('dialog').filter({ hasText: 'Revise antes de ir ao ar' });
      const go = rv.getByRole('button', { name: /^Publicar/ });
      await r.say('A lista mostra as configurações do site, que guardam os redirecionamentos, e a página removida. Pode publicar.', {
        point: [
          [rv.getByText(/configurações do site/).first(), 'as configurações do site'],
          [rv.getByText(/Removemos 1 página/), 'a página removida'],
        ],
      });
      await r.act(
        async () => {
          await go.click();
          await p.waitForTimeout(4000);
          await p.keyboard.press('Escape');
          await clean(p);
          await p.mouse.move(560, 28);
        },
        'Clique em Publicar.',
        { target: go },
      );
      // the old address on the live site
      for (let i = 0; i < 15; i++) {
        const res = await r.context.request.get(`${r.cfg.siteBase}/ofertas/promocoes`, { maxRedirects: 0 }).catch(() => null);
        if (res && res.status() >= 300 && res.status() < 400) break;
        await r.wait(1000);
      }
      await r.openSite('/ofertas/promocoes');
      await clean(p);
      await r.say('Agora, no site no ar, o endereço da promoção abre a página de Ofertas. Ninguém cai numa página de erro.', {
        point: [[p.getByRole('heading', { level: 1 }).first(), 'página de Ofertas']],
      });
    } else {
      await r.act(
        async () => {
          await p.keyboard.press('Escape');
          await p.waitForTimeout(500);
          await p.mouse.move(560, 28);
        },
        'Hoje tem mudanças de outras pessoas na lista, então vou publicar junto com elas, depois. Aperte Esc.',
      );
      await r.say('Quando publicar, quem chegar pelo endereço da promoção vai direto para Ofertas. Ninguém cai numa página de erro.', {
        point: [[side.getByRole('button', { name: 'Ofertas', exact: true }), 'Ofertas']],
      });
    }
    // Off camera: leave no redirects from this example behind (and publish that, when only our work is waiting).
    await removeRedirects(r);
    if (!(await publishAllIfOurs(r))) process.stdout.write('    ! left unpublished: other changes are waiting\n');
  },
});
