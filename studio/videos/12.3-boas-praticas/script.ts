// 12.3 Boas práticas e o que evitar
// Short demonstrations, nothing changed: the editor's draft/publish controls (the publish popover is not opened: it
// lists other agents' pending changes and "Australian English"), Celular, Desfazer/Histórico, Sair, Usuários, the
// sign-in code screen with "Confiar neste dispositivo" (Funcionário Exemplo, password typed off camera, the code is
// never entered), and a test product left as Rascunho (if one of the product videos' examples is still there).
import { defineVideo } from '../../lib/rec';
import { morePrivacy, quietTours } from '../_m1-lib/helpers';
import { PEOPLE, use } from '../_m12-lib/helpers';

const SENHA = 'Boca-Exemplo-2026!';

export default defineVideo({
  id: '12.3',
  slug: 'boas-praticas',
  module: 12,
  title: 'Boas práticas e o que evitar',
  device: 'desktop',
  tip: 'Antes de publicar uma mudança grande, peça para o outro dar uma olhada no celular. Dois minutos de conferência evitam um erro no ar.',
  async run(r) {
    const p = r.page;
    await morePrivacy(r);
    await quietTours(r, 'off');

    await r.open('/store/edit');
    const publicar = p.getByRole('button', { name: /^Publicar/ }).first();
    await publicar.waitFor();
    await r.say('Marcelo, Roberta, para fechar, alguns cuidados que evitam dor de cabeça no dia a dia.');
    await r.say('Primeiro: o que você muda no editor fica como rascunho. Aqui em cima ele mostra se a página tem mudanças esperando.', {
      point: [[p.getByRole('button', { name: /Publicado ·|Rascunho ·|· (Publicado|Rascunho)/ }).first(), 'Aqui em cima']],
    });
    await r.say('Publique de propósito, quando terminar e conferir. É este botão.', {
      point: [[publicar, 'este botão']],
    });
    await r.say('Na seta ficam as opções. Prefira Só esta página, para não levar junto a mudança de outra pessoa.', {
      point: [[p.getByRole('button', { name: 'Opções de publicação' }), 'Na seta']],
    });
    await r.click(p.getByRole('radio', { name: 'Celular' }), 'Antes de publicar, veja como fica no celular. Clique em Celular.');
    await r.wait(800);
    await r.say('A maioria dos clientes abre o site pelo celular. Confira se nada ficou cortado ou fora do lugar.', {
      point: [[p.locator('main iframe'), 'pelo celular']],
    });
    await r.click(p.getByRole('radio', { name: 'Computador' }), 'Depois, volte para Computador.');
    await r.say('Errou alguma coisa? Desfazer volta o último passo, e Refazer faz de novo.', {
      point: [
        [p.getByRole('button', { name: /^Desfazer/ }), 'Desfazer'],
        [p.getByRole('button', { name: /^Refazer/ }), 'Refazer'],
      ],
    });
    await r.say('No relógio fica o Histórico de versões, para trazer a página de volta como estava antes.', {
      point: [[p.getByRole('button', { name: /^Histórico de versões/ }), 'No relógio']],
    });

    // Conta
    const conta = p.getByRole('button', { name: /– conta$/ });
    await r.click(conta, 'Agora, a sua conta. Clique no seu nome, aqui embaixo.');
    const sair = p.getByRole('menuitem', { name: 'Sair' });
    await sair.waitFor();
    await r.say('Num computador que não é seu, sempre clique em Sair quando terminar.', {
      point: [[sair, 'Sair']],
    });
    await p.keyboard.press('Escape');
    await r.wait(300);

    await r.open('/org/boca/users');
    const linha = p.getByRole('listitem').filter({ hasText: PEOPLE.funcionario.email });
    await linha.waitFor();
    await r.say('E nunca empreste a sua senha. Cada pessoa da loja entra com o próprio acesso, por convite, aqui em Usuários.', {
      point: [
        [p.getByRole('link', { name: 'Usuários', exact: true }).first(), 'aqui em Usuários'],
        [p.getByRole('button', { name: 'Convidar', exact: true }), 'por convite'],
      ],
    });
    await r.say('Assim vocês sabem quem mudou o quê, e tiram o acesso de alguém sem mexer nos outros.', {
      point: [[linha.getByRole('button').first(), 'quem mudou o quê']],
    });

    // A tela do código, num navegador que ainda não entrou
    const admin = { context: r.context, page: r.page };
    const vp = p.viewportSize()!;
    const ctx = await r.browser.newContext({ viewport: vp, screen: vp, deviceScaleFactor: 2, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', colorScheme: 'light' });
    await ctx.addInitScript({ content: 'window.__name = window.__name || function (f) { return f; };' });
    const lp = await ctx.newPage();
    lp.setDefaultTimeout(15_000);
    use(r, { context: ctx, page: lp });
    await r.open('/');
    await lp.getByRole('textbox', { name: 'E-mail' }).fill(PEOPLE.funcionario.email);
    await lp.getByRole('button', { name: 'Continuar' }).click();
    await lp.getByRole('textbox', { name: 'Senha' }).fill(SENHA);
    await lp.getByRole('button', { name: 'Entrar', exact: true }).click();
    const confiar = lp.getByRole('checkbox', { name: /Confiar neste dispositivo/ });
    await confiar.waitFor();
    await r.wait(600);
    await r.say('Ao entrar, depois da senha, o painel pede um código que chega por e-mail.', {
      point: [[lp.getByText(/Enviamos um código/), 'um código']],
    });
    await r.say('Confiar neste dispositivo pula o código por 30 dias. Marque só no seu celular ou no seu computador.', {
      point: [[confiar, 'Confiar neste dispositivo']],
    });
    await r.say('No computador do balcão, que todo mundo usa, deixe desmarcado.', {
      point: [[lp.getByText(/Não marque em computadores compartilhados/), 'deixe desmarcado']],
    });
    use(r, admin);
    await ctx.close().catch(() => {});

    // Dados de teste
    await r.open('/store/commerce/products');
    const teste = p.getByRole('row').filter({ hasText: '(exemplo)' }).first();
    await p.getByRole('columnheader', { name: 'Status' }).waitFor();
    if (await teste.isVisible().catch(() => false)) {
      await r.say('Por último, cuidado com testes. Um produto salvo como Publicado aparece na loja na hora.', {
        point: [[p.getByRole('cell', { name: 'Publicado', exact: true }).first(), 'Publicado']],
      });
      await r.say('Produto de teste fica como Rascunho, como este aqui, e é apagado quando o teste acaba.', {
        point: [[teste.getByRole('cell', { name: 'Rascunho', exact: true }), 'Rascunho']],
      });
    } else {
      await r.say('Por último, cuidado com testes. Um produto salvo como Publicado aparece na loja na hora. Teste como Rascunho e apague depois.', {
        point: [[p.getByRole('columnheader', { name: 'Status' }), 'Publicado']],
      });
    }
    await r.say('Com esses cuidados, o site fica sempre certinho para os clientes da Boca.');
  },
});
