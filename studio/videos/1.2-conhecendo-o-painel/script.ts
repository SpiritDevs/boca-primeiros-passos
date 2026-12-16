// 1.2 Conhecendo o painel
// Tours are served fresh to this browser only (as a brand-new account sees them); the shared account is untouched.
import { defineVideo } from '../../lib/rec';
import { morePrivacy, quietTours } from '../_m1-lib/helpers';

export default defineVideo({
  id: '1.2',
  slug: 'conhecendo-o-painel',
  module: 1,
  title: 'Conhecendo o painel',
  device: 'desktop',
  tip: 'Perdeu-se no painel? Clique no nome do site, lá no alto à esquerda, e volte para o Painel. Dali vocês chegam a tudo.',
  async run(r) {
    const p = r.page;
    await morePrivacy(r);
    await quietTours(r, 'fresh');
    const next = () => p.getByRole('button', { name: 'Próximo' }).last();
    const go = (stop: string | RegExp, text: string) =>
      r.act(
        async () => {
          await next().click();
          await p.getByRole('dialog', { name: stop }).waitFor();
          await r.wait(500);
        },
        text,
        { target: next() },
      );
    const rail = (name: string) => p.getByRole('link', { name, exact: true }).first();
    const card = p.getByRole('link', { name: /Boca dos Parafusos.*Abrir o painel/ });

    // Visão geral + tour da organização
    await r.open('/org/boca');
    await p.getByRole('button', { name: 'Faça um tour comigo' }).waitFor();
    await r.wait(800);
    await r.say('Marcelo, Roberta, ao entrar no painel, a primeira tela é a Visão geral. Na primeira vez, aparece um convite para um tour.', {
      point: [
        [rail('Visão geral'), 'Visão geral'],
        [p.getByRole('button', { name: 'Faça um tour comigo' }), 'um convite para um tour'],
      ],
    });
    await r.click(p.getByRole('button', { name: 'Faça um tour comigo' }), 'Clique em Faça um tour comigo. Leva só um minuto.');
    await p.getByRole('dialog', { name: 'Seus sites' }).waitFor();
    await r.say('O tour aponta cada parte. Cada cartão é um site. A Boca tem um só: Boca dos Parafusos.', {
      point: [[card, 'Cada cartão é um site']],
    });
    await go('Como eles estão indo', 'Clique em Próximo.');
    await r.say('Em cima ficam os números: visitas, sites no ar, alterações esperando e feedback em aberto.', {
      point: [
        [p.getByText('Visitas', { exact: true }).first(), 'visitas'],
        [p.getByText('Projetos no ar', { exact: true }).first(), 'sites no ar'],
        [p.getByText('Alterações pendentes', { exact: true }).first(), 'alterações esperando'],
        [p.getByText('Feedback em aberto', { exact: true }).first(), 'feedback em aberto'],
      ],
    });
    await go('Criar outro site', 'Próximo.');
    await r.say('Este cartão criaria outro site. A Boca não precisa disso agora.', {
      point: [[p.getByRole('button', { name: /^Novo projeto Um site/ }), 'Este cartão']],
    });
    await go('Sua organização', 'Próximo.');
    await r.say('Na lateral ficam Usuários, para convidar pessoas, Domínios, Pagamentos e Faturamento.', {
      point: [
        [rail('Usuários'), 'Usuários'],
        [rail('Domínios'), 'Domínios'],
        [rail('Pagamentos'), 'Pagamentos'],
        [rail('Faturamento'), 'Faturamento'],
      ],
    });
    await go('Alterne entre sites', 'Próximo.');
    await r.say('Lá no alto, este menu troca de site.', {
      point: [[p.getByRole('button', { name: /trocar de projeto/ }), 'este menu']],
    });
    await go('Repita quando quiser', 'Próximo.');
    await r.say('E a Ajuda, no menu da sua conta, repete o tour quando vocês quiserem.', {
      point: [[p.getByRole('button', { name: /– conta$/ }), 'no menu da sua conta']],
    });
    await go(/Sua vez/, 'Próximo.');
    await r.say('No fim, o tour pede para você mesmo abrir o site.', {
      point: [[card, 'abrir o site']],
    });
    await r.click(card, 'Clique no cartão Boca dos Parafusos.');

    // Painel do site: o tour continua sozinho
    await p.getByRole('dialog', { name: 'Seu site no ar' }).waitFor();
    await r.wait(800);
    await r.say('O tour continua no Painel do site, o lugar que vocês mais vão usar.', {
      point: [[p.getByRole('link', { name: 'Painel', exact: true }).first(), 'Painel do site']],
    });
    await r.say('Primeiro, o site no ar: o endereço e quando ele foi publicado pela última vez.', {
      point: [[p.getByText(/está no ar/).first(), 'o site no ar']],
    });
    await go('Editar site', 'Próximo.');
    await r.say('Depois, o botão Editar site, que abre o editor para mudar páginas, textos e fotos.', {
      point: [[p.getByRole('link', { name: 'Editar site' }).first(), 'Editar site']],
    });
    await r.click(p.getByRole('button', { name: 'Pular tour' }).last(), 'O resto vocês fazem com calma, outro dia. Por agora, Pular tour.');
    const confirma = p.getByRole('dialog', { name: /Pular o resto/ }).getByRole('button', { name: 'Pular tour' });
    await r.click(confirma, 'Ele lembra que o tour fica na Ajuda. Confirme em Pular tour.');
    await p.getByRole('dialog', { name: /Pular o resto/ }).waitFor({ state: 'hidden' });
    await p.mouse.move(700, 20);

    // As partes do Painel
    await r.say('Em Primeiros passos tem uma lista de tarefas para começar. O botão Mostrar ensina cada uma.', {
      point: [
        [p.getByRole('heading', { name: 'Primeiros passos' }), 'Primeiros passos'],
        [p.getByRole('button', { name: 'Mostrar' }).first(), 'Mostrar'],
      ],
    });
    await r.say('Em Aguardando publicação aparece o que foi mudado no editor e ainda não está no site.', {
      point: [[p.getByRole('heading', { name: 'Aguardando publicação' }), 'Aguardando publicação']],
    });
    const acoes = p.getByText('Ações rápidas', { exact: true }).locator("xpath=ancestor::*[contains(@class,'rounded')][1]");
    await r.say('Em Ações rápidas ficam os atalhos: Editar site, Enviar fotos, Convidar um usuário e Ver site no ar.', {
      point: [
        [acoes.getByText('Editar site', { exact: true }), 'Editar site'],
        [acoes.getByText('Enviar fotos', { exact: true }), 'Enviar fotos'],
        [acoes.getByText('Convidar um usuário', { exact: true }), 'Convidar um usuário'],
        [acoes.getByText('Ver site no ar', { exact: true }), 'Ver site no ar'],
      ],
    });
    await r.say('Na lateral, em Complementos, ficam a loja, os formulários e o horário de funcionamento.', {
      point: [
        [p.getByText('Complementos', { exact: true }).first(), 'Complementos'],
        [p.getByRole('link', { name: /^Comércio/ }).first(), 'a loja'],
        [p.getByRole('link', { name: /^Formulários/ }).first(), 'os formulários'],
        [p.getByRole('link', { name: /^Horário de funcionamento/ }).first(), 'o horário de funcionamento'],
      ],
    });
    await r.say('Aqui embaixo, o sininho abre a Caixa de entrada. Ali chegam os avisos, como um pedido de orçamento novo.', {
      point: [[p.getByRole('button', { name: /Caixa de entrada/ }), 'o sininho']],
    });
    await r.say('O número mostra quantos avisos você ainda não leu.', {
      point: [[p.getByRole('button', { name: /Caixa de entrada/ }), 'O número']],
      zoom: p.getByRole('button', { name: /Caixa de entrada/ }),
    });
    await r.say('E o botão Ajuda abre os guias e as mensagens para a nossa equipe. Ele tem um vídeo só dele.', {
      point: [[p.getByRole('button', { name: 'Ajuda', exact: true }), 'o botão Ajuda']],
    });
    await r.say('Resumindo: a Visão geral mostra a organização, e o Painel mostra o site.', {
      point: [
        [p.getByRole('button', { name: /trocar de projeto/ }), 'a Visão geral'],
        [p.getByRole('link', { name: 'Painel', exact: true }).first(), 'o Painel'],
      ],
    });
  },
});
