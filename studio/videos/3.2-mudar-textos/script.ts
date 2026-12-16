// 3.2 Mudar textos. On "Sobre nós": click a paragraph, type, the format bar, "Salvo", "Desfazer".
// Leaves one new sentence in the draft of "Sobre nós".
import { defineVideo } from '../../lib/rec';
import { SOBRE, atEnd, clean, resetPage, rest, scrollTo, selectWords, wordsAt } from '../_editar/lib';

export default defineVideo({
  id: '3.2',
  slug: 'mudar-textos',
  module: 3,
  title: 'Mudar textos',
  device: 'desktop',
  tip: 'Escreva do jeito que o cliente fala no balcão: "parafuso sextavado", "bucha 8". São essas palavras que ele digita no Google.',
  async run(r) {
    const p = r.page;
    await resetPage(r, SOBRE);
    await r.open(`/store/edit?doc=${SOBRE}`);
    await clean(p);
    const frame = p.frameLocator('main iframe');
    const story = frame.locator('[data-ve-section="s_story"]');
    const body = story.locator('[data-ve-bind="s:s_story:body"]');
    const para2 = body.locator('p').nth(1);
    await scrollTo(r, story); // the band at the top of this page is empty in the editor
    await rest(p);

    await r.say('Marcelo, Roberta: vamos mudar um texto na página Sobre nós. Ela já está aberta no editor.', {
      highlight: p.getByRole('complementary').first().getByRole('button', { name: 'Sobre nós', exact: true }),
    });
    await r.say('O texto da página aparece aqui no meio. Pense no que o cliente precisa saber, por exemplo, quando as lojas abrem.', {
      point: [[body, 'aqui no meio']],
    });
    await r.act(
      async () => {
        await atEnd(p, para2).click();
        await p.waitForTimeout(700);
        await clean(p);
      },
      'Clique no texto que você quer mudar. Ele ganha uma moldura e aparece a barra de formatação logo acima.',
      { target: atEnd(p, para2) },
    );
    await r.type(atEnd(p, para2), ' Abrimos de segunda a sábado nas duas lojas.', 'Agora é só digitar. Aqui, no fim do parágrafo, vamos avisar que as lojas abrem de segunda a sábado.', {
      clear: false,
    });
    const bold = p.getByRole('button', { name: /^Negrito/ });
    await r.say('Esta é a barra de formatação. Ela tem Negrito, Itálico, listas e Link.', {
      point: [
        [bold.locator('..'), 'barra de formatação'],
        [bold, 'Negrito'],
        [p.getByRole('button', { name: /^Itálico/ }), 'Itálico'],
        [p.getByRole('button', { name: 'Lista com marcadores' }), 'listas'],
        [p.getByRole('button', { name: /^Link/ }), 'Link'],
      ],
      zoom: bold.locator('..'),
    });
    await r.act(() => selectWords(para2, 'segunda a sábado'), 'Para destacar um trecho, selecione as palavras. Por exemplo, segunda a sábado.', {
      target: wordsAt(p, para2, 'segunda a sábado'),
      press: false,
    });
    await r.click(bold, 'E clique em Negrito. O trecho fica em destaque.');
    const banner = p.getByRole('banner').first();
    await r.say('Olhe no alto da tela. Não existe botão de salvar: o editor guarda cada mudança sozinho, e mostra quando está salvo.', {
      point: [
        [banner.getByRole('button', { name: /alteraç|Publicado/ }).first(), 'alto da tela'],
        [banner.getByRole('img', { name: /Salv/ }).first(), 'quando está salvo'],
      ],
    });
    const undo = p.getByRole('button', { name: /^Desfazer/ });
    await r.click(undo, 'Mudou de ideia? Clique em Desfazer, a seta para trás, aqui no canto. O negrito sai.', { highlight: true });
    await r.say('Cada clique em Desfazer volta um passo. Do lado fica Refazer, para quando você desfaz demais.', {
      highlight: p.getByRole('button', { name: /^Refazer/ }),
      zoom: true,
    });
    const done = p.getByRole('button', { name: 'Concluído', exact: true });
    if (await done.isVisible().catch(() => false)) await r.click(done, 'Quando terminar, clique em Concluído, ou simplesmente clique fora do texto.');
    else await r.act(() => p.keyboard.press('Escape'), 'Quando terminar, aperte Esc ou clique fora do texto.', { target: story.locator('img').first(), press: false });
    await rest(p);
    await r.say('No celular funciona do mesmo jeito. Toque uma vez para escolher a seção e toque de novo no texto para escrever.');
    await r.say('Pronto: o texto novo está na página. Por enquanto, ele fica só no rascunho. O cliente só vê depois que você publicar, e isso a gente mostra num próximo vídeo.', {
      highlight: para2,
    });
  },
});
