// 0.1 Bem-vindos: como o novo site da Boca funciona
import { defineVideo } from '../../lib/rec';
import { morePrivacy, quietTours } from '../_m1-lib/helpers';

export default defineVideo({
  id: '0.1',
  slug: 'bem-vindos',
  module: 0,
  title: 'Bem-vindos: como o novo site da Boca funciona',
  device: 'desktop',
  tip: 'Antes de salvar um produto, confira a medida no nome, por exemplo M8 x 40. Produto salvo aparece na hora para o cliente.',
  async run(r) {
    const p = r.page;
    await morePrivacy(r);
    await quietTours(r, 'welcome-done');

    // O site
    await r.openSite('/');
    await r.say('Marcelo, Roberta, sejam bem-vindos! Este é o novo site da Boca, do jeito que o cliente vê.', {
      point: [[p.locator('header a').first(), 'o novo site da Boca']],
    });
    await r.say('No alto ficam a busca, a escolha da loja e o carrinho de orçamento.', {
      point: [
        [p.getByRole('link', { name: /Buscar produtos/ }).first(), 'a busca'],
        [p.getByText('Minha loja').first(), 'a escolha da loja'],
        [p.getByRole('link', { name: /Carrinho/ }).first(), 'o carrinho'],
      ],
    });
    await r.say('O cliente também pode chamar vocês direto pelo WhatsApp.', {
      point: [[p.getByRole('link', { name: /Fale pelo WhatsApp/ }).first(), 'WhatsApp']],
    });
    const cats = p.getByRole('heading', { name: 'Compre por categoria' });
    await r.scroll(cats, 'Descendo a página, aparecem as categorias.', { align: 0.15 });
    await r.say('Ele escolhe, por exemplo, Parafusos ou Porcas, e monta o pedido de orçamento.', {
      point: [
        [p.locator('main').getByRole('link', { name: 'Parafusos', exact: true }).first(), 'Parafusos'],
        [p.locator('main').getByRole('link', { name: 'Porcas', exact: true }).first(), 'Porcas'],
      ],
    });

    // O painel
    await r.open('/store');
    await r.say('Agora, o outro lado: o painel. Só entra quem foi convidado, com e-mail e senha.', {
      point: [[p.getByRole('heading', { level: 1 }), 'o painel']],
    });
    await r.say('O botão Editar site abre o editor, onde vocês mudam textos, fotos e páginas.', {
      point: [[p.getByRole('link', { name: 'Editar site' }).first(), 'Editar site']],
    });
    await r.say('Em Complementos ficam a loja, os formulários e o horário de funcionamento.', {
      point: [
        [p.getByText('Complementos', { exact: true }).first(), 'Complementos'],
        [p.getByRole('link', { name: /^Comércio/ }).first(), 'a loja'],
        [p.getByRole('link', { name: /^Formulários/ }).first(), 'os formulários'],
        [p.getByRole('link', { name: 'Horário de funcionamento' }), 'o horário de funcionamento'],
      ],
    });

    // Rascunho x publicado
    await r.click(p.getByRole('link', { name: 'Editar site' }).first(), 'Vamos abrir o editor.');
    await p.getByRole('tab', { name: 'Páginas' }).waitFor();
    await p.mouse.move(620, 26);
    await r.wait(2500);
    await r.say('Aqui vocês mudam as páginas. À esquerda, a lista de páginas. No meio, a página do jeito que ela fica.', {
      point: [
        [p.getByRole('button', { name: 'Início', exact: true }).first(), 'a lista de páginas'],
        [p.locator('main iframe').first(), 'No meio'],
      ],
    });
    await r.say('Tudo o que vocês mudam fica salvo sozinho, como rascunho. O cliente ainda não vê.', {
      point: [[p.getByText(/atualizado|Salvo|Salvando/).first(), 'salvo sozinho']],
    });
    const publish = p.getByRole('button', { name: 'Opções de publicação' }).locator('..');
    const label = (await publish.innerText()).trim();
    if (/^Publicado/.test(label)) {
      await r.say('Este é o botão de publicar. Agora ele diz Publicado, porque está tudo no ar.', {
        point: [[publish, 'o botão de publicar']],
        zoom: publish,
      });
      await r.say('Quando vocês mudam alguma coisa, ele vira Publicar. Só depois do clique a mudança vai para o site.', {
        point: [[publish, 'ele vira Publicar']],
      });
    } else {
      await r.say('A mudança só vai para o site quando vocês clicam em Publicar, aqui no alto.', {
        point: [[publish, 'Publicar']],
        zoom: publish,
      });
    }
    await r.say('Então dá para mexer com calma e conferir antes.');

    // Produtos
    await r.open('/store/commerce/products');
    await p.getByText('Preço sob consulta').first().waitFor();
    await r.say('Com os produtos é diferente. Mudou e salvou, já está no site.', {
      point: [[p.locator('main').getByText(/^(Parafuso|Porca|Arruela|Abraçadeira|Bucha|Barra|Pino)/).first(), 'os produtos']],
    });
    await r.say('Por isso o status já aparece como Publicado. Não precisa publicar de novo.', {
      point: [[p.locator('main').getByText('Publicado', { exact: true }).first(), 'Publicado']],
      zoom: p.locator('main').getByText('Publicado', { exact: true }).first(),
    });

    // A série
    await r.open('/store');
    await r.say('Esta série vai passo a passo. Primeiro, o painel e as pessoas da equipe.', {
      point: [
        [p.getByRole('link', { name: /^Painel/ }).first(), 'o painel'],
        [p.getByRole('link', { name: /^Pessoas/ }).first(), 'as pessoas'],
      ],
    });
    await r.say('Depois, como editar o site, as páginas e os menus.', {
      point: [[p.getByRole('link', { name: 'Editar site' }).first(), 'editar o site']],
    });
    await r.say('Em seguida, a loja, os produtos, os orçamentos e as mensagens do site.', {
      point: [
        [p.getByRole('link', { name: /^Comércio/ }).first(), 'a loja'],
        [p.getByRole('link', { name: /^Formulários/ }).first(), 'as mensagens'],
      ],
    });
    await r.say('Cada vídeo mostra uma tarefa só, em poucos minutos. Embaixo dele ficam os passos por escrito. Vamos começar?');
  },
});
