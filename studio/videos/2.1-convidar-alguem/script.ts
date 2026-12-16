// 2.1 Convidar alguém da equipe
// Invites "Beatriz Exemplo" (beatriz@exemplo.com.br) as a Membro / Colaborador. The invite stays pending for 2.2 and
// is cancelled in 2.3 (or by hand afterwards).
import { defineVideo } from '../../lib/rec';
import { morePrivacy, quietTours } from '../_m1-lib/helpers';

const EMAIL = process.env.EMAIL ?? 'beatriz@exemplo.com.br';
const NAME = process.env.NAME ?? 'Beatriz Exemplo';

export default defineVideo({
  id: '2.1',
  slug: 'convidar-alguem',
  module: 2,
  title: 'Convidar alguém da equipe',
  device: 'desktop',
  tip: 'Mande o link do convite numa conversa só com a pessoa, nunca num grupo do WhatsApp. O link funciona uma vez, para quem abrir primeiro.',
  async run(r) {
    const p = r.page;
    await morePrivacy(r);
    await quietTours(r, 'off');
    const dlg = p.getByRole('dialog', { name: 'Convidar alguém' });

    await r.open('/org/boca/users');
    await r.say('Marcelo, Roberta, cada pessoa da loja deve ter o próprio acesso ao painel. Isso se faz em Usuários.', {
      point: [[p.getByRole('link', { name: 'Usuários', exact: true }).first(), 'Usuários']],
    });
    await r.say('A lista mostra quem já entra no painel e a função de cada um.', {
      point: [
        [p.getByRole('listitem').first(), 'quem já entra'],
        [p.getByRole('listitem').first().getByText('Administrador', { exact: true }), 'a função'],
      ],
    });
    await r.click(p.getByRole('button', { name: 'Convidar', exact: true }), 'Para chamar alguém novo, clique em Convidar.');
    await r.type(dlg.getByRole('textbox', { name: 'E-mail' }), EMAIL, 'Digite o e-mail da pessoa. Aqui, uma funcionária de exemplo.');
    await r.type(dlg.getByRole('textbox', { name: 'Nome (opcional)' }), NAME, 'E o nome dela.');
    await r.say('Agora, a função em Boca. Administrador vê tudo, até pessoas e domínios. Membro só abre os sites que você liberar.', {
      point: [
        [dlg.getByText('Função em Boca', { exact: true }), 'a função em Boca'],
        [dlg.getByText('Administrador', { exact: true }), 'Administrador'],
        [dlg.getByText('Membro', { exact: true }), 'Membro'],
      ],
    });
    await r.say('Para quem trabalha no balcão, Membro basta. Ele já vem marcado.', {
      point: [[dlg.getByRole('radio', { name: /^Membro/ }), 'já vem marcado']],
    });
    const funcao = dlg.getByRole('combobox', { name: /Função em Boca dos Parafusos/ });
    await r.say('Embaixo, em Projetos, fica a função dela no site. Agora está Editor, que muda e publica.', {
      point: [
        [dlg.getByText('Projetos', { exact: true }), 'em Projetos'],
        [funcao, 'Editor'],
      ],
    });
    await r.click(funcao, 'Clique na função para trocar.');
    await r.click(p.getByRole('option', { name: 'Colaborador' }), 'Escolha Colaborador.');
    await r.say('Colaborador prepara as mudanças e manda fotos, mas não publica. Vocês conferem e publicam.', {
      point: [[funcao, 'Colaborador']],
    });
    await r.click(dlg.getByRole('button', { name: 'Criar convite' }), 'Clique em Criar convite.');
    await p.getByRole('heading', { name: 'Convite pronto' }).waitFor();
    await r.say('Pronto. O convite já foi por e-mail. O link vale por sete dias e só funciona uma vez.', {
      point: [
        [dlg.getByText(/Enviamos o convite por e-mail/), 'já foi por e-mail'],
        [dlg.getByRole('textbox').first(), 'O link'],
      ],
    });
    await r.click(dlg.getByRole('button', { name: 'Copiar' }), 'Para mandar pelo WhatsApp, clique em Copiar.');
    await r.say('Agora é só colar o link numa conversa do WhatsApp com a pessoa.', {
      point: [[dlg.getByRole('button', { name: /Copiar|Copiado/ }), 'colar o link']],
    });
    await r.click(dlg.getByRole('button', { name: 'Concluído' }), 'Clique em Concluído.');
    const linha = p.getByRole('listitem').filter({ hasText: EMAIL });
    await r.say('Ela já aparece na lista como Convidado, até aceitar o convite.', {
      point: [[linha.getByText('Convidado', { exact: true }), 'Convidado']],
    });
    await r.say('Se ela perder o link, este botão copia de novo.', {
      point: [[linha.getByRole('button', { name: 'Copiar link de convite' }), 'este botão']],
    });
    await r.click(linha.getByRole('button', { name: 'Opções de convite' }), 'E nos três pontinhos ficam as opções do convite.');
    await r.say('Reenviar manda o e-mail outra vez. Cancelar convite desfaz o convite.', {
      point: [
        [p.getByRole('menuitem', { name: 'Reenviar' }), 'Reenviar'],
        [p.getByRole('menuitem', { name: 'Cancelar convite' }), 'Cancelar convite'],
      ],
    });
    await p.keyboard.press('Escape');
  },
});
