// 2.2 Funções e permissões: quem pode fazer o quê
// Uses the example people: Funcionário Exemplo (Membro) goes from Editor to Colaborador on camera, then his own
// signed-in browser shows the locked Publicar. Every take starts with him back on Editor (off camera). He stays a
// Colaborador afterwards; the example people are removed when module 2/11/12 videos are done.
import { defineVideo } from '../../lib/rec';
import { morePrivacy, quietTours } from '../_m1-lib/helpers';
import { PEOPLE, ensureBeatrizInvite, ensurePerson, signInAs, use } from '../_m12-lib/helpers';

export default defineVideo({
  id: '2.2',
  slug: 'funcoes-e-permissoes',
  module: 2,
  title: 'Funções e permissões: quem pode fazer o quê',
  device: 'desktop',
  tip: 'Comece cada funcionário com menos acesso. Aumentar depois leva um minuto; consertar uma página publicada sem querer dá bem mais trabalho.',
  async run(r) {
    const p = r.page;
    await morePrivacy(r);
    await quietTours(r, 'off');
    // Off camera: Funcionário Exemplo an active Editor and Beatriz's invite pending (both removed after module 2).
    await ensurePerson(r, PEOPLE.funcionario, 'editor');
    await ensureBeatrizInvite(r);
    const admin = { context: r.context, page: r.page };
    // His browser, signed in off camera before the first step.
    const fe = await signInAs(r, PEOPLE.funcionario.email);

    const row = (email: string) => p.getByRole('listitem').filter({ hasText: email });
    const sheet = p.getByRole('dialog', { name: PEOPLE.funcionario.name });

    await r.open('/org/boca/users');
    await row(PEOPLE.beatriz.email).waitFor();
    await r.say('Marcelo, Roberta, cada pessoa do painel tem uma função. É a função que diz o que ela pode fazer.', {
      point: [[row('equipe.boca@').getByText('Administrador', { exact: true }).filter({ visible: true }).first(), 'uma função']],
    });
    await r.say('Na lista, cada linha mostra a função em Boca: Administrador ou Membro.', {
      point: [
        [row('equipe.boca@').getByText('Administrador', { exact: true }).filter({ visible: true }).first(), 'Administrador'],
        [row(PEOPLE.funcionario.email).getByText('Membro', { exact: true }).filter({ visible: true }).first(), 'Membro'],
      ],
    });
    await r.say('Um Membro tem também o site que ele abre e a função dele nesse site.', {
      point: [
        [row(PEOPLE.funcionario.email).getByText('Boca dos Parafusos', { exact: true }).filter({ visible: true }).first(), 'o site que ele abre'],
        [row(PEOPLE.funcionario.email).getByText('Editor', { exact: true }).filter({ visible: true }).first(), 'a função dele'],
      ],
    });
    await r.click(row(PEOPLE.funcionario.email).getByRole('button').first(), 'Vamos ver de perto. Clique em Funcionário Exemplo, um funcionário de exemplo.');
    await r.click(sheet.getByRole('tab', { name: 'Acesso' }), 'Clique no escudo, que é a aba Acesso.');
    await r.say('Em Função em Boca há três níveis: Proprietário, Administrador e Membro.', {
      point: [
        [sheet.getByRole('heading', { name: 'Função em Boca' }), 'Função em Boca'],
        [sheet.getByText('Proprietário', { exact: true }).filter({ visible: true }).first(), 'Proprietário'],
        [sheet.getByText('Administrador', { exact: true }).filter({ visible: true }).first(), 'Administrador'],
        [sheet.getByText('Membro', { exact: true }).filter({ visible: true }).first(), 'Membro'],
      ],
    });
    await r.say('Proprietário pode tudo, e só um Proprietário cria outro. Por isso este aviso.', {
      point: [
        [sheet.getByText('Proprietário', { exact: true }).filter({ visible: true }).first(), 'Proprietário pode tudo'],
        [sheet.getByText('Só um Proprietário pode tornar alguém Proprietário').filter({ visible: true }).first(), 'este aviso'],
      ],
    });
    await r.say('Administrador abre todos os sites e cuida das pessoas e dos domínios. É para os donos.', {
      point: [[sheet.getByText('Administrador', { exact: true }).filter({ visible: true }).first(), 'Administrador']],
    });
    await r.say('Membro só abre os sites que você liberar. É para a equipe da loja.', {
      point: [[sheet.getByRole('radio', { name: /^Membro/ }), 'Membro']],
    });
    const funcao = sheet.getByRole('combobox', { name: /Função em Boca dos Parafusos/ });
    await r.say('Embaixo, em Projetos, está o site que ele abre e a função dele ali: Editor.', {
      point: [
        [sheet.getByRole('heading', { name: 'Projetos' }), 'em Projetos'],
        [sheet.getByRole('listitem').filter({ hasText: 'Ajustar' }).getByText('Boca dos Parafusos', { exact: true }).filter({ visible: true }).first(), 'o site que ele abre'],
        [funcao, 'Editor'],
      ],
    });
    await r.say('Editor muda e publica páginas, textos e fotos sozinho.', { point: [[funcao, 'Editor']] });
    await r.click(funcao, 'Mas digamos que vocês querem conferir tudo antes de ir para o ar. Clique na função para trocar.');
    const lista = p.getByRole('listbox', { name: /Função em Boca dos Parafusos/ });
    await r.say('Estas são as funções do site, de Gerente até Atendimento.', {
      point: [
        [lista.getByRole('option', { name: 'Gerente' }), 'Gerente'],
        [lista.getByRole('option', { name: 'Atendimento' }), 'Atendimento'],
      ],
    });
    await r.click(lista.getByRole('option', { name: 'Colaborador' }), 'Escolha Colaborador.');
    await r.say('Colaborador muda textos e fotos, mas não publica. As mudanças ficam no rascunho até vocês publicarem.', {
      point: [[funcao, 'Colaborador']],
    });
    await r.click(sheet.getByRole('button', { name: 'Salvar', exact: true }), 'Clique em Salvar. Vale na hora.');

    // Do lado do funcionário
    use(r, fe);
    await r.open('/store/edit');
    const fp = r.page;
    await fp.getByRole('button', { name: 'Publicar' }).waitFor();
    await r.say('Agora, o editor do lado dele, entrando com a conta dele.', {
      point: [[fp.getByRole('button', { name: /– conta$/ }), 'a conta dele']],
    });
    const canvas = fp.frameLocator('main iframe');
    await r.say('Ele abre as páginas e muda textos e fotos como qualquer um.', {
      point: [
        [fp.getByRole('button', { name: 'Início', exact: true }), 'as páginas'],
        [canvas.getByText(/Parafusos\s*na medida/).filter({ visible: true }).first(), 'textos e fotos'],
      ],
    });
    await r.hover(fp.getByRole('button', { name: 'Publicar' }), 'Mas o botão Publicar está apagado, com um cadeado. Passe o mouse em cima.');
    await r.say('O aviso explica: ele não tem permissão para publicar, e as alterações ficam como rascunhos.', {
      point: [[fp.getByRole('tooltip').first(), 'O aviso']],
    });
    await r.say('Vocês veem o que ele mudou no Painel, em Aguardando publicação, e publicam quando estiver certo.');

    // De volta: as funções
    use(r, admin);
    await r.click(sheet.getByRole('button', { name: 'Fechar' }).last(), 'De volta à sua conta. Feche a ficha dele.');
    await r.click(p.getByRole('link', { name: /^Funções/ }), 'Para ver o que cada função faz, abra Funções.');
    const funcoes = (nome: string) => p.getByRole('listitem').filter({ has: p.getByRole('button', { name: `Editar ${nome}` }) });
    await r.say('Gerente cuida de quase tudo no dia a dia, inclusive da loja e dos orçamentos.', {
      point: [[funcoes('Gerente').getByText('Gerente', { exact: true }).filter({ visible: true }).first(), 'Gerente']],
    });
    await r.say('Editor muda e publica. Colaborador prepara, e outra pessoa publica.', {
      point: [
        [funcoes('Editor').getByText('Editor', { exact: true }).filter({ visible: true }).first(), 'Editor'],
        [funcoes('Colaborador').getByText('Colaborador', { exact: true }).filter({ visible: true }).first(), 'Colaborador'],
      ],
    });
    await r.say('Revisor só olha o site e comenta. Atendimento cuida das mensagens e dos pedidos, sem mexer no site.', {
      point: [
        [funcoes('Revisor').getByText('Revisor', { exact: true }).filter({ visible: true }).first(), 'Revisor'],
        [funcoes('Atendimento').getByText('Atendimento', { exact: true }).filter({ visible: true }).first(), 'Atendimento'],
      ],
    });
    await r.click(p.getByRole('button', { name: 'Editar Colaborador' }), 'Clique numa função para ver os detalhes. Aqui, Colaborador.');
    const ficha = p.getByRole('dialog', { name: 'Colaborador' });
    await r.say('Cada chave é uma permissão. Editar conteúdo está ligada, e Publicar está desligada.', {
      point: [
        [ficha.getByRole('switch', { name: 'Editar conteúdo' }), 'Editar conteúdo'],
        [ficha.getByRole('switch', { name: 'Publicar' }), 'Publicar'],
      ],
    });
    const loja = ficha.getByRole('heading', { name: 'Loja', exact: true });
    await r.scroll(loja, 'Mais abaixo, em Loja, ficam os produtos e os orçamentos.', { align: 0.15 });
    await r.say('Para responder orçamentos, a pessoa precisa de Gerenciar pedidos e orçamentos. O Gerente já vem com ela.', {
      point: [[ficha.getByRole('switch', { name: 'Gerenciar pedidos e orçamentos' }), 'Gerenciar pedidos e orçamentos']],
    });
    await r.say('Evite mudar as funções prontas: a mudança vale para todo mundo que tem a função.', {
      point: [[ficha.getByText(/As alterações valem para/), 'vale para todo mundo']],
    });
    await r.click(ficha.getByRole('contentinfo').getByRole('button', { name: 'Fechar' }), 'Feche sem mudar nada.');
    await r.say('Se precisar de uma mistura diferente, crie a sua em Nova função. Por exemplo, Balcão.', {
      point: [[p.getByRole('button', { name: /^Nova função Por exemplo/ }), 'Nova função']],
    });
    await r.click(p.getByRole('link', { name: /^Usuários/ }).last(), 'Volte para Usuários.');
    await r.say('A Beatriz, do vídeo anterior, foi convidada como Colaborador. É a escolha certa para quem está começando.', {
      point: [[row(PEOPLE.beatriz.email).getByText('Colaborador', { exact: true }).filter({ visible: true }).first(), 'como Colaborador']],
    });
    await fe.context.close().catch(() => {});
  },
});
