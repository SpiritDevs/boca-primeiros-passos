// 11.4 Clientes com conta (Membros)
// Off camera: the members' word is set to "cliente/clientes" (Membros › Configurações › Textos que os visitantes
// veem; that settings page still has English placeholders, so it isn't filmed) and put back at the end; a scratch
// page "Área do cliente" is created and deleted at the end. The example customer Cliente Exemplo
// (cliente@exemplo.com.br) was invited and accepted off camera; it is suspended and restored on camera.
import { defineVideo } from '../../lib/rec';
import { morePrivacy, quietTours } from '../_m1-lib/helpers';
import { api } from '../_m12-lib/helpers';

const PAGE = 'p_areacliente';

async function ops(r: Parameters<typeof api>[0], list: unknown[]) {
  return api(r, 'POST', '/admin/api/ops', { clientId: 'videos-11-4', batchId: `v114-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, ops: list });
}

export default defineVideo({
  id: '11.4',
  slug: 'clientes-com-conta',
  module: 11,
  title: 'Clientes com conta (Membros)',
  device: 'desktop',
  tip: 'Em Membros, Configurações, escrevam cliente e clientes nos textos que os visitantes veem. Assim o site fala a língua da loja, e não membros.',
  async run(r) {
    const p = r.page;
    await morePrivacy(r);
    await quietTours(r, 'off');
    await r.context.addInitScript({
      content: `try { localStorage.setItem('ve:consent', JSON.stringify({ v: 'no', at: Date.now(), purposes: [] })); } catch (e) {}`,
    });
    await r.context.route('**/_ve/release-v2.json', (route) => route.abort());

    // Off camera: the word "clientes", and the scratch page with no access rule.
    await ops(r, [{ op: 'site.set', path: 'settings.members', value: { labels: { member: 'cliente', members: 'clientes' } } }]);
    const boot = await api(r, 'GET', '/admin/api/bootstrap');
    if (boot.state.docs[PAGE]) await ops(r, [{ op: 'doc.delete', docId: PAGE }]);
    const now = new Date().toISOString();
    await ops(r, [
      { op: 'doc.create', doc: { id: PAGE, kind: 'page', title: 'Área do cliente', slug: 'area-do-cliente', template: 'boca-oficina:blank', nav: 'unlinked', order: 99, parentId: null, sections: [], rev: 0, publishedRev: null, createdAt: now, updatedAt: now } },
      { op: 'section.insert', docId: PAGE, index: 0, section: { id: 's_area', type: 'boca-oficina:page', preset: 'default', data: { heading: 'Área do cliente', body: 'Condições especiais e pedidos frequentes para clientes cadastrados da Boca dos Parafusos.', primaryCta: { label: 'Falar no WhatsApp', href: 'https://wa.me/5521999487351', newTab: true } } } },
    ]);

    try {
      // 1. O lado do cliente
      await r.openSite('/');
      const entrar = p.getByRole('link', { name: 'Entrar' }).first();
      await entrar.waitFor();
      await r.say('Marcelo, Roberta, os clientes podem ter uma conta no site da Boca. Eles entram por aqui, em Entrar.', {
        point: [[entrar, 'em Entrar']],
      });
      await r.say('Com a conta, o cliente guarda as listas de compras e acompanha os pedidos.', {
        point: [[p.getByRole('link', { name: 'Minhas listas' }).first(), 'as listas de compras']],
      });

      // 2. A lista no painel
      await r.open('/store/members');
      const linha = p.getByRole('button', { name: /^Cliente Exemplo/ });
      await linha.waitFor();
      await r.say('No painel, essas contas ficam em Complementos, Membros.', {
        point: [[p.getByRole('link', { name: 'Membros', exact: true }).first(), 'Membros']],
      });
      await r.say('Cada linha é um cliente com conta. Aqui, um cliente de exemplo. O botão Convidar chama um cliente por e-mail.', {
        point: [
          [linha, 'Cada linha'],
          [p.getByRole('button', { name: 'Convidar', exact: true }), 'Convidar'],
        ],
      });
      await r.click(p.getByRole('button', { name: 'Filtros' }), 'Para achar quem espera aprovação, clique no ícone dos filtros.');
      await r.click(p.getByRole('button', { name: 'Status' }), 'Depois em Status.');
      await r.say('Em Aguardando aprovação ficam os cadastros novos, quando vocês escolhem aprovar cada um.', {
        point: [[p.getByRole('menuitem', { name: 'Aguardando aprovação' }), 'Aguardando aprovação']],
      });
      await p.keyboard.press('Escape');
      await r.wait(300);

      // 3. A ficha e Suspender
      await r.click(linha, 'Clique no cliente para abrir a ficha.');
      const ficha = p.getByRole('dialog', { name: 'Membro' });
      await ficha.getByRole('button', { name: 'Suspender' }).waitFor();
      await r.say('Aqui ficam o nome, o e-mail e o CPF ou CNPJ, para a nota fiscal sair no nome certo.', {
        point: [
          [ficha.getByRole('textbox', { name: 'Nome' }), 'o nome'],
          [ficha.getByRole('textbox', { name: 'E-mail' }), 'o e-mail'],
          [ficha.getByRole('textbox', { name: 'CPF ou CNPJ' }), 'o CPF ou CNPJ'],
        ],
      });
      await r.click(ficha.getByRole('button', { name: 'Suspender' }), 'Se precisar bloquear um cliente, clique em Suspender.');
      const confirma = p.getByRole('dialog', { name: /^Suspender Cliente Exemplo/ });
      await r.say('O aviso explica: ele sai de todos os aparelhos e não entra mais, mas nada é apagado.', {
        point: [[confirma.getByText(/desconectada de todos os dispositivos/), 'O aviso']],
      });
      await r.click(confirma.getByRole('button', { name: 'Suspender', exact: true }), 'Confirme em Suspender.');
      await r.wait(800);
      const volta = ficha.getByRole('button', { name: /Restaurar|Reativar|Ativar/ }).first();
      await volta.waitFor();
      await r.say('Agora a ficha mostra que ele está suspenso. Para devolver o acesso, é este botão.', {
        point: [[volta, 'este botão']],
      });
      await r.click(volta, 'Clique para o cliente voltar a entrar.');
      await r.wait(800);
      const confirma2 = p.getByRole('dialog').filter({ has: p.getByRole('button', { name: /Restaurar|Reativar|Ativar/ }) }).last();
      if (await confirma2.isVisible().catch(() => false) && !(await ficha.getByRole('button', { name: 'Suspender' }).isVisible().catch(() => false))) {
        await r.click(confirma2.getByRole('button', { name: /Restaurar|Reativar|Ativar/ }).last(), 'E confirme.');
      }
      await ficha.getByRole('button', { name: 'Suspender' }).waitFor();
      await r.click(ficha.getByRole('button', { name: 'Fechar' }).last(), 'Pronto, ele voltou. Feche a ficha.');

      // 4. Uma página só para clientes
      await r.open(`/store/edit?doc=${PAGE}`);
      const side = p.getByRole('complementary').first();
      const pagina = side.getByRole('button', { name: /^Área do cliente/ }).first();
      await pagina.waitFor();
      await r.say('Agora, uma página só para clientes com conta. Aqui, uma página de teste: Área do cliente.', {
        point: [[pagina, 'Área do cliente']],
      });
      await r.click(side.getByRole('button', { name: 'Opções de Área do cliente' }), 'Clique nos três pontinhos da página.');
      await r.click(p.getByRole('menuitem', { name: 'Configurações da página' }), 'Escolha Configurações da página.');
      const insp = p.getByRole('complementary', { name: 'Inspetor' });
      const acesso = insp.getByRole('combobox', { name: 'Acesso para' });
      await acesso.waitFor();
      await acesso.scrollIntoViewIfNeeded();
      await r.say('Lá embaixo fica Quem pode abrir esta página. Em Acesso para está Todos: qualquer visitante abre.', {
        point: [
          [insp.getByRole('heading', { name: 'Quem pode abrir esta página' }), 'Quem pode abrir esta página'],
          [acesso, 'Todos'],
        ],
      });
      await r.wait(500);
      await acesso.scrollIntoViewIfNeeded();
      await r.click(acesso, 'Clique para trocar.');
      await r.click(p.getByRole('option', { name: 'Clientes' }), 'E escolha Clientes.');
      await r.wait(600);
      await r.say('Pronto. Agora só clientes conectados abrem a página. Quem não entrou é convidado a entrar.', {
        point: [[acesso, 'só clientes conectados']],
      });
      await r.say('Como toda página, a mudança vai para o site quando vocês publicam.', {
        point: [[p.getByRole('button', { name: /^Publicar/ }).first(), 'quando vocês publicam']],
      });
    } finally {
      // Off camera: delete the scratch page and put the members' word back.
      await ops(r, [{ op: 'doc.delete', docId: PAGE }]).catch(() => {});
      await ops(r, [{ op: 'site.set', path: 'settings.members', value: null }]).catch(() => {});
    }
  },
});
