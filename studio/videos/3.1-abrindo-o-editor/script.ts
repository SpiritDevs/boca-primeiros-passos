// 3.1 Abrindo o editor e se orientando. Home page only, no edits.
import type { Locator, Page } from 'playwright';
import { defineVideo, type Rec } from '../../lib/rec';

/** Close onboarding tours and one-time tips ("Agora não", "Entendi") so they don't cover the screen. */
async function clean(p: Page) {
  for (let i = 0; i < 3; i++) {
    let hit = false;
    for (const name of ['Agora não', 'Entendi']) {
      const b = p.getByRole('button', { name, exact: true }).first();
      if (await b.isVisible().catch(() => false)) {
        await b.click().catch(() => {});
        hit = true;
        await p.waitForTimeout(400);
      }
    }
    if (!hit) break;
  }
}

/** Park the real mouse on an empty part of the top bar so no hover tooltip or outline shows. */
async function rest(p: Page) {
  await p.mouse.move(560, 28);
  await p.waitForTimeout(300);
}

/** Click with the cursor on the target, then close any tip it opened, before the after-shot. */
async function press(r: Rec, target: Locator, text: string, opts: Parameters<Rec['act']>[2] = {}) {
  return r.act(
    async () => {
      await target.click();
      await r.page.waitForTimeout(900);
      await clean(r.page);
      await rest(r.page);
    },
    text,
    { target, ...opts },
  );
}

export default defineVideo({
  id: '3.1',
  slug: 'abrindo-o-editor',
  module: 3,
  title: 'Abrindo o editor e se orientando',
  device: 'desktop',
  tip: 'Antes de publicar qualquer mudança, dê uma olhada no modo Celular. Quem procura parafuso na obra quase sempre está com o telefone na mão.',
  async run(r) {
    const p = r.page;
    await r.open('/store');
    await clean(p);
    const side = p.getByRole('complementary').first();
    const editar = p.getByRole('link', { name: /Editar site/ }).first();
    await r.say('Marcelo, Roberta: este é o Painel do site. Para mudar textos, fotos e páginas, vocês usam o editor.', { highlight: editar });
    await press(r, editar, 'Clique em Editar site, aqui no alto da barra lateral.');
    await p.getByRole('tab', { name: 'Páginas' }).waitFor();
    await clean(p);
    const frame = p.frameLocator('main iframe');
    await frame.locator('header, section').first().waitFor();
    await r.say('Este é o editor. No meio está o site, do jeito que o cliente vê. Ele abre na página inicial.', {
      highlight: p.locator('main').first(),
    });

    const nav = p.getByRole('complementary').first();
    await r.say('À esquerda fica a barra lateral. Na aba Páginas estão todas as páginas do site: as da navegação principal, que aparecem no menu, e as sem link.', {
      highlight: nav,
    });
    const itaipu = nav.getByRole('button', { name: 'Loja Itaipu', exact: true });
    await press(r, itaipu, 'Para abrir uma página, é só clicar nela. Esta é a página da Loja Itaipu.');
    await press(r, nav.getByRole('button', { name: 'Início', exact: true }), 'Para voltar, clique em Início.');

    await press(r, p.getByRole('tab', { name: 'Coleções' }), 'A aba Coleções guarda listas que se repetem no site. A Boca ainda não usa: os produtos ficam na loja, no Comércio.');
    await r.say('Estilos tem as cores e as letras do site. Uma mudança ali vale para todas as páginas, então o melhor é deixar como está.', {
      highlight: p.getByRole('tab', { name: 'Estilos' }),
      zoom: side,
    });
    await press(r, p.getByRole('tab', { name: 'Arquivos' }), 'Em Arquivos ficam as fotos e os documentos do site. Dá para arrastar uma foto direto para a página.');
    await press(r, p.getByRole('tab', { name: 'Páginas' }), 'Agora, de volta às Páginas.');

    // The inspector: select a section, open its settings.
    const shortcuts = frame.locator('[data-ve-section="s_aisles"] .bo-title');
    await press(r, shortcuts, 'Clique numa parte da página para selecioná-la. Aparece uma moldura azul e, no canto, as ferramentas daquela seção.', {
      at: 0.4,
    });
    await press(r, p.getByRole('button', { name: 'Configurações da seção' }), 'O último botão abre as configurações da seção.');
    const insp = p.getByRole('complementary', { name: 'Inspetor' });
    await r.say('Este painel à direita mostra as configurações da seção. Na aba Conteúdo ficam os textos e os links. Na aba Design, as cores e o espaçamento.', {
      highlight: insp,
    });
    await r.act(async () => {
      await p.keyboard.press('Escape');
      await p.waitForTimeout(500);
      await p.keyboard.press('Escape');
      await clean(p);
      await rest(p);
    }, 'Para fechar, aperte Esc ou clique no X.');

    // Devices
    const devices = p.getByRole('radiogroup', { name: 'Dispositivo' });
    await r.say('No alto ficam três botões: Computador, Tablet e Celular. Eles mostram a página em cada tamanho de tela.', { highlight: devices, zoom: true });
    await press(r, p.getByRole('radio', { name: 'Celular' }), 'Clique em Celular para ver o site como no telefone do cliente.');
    await r.say('A página se ajusta sozinha à tela menor. O menu vira esta barra embaixo.', { hold: 0.5 });
    await press(r, p.getByRole('radio', { name: 'Tablet' }), 'Este é o Tablet.');
    await press(r, p.getByRole('radio', { name: 'Computador' }), 'E Computador volta ao tamanho normal.');

    // Prévia
    await press(r, p.getByRole('button', { name: /Prévia/ }), 'O botão Prévia esconde as ferramentas do editor. Assim você navega pelo site como um visitante, clicando nos links.');
    await r.act(async () => {
      await p.keyboard.press('Escape');
      await p.waitForTimeout(800);
      await clean(p);
      await rest(p);
    }, 'Para sair da prévia, aperte Esc.');

    const banner = p.getByRole('banner').first();
    await r.say('No meio da barra de cima aparece o estado da página. Não existe botão de salvar: o editor guarda tudo sozinho, enquanto você trabalha.', {
      highlight: banner.getByRole('img', { name: 'Salvo' }).locator('..'),
      zoom: true,
    });
    await r.act(
      async () => {
        await p.getByRole('button', { name: 'Voltar ao painel' }).click();
        await p.getByRole('link', { name: /Editar site/ }).first().waitFor();
        await clean(p);
        await rest(p);
      },
      'Para sair do editor, clique na seta Voltar ao painel. No próximo vídeo, a gente muda um texto de verdade.',
      { target: p.getByRole('button', { name: 'Voltar ao painel' }) },
    );
  },
});
