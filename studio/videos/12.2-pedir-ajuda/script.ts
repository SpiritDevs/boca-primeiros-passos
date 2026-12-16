// 12.2 Pedir ajuda, comentar no site e solicitar serviços
// Ajuda › Mensagens (left open there off camera: the Início tab's guides are English), a real question sent to the
// team, then the review bar on the shop: a real comment (Só a equipe), seen in Comentários e chat and resolved, so
// the shared site's open feedback count ends where it started. Last, Painel › Solicitar trabalho: only the top of the
// sheet is filmed (lower down, the file box and the lead contact are still English, see ENGLISH-SEEN.md), and it is
// cancelled, so nothing is sent.
import { defineVideo } from '../../lib/rec';
import { morePrivacy, quietTours } from '../_m1-lib/helpers';
import { api, use } from '../_m12-lib/helpers';

export default defineVideo({
  id: '12.2',
  slug: 'pedir-ajuda',
  module: 12,
  title: 'Pedir ajuda, comentar no site e solicitar serviços',
  device: 'desktop',
  tip: 'Comente direto na página do site, no ponto exato. "Trocar a foto deste parafuso" é muito mais rápido de resolver do que uma mensagem longa no WhatsApp.',
  async run(r) {
    const p = r.page;
    await morePrivacy(r);
    await quietTours(r, 'off');
    await r.context.addInitScript({
      content: `try { localStorage.setItem('ve:consent', JSON.stringify({ v: 'no', at: Date.now(), purposes: [] })); } catch (e) {}`,
    });

    // Other agents publish while we film; the shop's "page updated" notice is still English. Not checking for new
    // releases in this browser keeps it away (the page itself is unchanged).
    await r.context.route('**/_ve/release-v2.json', (route) => route.abort());
    // A test comment left open by an earlier take: resolve it (off camera).
    const open = (await api(r, 'GET', '/admin/api/feedback/threads?status=open')) as { threads: { id: string; comments: { body?: string; text?: string }[] }[] };
    for (const t of open.threads ?? []) {
      if (JSON.stringify(t.comments).includes('horário de sábado das duas lojas')) {
        await api(r, 'PATCH', `/admin/api/feedback/threads/${t.id}`, { status: 'resolved' });
      }
    }

    // Off camera: Ajuda remembers where it was left; leave it on Mensagens.
    await r.open('/store/feedback?help=messages');
    const ajuda = p.getByRole('dialog', { name: 'Ajuda' });
    await ajuda.getByRole('button', { name: 'Nova mensagem' }).waitFor();
    await ajuda.getByRole('button', { name: 'Fechar Ajuda' }).click();
    await ajuda.waitFor({ state: 'hidden' });
    await r.wait(500);

    const botaoAjuda = p.getByRole('button', { name: 'Ajuda', exact: true });
    await r.say('Marcelo, Roberta, ficou com dúvida? O botão Ajuda, aqui embaixo, está em todas as telas do painel.', {
      point: [[botaoAjuda, 'O botão Ajuda']],
    });
    await r.click(botaoAjuda, 'Clique em Ajuda.');
    await ajuda.getByRole('button', { name: 'Nova mensagem' }).waitFor();
    await r.say('Em Mensagens você fala direto com a nossa equipe. A resposta chega aqui e no seu e-mail.', {
      point: [
        [ajuda.getByRole('button', { name: 'Mensagens' }), 'Em Mensagens'],
        [ajuda.getByText(/As respostas chegam aqui/), 'no seu e-mail'],
      ],
    });
    const nova = ajuda.getByRole('button', { name: 'Nova mensagem' });
    await r.act(
      async () => {
        await nova.click();
        await ajuda.getByRole('textbox', { name: 'Mensagem' }).waitFor();
        // The page and device chips are English; they are optional, and left out of this message.
        await ajuda.getByRole('button', { name: 'Não enviar a página em que você está' }).click();
        await ajuda.getByRole('button', { name: 'Não enviar seu dispositivo e tela' }).click();
      },
      'Clique em Nova mensagem.',
      { target: nova },
    );
    await r.say('Diga se é uma pergunta, um problema ou uma ideia.', {
      point: [
        [ajuda.getByRole('radio', { name: 'Uma pergunta' }), 'uma pergunta'],
        [ajuda.getByRole('radio', { name: 'Um problema' }), 'um problema'],
        [ajuda.getByRole('radio', { name: 'Uma ideia' }), 'uma ideia'],
      ],
    });
    await r.type(
      ajuda.getByRole('textbox', { name: 'Mensagem' }),
      'Bom dia! Como coloco um vídeo do YouTube na página Sobre nós?',
      'Escreva do jeito que você falaria. Aqui, uma pergunta sobre a página Sobre nós.',
    );
    await r.say('Se for um problema, uma captura da tela ajuda muito a equipe a entender.', {
      point: [[ajuda.getByRole('button', { name: 'Adicionar uma captura de tela desta página' }), 'uma captura da tela']],
    });
    await r.click(ajuda.getByRole('button', { name: 'Enviar para a equipe' }), 'Clique em Enviar para a equipe.');
    await r.wait(800);
    await r.say('Pronto. A conversa fica guardada aqui. A equipe costuma responder em até um dia útil.', {
      point: [[ajuda.getByText('Bom dia! Como coloco um vídeo').first(), 'A conversa']],
    });
    await r.click(ajuda.getByRole('button', { name: 'Fechar Ajuda' }), 'Feche a Ajuda.');

    // A barra de revisão no site
    const abrir = p.getByRole('button', { name: /Abrir o site/ }).first();
    const popup = r.context.waitForEvent('page');
    await r.click(abrir, 'Agora, os comentários no próprio site. Clique neste botão, ao lado de Editar site.', {
      point: [[p.getByRole('link', { name: 'Editar site' }).first(), 'Editar site']],
    });
    const site = await popup;
    await site.waitForLoadState('load');
    use(r, { context: r.context, page: site });
    const barra = site.getByRole('toolbar', { name: 'Barra de revisão' });
    await barra.waitFor();
    const intro = site.getByRole('dialog', { name: 'Esta é a barra de revisão' });
    await intro.waitFor({ timeout: 8000 }).catch(() => {});
    await r.wait(800);
    await r.say('O site abre numa aba nova. Como você está conectado, aparece embaixo a barra de revisão.', {
      point: [[barra, 'a barra de revisão']],
    });
    if (await intro.isVisible().catch(() => false)) {
      await r.click(intro.getByRole('button', { name: 'Agora não' }), 'Na primeira vez ela se apresenta. Por agora, Agora não.');
      const semTour = site.getByRole('button', { name: 'Ocultar o tour' });
      if (await semTour.isVisible().catch(() => false)) await semTour.click();
      await r.wait(400);
    }
    await r.say('Só vocês e a equipe veem esta barra. Os clientes não veem.', {
      point: [[barra, 'esta barra']],
    });
    await r.click(barra.getByRole('button', { name: 'Comentar' }), 'Para comentar alguma coisa da página, clique em Comentar.');
    const alvo = site.getByRole('heading', { name: /Lojas em Niterói/ }).first();
    await r.click(alvo, 'Depois clique no que você quer comentar. Aqui, o quadro das lojas.');
    const comentario = site.getByPlaceholder(/Adicione um comentário/);
    await r.type(comentario, 'Colocar aqui o horário de sábado das duas lojas.', 'Escreva o que precisa mudar.');
    await r.say('Em cima, diga se é uma Alteração, um Bug ou uma Pergunta.', {
      point: [
        [site.getByRole('radio', { name: 'Alteração' }), 'Alteração'],
        [site.getByRole('radio', { name: 'Pergunta' }), 'Pergunta'],
      ],
    });
    await r.click(site.getByRole('button', { name: /^Quem vê isto/ }), 'Aqui embaixo você escolhe quem vê o comentário. Clique em Todos.');
    const so = site.getByRole('menuitemradio', { name: /^Só a equipe/ });
    await r.say('Todos inclui convidados com um link. Só a equipe fica entre vocês e nós.', {
      point: [
        [site.getByRole('menuitemradio', { name: /^Todos/ }), 'Todos'],
        [so, 'Só a equipe'],
      ],
    });
    await r.say('E Solicitar trabalho manda o pedido para a nossa equipe como um serviço, com uma captura da tela.', {
      point: [[site.getByRole('menuitemradio', { name: /^Solicitar trabalho/ }), 'Solicitar trabalho']],
    });
    await r.click(so, 'Escolha Só a equipe.');
    await r.click(site.getByRole('dialog', { name: /^Comentar em/ }).getByRole('button', { name: 'Comentar', exact: true }), 'E clique em Comentar.');
    await r.wait(800);
    await r.say('O comentário fica preso naquele ponto da página, com a bolinha do seu nome.', {
      point: [[alvo, 'naquele ponto']],
    });
    await r.click(barra.getByRole('button', { name: 'Comentários e chat' }), 'Para ver todos os comentários, clique em Comentários e chat.');
    await r.wait(600);
    const item = site.getByText('Colocar aqui o horário de sábado').first();
    await r.say('Aqui estão os comentários desta página. A equipe responde em cada um.', {
      point: [[item, 'os comentários desta página']],
    });
    await r.click(item, 'Clique no comentário para abrir.');
    const resolver = site.getByRole('button', { name: 'Resolver' }).first();
    await r.click(resolver, 'Quando estiver feito, clique em Resolver. Ele sai da lista de abertos.');
    await r.wait(600);
    // De volta ao painel
    use(r, { context: r.context, page: p });
    await r.open('/store/feedback');
    await p.getByRole('radio', { name: /^Resolvidos/ }).waitFor();
    await r.say('No painel, em Feedback, ficam os comentários do site. Os abertos aparecem primeiro.', {
      point: [
        [p.getByRole('link', { name: 'Feedback', exact: true }).first(), 'em Feedback'],
        [p.getByRole('radio', { name: /^Abertos/ }), 'Os abertos'],
      ],
    });
    await r.click(p.getByRole('radio', { name: /^Resolvidos/ }), 'Em Resolvidos fica o que já foi feito, como o comentário de agora.');
    await r.wait(600);

    // Solicitar trabalho no Painel: shown, then cancelled (nothing is sent).
    await r.open('/store');
    const pedir = p.getByRole('button', { name: 'Solicitar trabalho' });
    await pedir.waitFor();
    await r.click(pedir, 'Para um serviço maior, como uma página nova, vá ao Painel e clique em Solicitar trabalho.');
    const pedido = p.getByRole('dialog').last();
    await pedido.getByRole('radio', { name: 'Nova página' }).waitFor();
    await r.wait(500);
    await r.say('Escolha o tipo de trabalho: uma página nova, uma alteração de design, corrigir algo…', {
      point: [
        [pedido.getByRole('radio', { name: 'Nova página' }), 'uma página nova'],
        [pedido.getByRole('radio', { name: 'Alteração de design' }), 'uma alteração de design'],
        [pedido.getByRole('radio', { name: 'Corrigir algo' }), 'corrigir algo'],
      ],
    });
    await r.say('Depois conte do que você precisa. Quanto mais detalhe, mais rápido sai.', {
      point: [[pedido.getByText('Do que você precisa?', { exact: true }), 'do que você precisa']],
    });
    await r.say('Enviar solicitação manda o pedido para a nossa equipe, que responde em até um dia útil.', {
      point: [
        [pedido.getByRole('button', { name: 'Enviar solicitação' }), 'Enviar solicitação'],
        [pedido.getByText(/A equipe costuma responder/), 'em até um dia útil'],
      ],
    });
    await r.click(pedido.getByRole('button', { name: 'Cancelar', exact: true }), 'Aqui era só para mostrar. Clique em Cancelar.');
    await r.wait(500);
  },
});
