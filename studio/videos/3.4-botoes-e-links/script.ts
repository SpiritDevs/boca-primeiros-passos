// 3.4 Botões e links. On "Sobre nós": the button panel (Rótulo, Leva a), a page link, the WhatsApp button
// (wa.me link, Abrir em uma nova aba), Telefone and E-mail, and a button that opens the screw-size table PDF.
// The page is put back to its published original at the end (off camera).
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineVideo } from '../../lib/rec';
import { SOBRE, clean, ensureUpload, press, resetPage, rest } from '../_editar/lib';

const PDF = 'tabela-de-medidas-parafusos.pdf';
const PDF_FILE = join(dirname(fileURLToPath(import.meta.url)), '..', '_editar', PDF);

export default defineVideo({
  id: '3.4',
  slug: 'botoes-e-links',
  module: 3,
  title: 'Botões e links',
  device: 'desktop',
  tip: 'Coloque a tabela de medidas em PDF num botão. O cliente confere a bitola antes de pedir, e o balcão recebe menos dúvidas no WhatsApp.',
  async run(r) {
    const p = r.page;
    await resetPage(r, SOBRE);
    await ensureUpload(r, PDF_FILE, PDF, 'application/pdf');
    await r.open(`/store/edit?doc=${SOBRE}`);
    await clean(p);
    const frame = p.frameLocator('iframe[title="Tela da página"]');
    const story = frame.locator('[data-ve-section="s_story"]');
    const storyBtn = story.locator('[data-ve-bind="s:s_story:link"]');
    await storyBtn.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await r.wait(600);
    await rest(p);

    await r.say('Marcelo, Roberta: os botões levam o cliente a outro lugar. Este, Ver as lojas, abre a página das lojas.', {
      point: [[storyBtn, 'Ver as lojas']],
    });
    await press(r, storyBtn, 'Clique no botão.');
    const dlg = p.getByRole('dialog').filter({ has: p.getByRole('textbox', { name: 'Rótulo' }) });
    const label = dlg.getByRole('textbox', { name: 'Rótulo' });
    const tabs = dlg.getByRole('tablist');
    await r.say('Abre o painel do botão. Em Rótulo fica o texto que aparece no botão. Em Leva a, você escolhe para onde ele leva.', {
      point: [
        [label, 'Rótulo'],
        [tabs, 'Leva a'],
      ],
    });
    await r.say('Pode ser uma Página do site, a Loja, um endereço da Web ou um Arquivo, como um PDF.', {
      point: [
        [dlg.getByRole('tab', { name: 'Página' }), 'Página'],
        [dlg.getByRole('tab', { name: 'Loja' }), 'Loja'],
        [dlg.getByRole('tab', { name: 'Web' }), 'Web'],
      ],
    });
    await r.say('Aqui está marcada a página Lojas em Niterói. Para trocar, é só escolher outra na lista, ou procurar pelo nome.', {
      point: [
        [dlg.getByRole('option', { selected: true }).first(), 'Lojas em Niterói'],
        [dlg.getByRole('searchbox'), 'procurar pelo nome'],
      ],
    });
    await r.act(
      async () => {
        await p.keyboard.press('Escape');
        await p.waitForTimeout(600);
        await clean(p);
        await rest(p);
      },
      'Feche o painel com Esc.',
      { target: dlg.getByRole('button', { name: 'Fechar' }), press: false },
    );

    // The WhatsApp button
    const cta = frame.locator('[data-ve-section="s_cta"]');
    const wa = cta.locator('a').first();
    const second = cta.locator('a').nth(1);
    await r.act(
      async () => {
        await cta.evaluate((el) => el.scrollIntoView({ block: 'center' }));
        await p.waitForTimeout(800);
        await rest(p);
      },
      'Mais embaixo, na mesma página, tem um botão de WhatsApp.',
      { target: wa, press: false },
    );
    await press(r, wa, 'Clique nele.');
    const web = dlg.getByRole('textbox', { name: 'Endereço da web' });
    await r.say('Ele leva a um endereço da Web. Para o WhatsApp, o endereço é wa.me, barra, e o número com 55 e o DDD, tudo junto, sem espaços.', {
      point: [
        [dlg.getByRole('tab', { name: 'Web' }), 'endereço da Web'],
        [web, 'wa.me'],
      ],
    });
    const newTab = dlg.getByRole('switch', { name: 'Abrir em uma nova aba' });
    await r.say('Abrir em uma nova aba está ligado. Assim, o site continua aberto atrás da conversa, e o cliente volta para ele depois.', {
      point: [[newTab, 'Abrir em uma nova aba']],
    });
    await r.act(
      async () => {
        await p.keyboard.press('Escape');
        await p.waitForTimeout(600);
        await clean(p);
        await rest(p);
      },
      'Feche com Esc.',
      { target: dlg.getByRole('button', { name: 'Fechar' }), press: false },
    );

    // A button to the size table PDF
    await press(r, second, 'Agora vamos transformar este outro botão num link para a tabela de medidas em PDF.');
    await r.type(label, 'Tabela de medidas', 'Em Rótulo, apague o texto e escreva: Tabela de medidas.');
    const tel = dlg.getByRole('tab', { name: 'Telefone' });
    await press(r, tel, 'Repare nas outras opções. Telefone faz um botão que liga para a loja. No celular, o cliente toca e já liga.');
    await press(r, dlg.getByRole('tab', { name: 'E-mail' }), 'E-mail abre uma mensagem nova para o endereço que você escrever.');
    await press(r, dlg.getByRole('tab', { name: 'Arquivo' }), 'Para o PDF, clique em Arquivo.');
    const pdf = dlg.getByRole('option', { name: new RegExp(PDF.replace('.', '\\.')) });
    await r.say('Aparecem os documentos da biblioteca. Se o arquivo ainda não estiver lá, clique em Enviar.', {
      point: [
        [dlg.getByRole('listbox', { name: 'Arquivos' }), 'documentos da biblioteca'],
        [dlg.getByRole('button', { name: 'Enviar', exact: true }), 'Enviar'],
      ],
    });
    await press(r, pdf, 'Clique na tabela de medidas.');
    await r.act(
      async () => {
        await p.keyboard.press('Escape');
        await p.waitForTimeout(600);
        await p.keyboard.press('Escape');
        await p.waitForTimeout(800);
        await clean(p);
        await rest(p);
      },
      'Feche o painel.',
      { target: dlg.getByRole('button', { name: 'Fechar' }), press: false },
    );
    await r.say('Pronto: o botão agora diz Tabela de medidas e abre o PDF. Como sempre, a mudança fica no rascunho até você publicar.', {
      point: [[second, 'Tabela de medidas']],
    });
    // Put "Sobre nós" back as it was (off camera).
    await resetPage(r, SOBRE).catch((e) => console.warn(`! end reset of the page failed (put it back by hand): ${(e as Error).message}`));
  },
});
