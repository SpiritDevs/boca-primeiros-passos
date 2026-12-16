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
    await r.say('Marcelo, Roberta, sejam bem-vindos! Este é o novo site da Boca dos Parafusos, do jeito que o cliente vê.');
    await r.say('No alto ficam a busca, a escolha da loja, Itaipu ou Piratininga, e o carrinho de orçamento.', {
      highlight: p.locator('header').first(),
    });
    await r.scroll(p.getByRole('heading', { name: 'Compre por categoria' }), 'Descendo a página, o cliente navega pelas categorias. Ele escolhe o que precisa e pede um orçamento, pelo carrinho ou pelo WhatsApp.', {
      align: 0.15,
    });

    // O painel
    await r.open('/store');
    await r.say('Agora, o outro lado: o painel. É aqui que vocês cuidam do site. Só entra quem foi convidado, com e-mail e senha.');
    await r.say('O botão Editar site abre o editor, onde vocês mudam textos, fotos e páginas.', {
      highlight: p.getByRole('link', { name: 'Editar site' }).first(),
    });
    await r.say('E em Complementos ficam a loja, os formulários, o horário de funcionamento e outros recursos.', {
      highlight: p.getByRole('group', { name: 'Complementos' }),
    });

    // Rascunho x publicado
    await r.click(p.getByRole('link', { name: 'Editar site' }).first(), 'Vamos abrir o editor.');
    await p.getByRole('tab', { name: 'Páginas' }).waitFor();
    await p.mouse.move(620, 26);
    await r.wait(2500);
    await r.say('No editor, tudo o que vocês mudam fica salvo sozinho, como rascunho. Não existe botão de salvar, e o cliente ainda não vê nada.');
    const publish = p.getByRole('button', { name: 'Opções de publicação' }).locator('..');
    const label = (await publish.innerText()).trim();
    if (/^Publicado/.test(label)) {
      await r.say('Aqui no alto fica o botão de publicar. Agora ele mostra Publicado, porque está tudo no ar. Quando vocês mudam alguma coisa, ele vira Publicar.', {
        highlight: publish,
        zoom: true,
      });
      await r.say('E a mudança só vai para o site quando vocês clicam nele. Então dá para mexer com calma e conferir antes.');
    } else {
      await r.say('A mudança só vai para o site no ar quando vocês clicam em Publicar, aqui no alto. Então dá para mexer com calma e conferir antes.', {
        highlight: publish,
        zoom: true,
      });
    }

    // Produtos
    await r.open('/store/commerce/products');
    await p.getByText('Preço sob consulta').first().waitFor();
    await r.say('Com os produtos é diferente. Mudou e salvou, o produto já aparece no site, com o status Publicado. Não precisa publicar de novo.', {
      highlight: p.locator('main').getByText('Publicado', { exact: true }).first(),
    });

    // A série
    await r.open('/store');
    await r.say('Esta série vai passo a passo. Primeiro, o painel e as pessoas da equipe. Depois, como editar o site, as páginas e os menus.');
    await r.say('Em seguida vêm a loja, os produtos, os orçamentos e as mensagens do site. Cada vídeo mostra uma tarefa só, em poucos minutos.');
    await r.say('Abaixo de cada vídeo tem os passos por escrito e as dúvidas mais comuns. Vamos começar?');
  },
});
