// 2.3 Pausar ou remover o acesso de alguém
// Rafael Exemplo is turned off, turned back on, then removed from Boca for real; Beatriz Exemplo's pending invite
// (from 2.1) is cancelled. Before the first step both are put back off camera (Rafael re-invited and accepted if a
// take removed him; Beatriz re-invited), so the video can be recorded again. Never touches Equipe Boca.
import { defineVideo } from '../../lib/rec';
import { morePrivacy, quietTours } from '../_m1-lib/helpers';
import { ORG, PEOPLE, PROJECT, ROLE_PERMISSIONS, api, ensurePerson, people } from '../_m12-lib/helpers';

export default defineVideo({
  id: '2.3',
  slug: 'pausar-ou-remover',
  module: 2,
  title: 'Pausar ou remover o acesso de alguém',
  device: 'desktop',
  tip: 'Alguém saiu da loja? Remova o acesso no mesmo dia. Vai voltar, como depois das férias? Use Desativar, que guarda tudo como estava.',
  async run(r) {
    const p = r.page;
    await morePrivacy(r);
    await quietTours(r, 'off');

    // Off camera: Rafael active (Editor) and Beatriz's invite pending, as after videos 1.1 and 2.1.
    await ensurePerson(r, PEOPLE.rafael, 'editor');
    if (!(await people(r)).some((u) => u.email === PEOPLE.beatriz.email)) {
      await api(r, 'POST', `/admin/api/orgs/${ORG}/invites`, {
        email: PEOPLE.beatriz.email,
        name: PEOPLE.beatriz.name,
        orgRole: 'member',
        language: 'pt-BR',
        projects: [{ projectId: PROJECT, roleId: 'contributor', permissions: ROLE_PERMISSIONS.contributor }],
      });
    }

    const vis = (l: ReturnType<typeof p.getByText>) => l.filter({ visible: true }).first();
    const row = (email: string) => p.getByRole('listitem').filter({ hasText: email });
    const sheet = p.getByRole('dialog', { name: PEOPLE.rafael.name });
    const abrirRafael = async (text: string) => {
      await r.click(row(PEOPLE.rafael.email).getByRole('button').first(), text);
      await sheet.waitFor();
    };

    await r.open('/org/boca/users');
    await row(PEOPLE.beatriz.email).waitFor();
    await r.say('Marcelo, Roberta, quando alguém sai da loja ou fica um tempo fora, vocês tiram o acesso aqui em Usuários.', {
      point: [[p.getByRole('link', { name: 'Usuários', exact: true }).first(), 'Usuários']],
    });
    await abrirRafael('Clique na pessoa. Aqui, Rafael Exemplo, um funcionário de exemplo.');
    await r.click(sheet.getByRole('tab', { name: 'Acesso' }), 'Abra Acesso, no escudo.');
    const conta = sheet.getByRole('heading', { name: 'Conta', exact: true });
    await r.scroll(conta, 'Desça até Conta. Aqui estão as duas saídas.', { align: 0.3 });
    await r.say('Desativar acesso é uma pausa. Ele não entra mais, mas as edições dele continuam, e dá para voltar atrás.', {
      point: [
        [vis(sheet.getByText('Desativar acesso', { exact: true })), 'Desativar acesso'],
        [vis(sheet.getByText(/As edições feitas continuam/)), 'as edições dele continuam'],
      ],
    });
    await r.say('Remover de Boca tira a pessoa de vez. Para voltar, só com um convite novo.', {
      point: [[vis(sheet.getByText('Remover de Boca', { exact: true })), 'Remover de Boca']],
    });
    await r.say('Desativar é para férias ou licença. Remover é para quem saiu da loja.', {
      point: [
        [sheet.getByRole('button', { name: 'Desativar', exact: true }), 'Desativar'],
        [sheet.getByRole('button', { name: 'Remover', exact: true }), 'Remover'],
      ],
    });

    // Pausar
    await r.click(sheet.getByRole('button', { name: 'Desativar', exact: true }), 'Vamos dar uma pausa no Rafael. Clique em Desativar.');
    const confirma = p.getByRole('alertdialog').or(p.getByRole('dialog', { name: /Desativar o acesso/ })).last();
    await r.say('O painel confirma: ele perde o acesso na hora, até você reativar.', {
      point: [[vis(confirma.getByText(/perde o acesso/)), 'perde o acesso na hora']],
    });
    await r.click(confirma.getByRole('button', { name: 'Desativar acesso' }), 'Clique em Desativar acesso.');
    await vis(sheet.getByText('Acesso desativado', { exact: true })).waitFor();
    await r.say('Pronto. Agora aparece Acesso desativado. Se o Rafael tentar entrar, o painel não abre para ele.', {
      point: [[vis(sheet.getByText('Acesso desativado', { exact: true })), 'Acesso desativado']],
    });
    await r.click(sheet.getByRole('button', { name: 'Fechar' }).last(), 'Feche a ficha.');
    await r.say('Na lista, ele aparece como Desativado. Fica fácil lembrar quem está em pausa.', {
      point: [[vis(row(PEOPLE.rafael.email).getByText('Desativado', { exact: true })), 'Desativado']],
    });

    // Voltar
    await abrirRafael('Quando ele voltar, abra a ficha dele de novo.');
    if (!(await sheet.getByRole('tab', { name: 'Acesso', selected: true }).isVisible().catch(() => false))) {
      await r.click(sheet.getByRole('tab', { name: 'Acesso' }), 'Abra Acesso.');
    }
    const ativar = sheet.getByRole('button', { name: 'Ativar', exact: true });
    await ativar.scrollIntoViewIfNeeded();
    await r.click(ativar, 'E clique em Ativar. Ele entra de novo com a mesma senha.');
    await sheet.getByRole('button', { name: 'Desativar', exact: true }).waitFor();

    // Remover
    await r.click(sheet.getByRole('button', { name: 'Remover', exact: true }), 'Agora, quando alguém sai de vez. Clique em Remover.');
    const remover = p.getByRole('alertdialog').or(p.getByRole('dialog', { name: /Remover Rafael/ })).last();
    await r.say('O aviso explica: a senha dele é apagada, mas o nome continua nas edições que ele fez.', {
      point: [
        [vis(remover.getByText(/a senha dela é excluída/)), 'a senha dele é apagada'],
      ],
    });
    await r.click(remover.getByRole('button', { name: 'Remover de Boca' }), 'Confirme em Remover de Boca.');
    await row(PEOPLE.rafael.email).waitFor({ state: 'detached' });
    await r.say('Ele saiu da lista. O que ele mudou no site continua lá, com o nome dele no histórico.', {
      point: [[p.getByRole('list').first(), 'saiu da lista']],
    });

    // Convite pendente
    const bia = row(PEOPLE.beatriz.email);
    await r.say('E um convite que ainda não foi aceito, como o da Beatriz? Ele também pode ser desfeito.', {
      point: [[vis(bia.getByText('Convidado', { exact: true })), 'ainda não foi aceito']],
    });
    await r.click(bia.getByRole('button', { name: 'Opções de convite' }), 'Clique nos três pontinhos do convite.');
    await r.click(p.getByRole('menuitem', { name: 'Cancelar convite' }), 'E em Cancelar convite.');
    const cancela = p.getByRole('alertdialog').or(p.getByRole('dialog', { name: /Cancelar este convite/ })).last();
    await r.click(cancela.getByRole('button', { name: 'Cancelar convite' }), 'Confirme. O link que ela recebeu para de funcionar.');
    await bia.waitFor({ state: 'detached' });

    // Você e o último Administrador
    await r.click(row('equipe.boca@').getByRole('button').first(), 'E a sua própria conta? Clique no seu nome.');
    const eu = p.getByRole('dialog', { name: 'Equipe Boca' });
    await r.click(eu.getByRole('tab', { name: 'Acesso' }), 'Abra Acesso.');
    await r.say('Aqui não há botões. Ninguém muda o próprio acesso: isso fica com outro Proprietário ou Administrador.', {
      point: [[vis(eu.getByText(/Um Proprietário ou Administrador de cada organização/)), 'outro Proprietário ou Administrador']],
    });
    await r.say('E o painel nunca deixa remover o último Administrador. Assim a Boca sempre tem alguém no comando.', {
      point: [[vis(eu.getByText('Administrador', { exact: true })), 'o último Administrador']],
    });
  },
});
