// 3.1 Abrindo o editor e se orientando. Home page only, no edits.
import { defineVideo } from '../../lib/rec';
import { clean, press, rest } from '../_editar/lib';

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
    await rest(p, 700, 400);
    const editar = p.getByRole('link', { name: /Editar site/ }).first();
    await r.say('Marcelo, Roberta: este é o Painel do site. Para mudar textos, fotos e páginas, vocês usam o editor.', {
      point: [
        [p.getByRole('link', { name: 'Painel', exact: true }).first(), 'Painel do site'],
        [editar, 'o editor'],
      ],
    });
    await press(r, editar, 'Clique em Editar site, aqui no alto da barra lateral.');
    await p.getByRole('tab', { name: 'Páginas' }).waitFor();
    await clean(p);
    await rest(p);
    const side = p.getByRole('complementary').first();
    const frame = p.frameLocator('main iframe');
    await frame.locator('section').first().waitFor();
    await r.say('Este é o editor. No meio está o site, do jeito que o cliente vê. Ele abre na página inicial.', {
      point: [
        [frame.locator('section').first(), 'No meio está o site'],
        [side.getByRole('button', { name: 'Início', exact: true }), 'página inicial'],
      ],
    });
    await r.say('À esquerda, na aba Páginas, ficam as páginas do site, organizadas em grupos.', {
      point: [
        [p.getByRole('tab', { name: 'Páginas' }), 'aba Páginas'],
        [side.getByText('Navegação principal', { exact: true }), 'organizadas em grupos'],
        [side.getByText('Sem link', { exact: true }), 'grupos'],
      ],
    });
    await r.say('O menu de cima da Boca é o mega menu de Departamentos. Você muda ele em Editar mega menu.', {
      point: [
        [frame.getByRole('button', { name: /Departamentos/ }).or(frame.getByText('Departamentos', { exact: true })).first(), 'mega menu de Departamentos'],
        [side.getByRole('button', { name: /Editar mega menu/ }).or(side.getByText('Editar mega menu')).first(), 'Editar mega menu'],
      ],
    });
    await press(r, side.getByRole('button', { name: 'Loja Itaipu', exact: true }), 'Para abrir uma página, é só clicar nela. Esta é a página da Loja Itaipu.');
    await press(r, side.getByRole('button', { name: 'Início', exact: true }), 'Para voltar, clique em Início.');

    // The other tabs
    await r.say('Do lado de Páginas ficam outras três abas: Coleções, Estilos e Arquivos.', {
      point: [
        [p.getByRole('tab', { name: 'Coleções' }), 'Coleções'],
        [p.getByRole('tab', { name: 'Estilos' }), 'Estilos'],
        [p.getByRole('tab', { name: 'Arquivos' }), 'Arquivos'],
      ],
    });
    await press(r, p.getByRole('tab', { name: 'Coleções' }), 'Clique em Coleções.');
    await r.say('Coleções guarda listas que se repetem no site, como lugares, ofertas ou pessoas. A Boca ainda não usa: os produtos ficam na loja.', {
      point: [[side.getByRole('button', { name: /^Nova coleção/ }).last(), 'listas que se repetem']],
    });
    await r.say('Estilos tem as cores e as letras do site. Uma mudança ali vale para todas as páginas, então o melhor é deixar como está.', {
      highlight: p.getByRole('tab', { name: 'Estilos' }),
    });
    await press(r, p.getByRole('tab', { name: 'Arquivos' }), 'Agora, Arquivos.');
    await r.say('Aqui ficam as fotos e os documentos do site. Dá para arrastar uma foto daqui direto para a página.', {
      point: [
        [side.getByRole('button', { name: /\.(webp|png|jpe?g)$/ }).first(), 'as fotos'],
        [frame.locator('section').nth(1), 'direto para a página'],
      ],
    });
    await press(r, p.getByRole('tab', { name: 'Páginas' }), 'E de volta às Páginas.');

    // Selecting a section and its settings
    const title = frame.locator('[data-ve-section="s_aisles"] .bo-title');
    await press(r, title, 'Clique numa parte da página para selecioná-la.', { at: 0.5 });
    const section = frame.locator('[data-ve-section="s_aisles"]');
    await r.say('Aparece uma moldura azul em volta da seção e, no canto, as ferramentas dela: mover, duplicar, ocultar e excluir.', {
      point: [
        [section, 'moldura azul'],
        [p.getByRole('button', { name: 'Arraste para mover' }), 'mover'],
        [p.getByRole('button', { name: 'Duplicar' }), 'duplicar'],
        [p.getByRole('button', { name: 'Ocultar do site' }), 'ocultar'],
        [p.getByRole('button', { name: 'Excluir' }), 'excluir'],
      ],
    });
    await press(r, p.getByRole('button', { name: 'Configurações da seção' }), 'O último botão, Configurações da seção, abre um painel à direita.');
    const insp = p.getByRole('complementary', { name: 'Inspetor' });
    await r.say('Na aba Conteúdo ficam os textos e os links da seção. Na aba Design, as cores e o espaçamento.', {
      point: [
        [insp.getByRole('tab', { name: 'Conteúdo' }), 'aba Conteúdo'],
        [insp.getByRole('textbox').first(), 'os textos'],
        [insp.getByRole('tab', { name: 'Design' }), 'aba Design'],
      ],
    });
    await r.act(
      async () => {
        await p.keyboard.press('Escape');
        await p.waitForTimeout(500);
        await p.keyboard.press('Escape');
        await clean(p);
        await rest(p);
      },
      'Para fechar, aperte Esc ou clique no X.',
      { target: insp.getByRole('button', { name: /^Fechar/ }), press: false },
    );

    // Devices
    await r.say('No alto ficam três botões: Computador, Tablet e Celular. Eles mostram a página em cada tamanho de tela.', {
      point: [
        [p.getByRole('radio', { name: 'Computador' }), 'Computador'],
        [p.getByRole('radio', { name: 'Tablet' }), 'Tablet'],
        [p.getByRole('radio', { name: 'Celular' }), 'Celular'],
      ],
    });
    await press(r, p.getByRole('radio', { name: 'Celular' }), 'Clique em Celular para ver o site como no telefone do cliente.');
    await r.say('A página se ajusta sozinha à tela menor: as fotos e os textos se reorganizam.', {
      point: [[frame.locator('section').first(), 'as fotos e os textos']],
    });
    await press(r, p.getByRole('radio', { name: 'Tablet' }), 'Este é o Tablet.');
    await press(r, p.getByRole('radio', { name: 'Computador' }), 'E Computador volta ao tamanho normal.');

    // Prévia
    await press(r, p.getByRole('button', { name: /^Prévia/ }), 'O botão Prévia esconde as ferramentas do editor.');
    const exit = p.getByRole('button', { name: /Sair da prévia/ });
    await r.say('Assim você navega pelo site como um visitante, e pode clicar nos links à vontade.', {
      point: [[p.frameLocator('iframe[title="Draft preview"]').getByRole('link', { name: 'Parafusos', exact: true }).first(), 'clicar nos links']],
    });
    await r.act(
      async () => {
        await p.keyboard.press('Escape');
        await p.waitForTimeout(800);
        await clean(p);
        await rest(p);
      },
      'Para sair, aperte Esc ou clique em Sair da prévia.',
      { target: exit, press: false },
    );

    const banner = p.getByRole('banner').first();
    await r.say('No meio da barra de cima aparece o estado da página. E não existe botão de salvar: o editor guarda tudo sozinho, enquanto você trabalha.', {
      point: [
        [banner.getByRole('button', { name: /Publicado|alteraç/ }).first(), 'estado da página'],
        [banner.getByRole('img', { name: 'Salvo' }), 'guarda tudo sozinho'],
      ],
    });
    await r.act(
      async () => {
        await p.getByRole('button', { name: 'Voltar ao painel' }).click();
        await p.getByRole('link', { name: /Editar site/ }).first().waitFor();
        await clean(p);
        await rest(p, 700, 400);
      },
      'Para sair do editor, clique na seta Voltar ao painel. No próximo vídeo, a gente muda um texto de verdade.',
      { target: p.getByRole('button', { name: 'Voltar ao painel' }) },
    );
  },
});
