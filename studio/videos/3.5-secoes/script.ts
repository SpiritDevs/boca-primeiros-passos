// 3.5 Seções: adicionar, mover, copiar, ocultar e excluir. On "Perguntas frequentes". The page is put back to its
// published original at the start and at the end (off camera).
import { defineVideo } from '../../lib/rec';
import { FAQ, clean, press, resetPage, rest, spot } from '../_editar/lib';

export default defineVideo({
  id: '3.5',
  slug: 'secoes',
  module: 3,
  title: 'Seções: adicionar, mover, copiar, ocultar e excluir',
  device: 'desktop',
  tip: 'Vai fechar num feriado? Monte o aviso numa seção, deixe oculta e mostre só na véspera. No dia seguinte, oculte de novo.',
  async run(r) {
    const p = r.page;
    await resetPage(r, FAQ);
    await r.open(`/store/edit?doc=${FAQ}`);
    await clean(p);
    await r.wait(1500);
    await clean(p);
    const frame = p.frameLocator('iframe[title="Tela da página"]');
    const hero = frame.locator('[data-ve-section="s_hero"]');
    const faq = frame.locator('[data-ve-section="s_faq"]');
    const cta = frame.locator('[data-ve-section="s_cta"]');
    const added = frame.locator('section[data-ve-type="boca-oficina:faq"]:not([data-ve-section="s_faq"])');
    await hero.evaluate((el) => el.scrollIntoView({ block: 'start' }));
    await r.wait(800);
    await rest(p);

    await r.say('Marcelo, Roberta: cada página é feita de seções, faixas uma embaixo da outra. Aqui tem o título da página e, logo abaixo, as perguntas.', {
      point: [
        [hero, 'título da página'],
        [faq, 'as perguntas'],
      ],
    });
    // Show the "Adicionar seção" button on the line between the questions and the WhatsApp band.
    await r.act(
      async () => {
        await cta.evaluate((el) => el.scrollIntoView({ block: 'center' }));
        await p.waitForTimeout(800);
        const bb = await cta.boundingBox();
        if (!bb) throw new Error('no cta box');
        await p.mouse.move(bb.x + bb.width / 2, bb.y + 6);
        await p.waitForTimeout(250);
        await p.mouse.move(bb.x + bb.width / 2, bb.y + 2);
        await p.getByRole('button', { name: 'Adicionar seção', exact: true }).waitFor();
        await p.waitForTimeout(500);
      },
      'Para acrescentar uma seção, passe o mouse na linha entre duas seções. Aparece o botão Adicionar seção.',
      { target: spot(cta, 0.5, 0.01), press: false },
    );
    const addBtn = p.getByRole('button', { name: 'Adicionar seção', exact: true });
    await r.act(
      async () => {
        await addBtn.click();
        await p.getByRole('dialog', { name: 'Adicionar seção' }).waitFor();
        await p.waitForTimeout(1200);
        await clean(p);
      },
      'Clique nele. No celular, selecione uma seção e toque em Adicionar.',
      { target: addBtn },
    );
    const lib = p.getByRole('dialog', { name: 'Adicionar seção' });
    const faqCat = lib.getByRole('button', { name: /^Perguntas frequentes \d+/ });
    await r.say('Abre a biblioteca de seções. À esquerda ficam os tipos: destaques, textos, formulários, perguntas frequentes e muitos outros.', {
      point: [
        [lib.getByRole('button', { name: /^Destaques \d+/ }), 'destaques'],
        [lib.getByRole('button', { name: /^Texto e mídia \d+/ }), 'textos'],
        [lib.getByRole('button', { name: /^Formulários \d+/ }).first(), 'formulários'],
        [faqCat, 'perguntas frequentes'],
      ],
    });
    await press(r, faqCat, 'Clique em Perguntas frequentes.');
    const card = lib.getByRole('button', { name: /^Inserir (Perguntas sobre orçamento|Quote questions)/ }).first();
    await r.say('A primeira foi desenhada para a Boca: perguntas sobre como pedir orçamento. Cada seção já vem com um texto de exemplo.', {
      point: [[card, 'desenhada para a Boca']],
    });
    await r.act(
      async () => {
        await card.click();
        await added.first().waitFor({ timeout: 15_000 });
        await p.waitForTimeout(1500);
        await clean(p);
        await added.first().evaluate((el) => el.scrollIntoView({ block: 'center' }));
        await p.waitForTimeout(600);
        await rest(p);
      },
      'Clique nela para inserir.',
      { target: card },
    );
    await r.say('A seção nova entra no lugar marcado, já selecionada. Depois é só trocar os textos, como no vídeo de textos.', {
      point: [[added.first().locator('h2').first(), 'seção nova']],
    });

    // Move, copy, hide, delete
    const up = p.getByRole('button', { name: /^Mover para cima/ });
    const drag = p.getByRole('button', { name: 'Arraste para mover' });
    await r.say('No canto da seção ficam as ferramentas. As setas mudam a ordem. A alça permite arrastar a seção para outro lugar.', {
      point: [
        [up, 'As setas'],
        [drag, 'A alça'],
      ],
    });
    await r.act(
      async () => {
        await up.click();
        await p.waitForTimeout(1200);
        await added.first().evaluate((el) => el.scrollIntoView({ block: 'center' }));
        await p.waitForTimeout(600);
        await clean(p);
        await rest(p);
      },
      'Clique em Mover para cima. A seção nova sobe para antes das perguntas.',
      { target: up },
    );
    const dup = p.getByRole('button', { name: 'Duplicar', exact: true });
    await r.act(
      async () => {
        await dup.click();
        await added.nth(1).waitFor({ timeout: 10_000 });
        await p.waitForTimeout(1200);
        await clean(p);
        await rest(p);
      },
      'Duplicar faz uma cópia logo abaixo. É útil para repetir um bloco e só trocar o texto.',
      { target: dup },
    );
    const hide = p.getByRole('button', { name: 'Ocultar do site' });
    await r.act(
      async () => {
        await hide.click();
        await p.waitForTimeout(1500);
        await clean(p);
        await rest(p);
      },
      'Ocultar do site tira a seção do site, sem apagar.',
      { target: hide },
    );
    await r.say('Ela continua aqui no editor, apagadinha e marcada como Oculto. Para mostrar de novo, é só clicar em Mostrar. Bom para avisos que voltam, como horário de feriado.', {
      point: [
        [added.nth(1), 'apagadinha'],
        [p.getByRole('button', { name: 'Mostrar', exact: true }).last().locator('xpath=..'), 'Oculto'],
        [p.getByRole('button', { name: 'Mostrar', exact: true }).last(), 'clicar em Mostrar'],
      ],
    });
    const del = p.getByRole('button', { name: 'Excluir', exact: true });
    await r.act(
      async () => {
        await del.click();
        await p.getByText('Seção excluída').first().waitFor({ timeout: 10_000 });
        await p.waitForTimeout(600);
        await rest(p);
      },
      'Excluir apaga a seção na hora, sem perguntar.',
      { target: del },
    );
    const toastUndo = p.getByRole('button', { name: 'Desfazer', exact: true }).last();
    await r.say('Mas repare no aviso Seção excluída, aqui embaixo, com o botão Desfazer.', {
      point: [
        [p.getByText('Seção excluída').first(), 'Seção excluída'],
        [toastUndo, 'Desfazer'],
      ],
    });
    await r.act(
      async () => {
        await toastUndo.click();
        await added.nth(1).waitFor({ timeout: 10_000 });
        await p.waitForTimeout(1200);
        await clean(p);
        await rest(p);
      },
      'Clicou sem querer? Desfazer traz a seção de volta.',
      { target: toastUndo },
    );

    // Header and footer
    const header = frame.locator('[data-ve-section="s_header"]').first();
    await r.act(
      async () => {
        await p.keyboard.press('Escape');
        await p.waitForTimeout(400);
        await hero.evaluate((el) => el.scrollIntoView({ block: 'start' }));
        await p.waitForTimeout(800);
        await rest(p);
      },
      'E o cabeçalho, lá em cima?',
      { target: header, press: false },
    );
    await r.say('O cabeçalho e o rodapé são os mesmos em todas as páginas. Por isso não têm essas ferramentas aqui: eles são editados à parte, como mostram os vídeos de menus.', {
      point: [[header, 'O cabeçalho']],
    });
    // Put the page back as it was (off camera).
    await resetPage(r, FAQ).catch((e) => console.warn(`! end reset of the page failed (put it back by hand): ${(e as Error).message}`));
  },
});
