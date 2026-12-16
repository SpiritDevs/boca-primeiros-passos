// 1.3 O painel no celular
// The small edit is the recording account's own phone number (Seus dados › Perfil); it is cleared again off camera.
import { defineVideo } from '../../lib/rec';
import { api, morePrivacy, quietTours } from '../_m1-lib/helpers';

export default defineVideo({
  id: '1.3',
  slug: 'painel-no-celular',
  module: 1,
  title: 'O painel no celular',
  device: 'phone',
  tip: 'Chegou um pedido de orçamento enquanto você está no balcão? Com o painel na tela de início, o aviso chega no celular e você responde dali mesmo.',
  async run(r) {
    const p = r.page;
    await morePrivacy(r);
    await quietTours(r, 'welcome-done');
    const tab = (name: string) => p.getByRole('link', { name, exact: true }).last();
    const mais = p.getByRole('button', { name: 'Mais', exact: true }).last();
    const conta = p.getByRole('button', { name: 'Equipe Boca, conta' });

    await r.open('/store');
    await p.getByRole('heading', { level: 1 }).waitFor();
    await r.say('Marcelo, Roberta, o painel também funciona no celular. É o mesmo painel, arrumado para a tela pequena.', {
      point: [[p.getByRole('heading', { level: 1 }), 'o mesmo painel']],
    });
    await r.say('Embaixo fica a barra de abas: Painel, Conteúdo, Editar site, Feedback e Mais.', {
      point: [
        [tab('Painel'), 'Painel'],
        [tab('Conteúdo'), 'Conteúdo'],
        [tab('Editar site'), 'Editar site'],
        [tab('Feedback'), 'Feedback'],
        [mais, 'Mais'],
      ],
    });
    await r.say('No alto ficam o nome do site, a Ajuda, o sininho dos avisos e a sua conta.', {
      point: [
        [p.getByRole('button', { name: /trocar de projeto/ }), 'o nome do site'],
        [p.getByRole('button', { name: 'Ajuda', exact: true }), 'a Ajuda'],
        [p.getByRole('button', { name: /Caixa de entrada/ }), 'o sininho'],
        [conta, 'a sua conta'],
      ],
    });

    // Folhas que sobem de baixo
    await r.click(mais, 'Toque em Mais.');
    const folha = p.getByRole('dialog', { name: 'Mais' });
    await folha.waitFor();
    await r.wait(600);
    await r.say('No celular, os menus sobem de baixo, numa folha. Aqui está o resto do painel: Pessoas, Formulários, Comércio e Configurações.', {
      point: [
        [folha.getByText('Mais', { exact: true }), 'numa folha'],
        [folha.getByRole('link', { name: 'Pessoas' }), 'Pessoas'],
        [folha.getByRole('link', { name: 'Formulários' }), 'Formulários'],
        [folha.getByRole('link', { name: 'Comércio' }), 'Comércio'],
        [folha.getByRole('link', { name: 'Configurações' }), 'Configurações'],
      ],
    });
    await r.act(
      async () => {
        await p.touchscreen.tap(195, 110);
        await folha.waitFor({ state: 'hidden' });
      },
      'Para fechar, toque fora da folha, ou arraste ela para baixo.',
      { target: p.getByRole('heading', { level: 1 }) },
    );

    // Uma alteração pequena: o seu telefone
    await r.click(conta, 'Agora, uma alteração pequena. Toque na sua conta, no alto à direita.');
    await p.getByRole('button', { name: 'Seus dados' }).waitFor();
    await r.wait(500);
    await r.act(
      async () => {
        await p.getByRole('button', { name: 'Seus dados' }).tap();
        await p.getByRole('tab', { name: 'Perfil' }).tap();
        await r.wait(500);
      },
      'Toque em Seus dados e depois em Perfil.',
      { target: p.getByRole('button', { name: 'Seus dados' }) },
    );
    const tel = p.getByRole('textbox', { name: /Telefone/ });
    await r.type(tel, '(21) 99999-0000', 'Em Telefone, digite o seu número. Assim a equipe sabe como falar com você.');
    const salvar = p.getByRole('button', { name: 'Salvar alterações' });
    await r.click(salvar, 'Toque em Salvar alterações.');
    await r.wait(800);
    await r.say('Pronto. A folha fecha sozinha e o número fica salvo. Dá para fazer muita coisa assim, no balcão da loja.', {
      point: [[conta, 'o número fica salvo']],
    });

    // Avisos no celular
    await r.say('Para receber os avisos no celular, como um pedido de orçamento novo, falta um passo.', {
      point: [[p.getByRole('button', { name: /Caixa de entrada/ }), 'os avisos']],
    });
    await r.say('No iPhone, abra o painel no Safari, toque em Compartilhar e depois em Adicionar à Tela de Início.');
    await r.say('Depois, abra o painel pelo ícone novo. No menu da sua conta, toque em Notificações e permita os avisos.', {
      point: [[conta, 'No menu da sua conta']],
    });
    await r.say('A partir daí, o celular avisa sozinho, mesmo com o painel fechado.', {
      point: [[p.getByRole('button', { name: /Caixa de entrada/ }), 'o celular avisa']],
    });

    // Off camera: put the phone number back as it was (empty).
    await api(r, 'PATCH', '/admin/api/me', { phone: '' });
  },
});
