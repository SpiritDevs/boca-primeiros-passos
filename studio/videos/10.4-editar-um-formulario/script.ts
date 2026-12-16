// 10.4 Editar um formulário. The Contato form in the editor (Contato page): a field's Rótulo and Ajuda, Obrigatório,
// adding and removing a field, "Texto do botão", "Depois do envio", the Agradecimento preview and "Testar".
// Nothing is published: when the run ends (or fails) the form's content is put back exactly as it was, off camera.
// The "Erros" preview isn't clicked: its messages are English in the canvas (ENGLISH-SEEN.md).
import { defineVideo } from '../../lib/rec';
import { api } from '../_m1-lib/helpers';
import { prepare } from '../_m10-lib/helpers';

const FORM = 'fm_contact';

export default defineVideo({
  id: '10.4',
  slug: 'editar-um-formulario',
  module: 10,
  title: 'Editar um formulário',
  device: 'desktop',
  tip: 'Peça só o que você precisa para responder: nome, WhatsApp e a lista de itens. Cada campo a mais é um cliente a menos que termina de preencher.',
  async run(r) {
    const p = r.page;
    await prepare(r);
    await r.open('/store/edit?doc=p_home');
    // The form as it is now, to put it back afterwards whatever happens.
    const boot = await api(r, 'GET', '/admin/api/bootstrap?project=store');
    const before = boot.state.docs[FORM];
    if (before.rev !== before.publishedRev) console.warn(`! ${FORM} has unpublished changes (rev ${before.rev}, live ${before.publishedRev})`);
    const data0 = before.sections[0].data as Record<string, unknown>;
    try {
      await r.wait(3000);
      const pages = p.locator('aside').first();
      await r.click(pages.getByRole('button', { name: 'Contato', exact: true }).or(pages.getByText('Contato', { exact: true })).first(),
        'Você muda o formulário de contato no editor, direto na página. Em Páginas, clique em Contato.',
        { point: [[pages.getByText('Navegação principal', { exact: false }).first(), 'Em Páginas']] },
      );
      await r.wait(2500);
      const f = p.frameLocator('main iframe');
      const form = f.locator('[data-vp-form]').first();
      const label = (t: string) => form.getByText(t, { exact: true }).first();
      await r.act(() => form.evaluate((el) => { el.scrollIntoView({ block: 'start' }); el.ownerDocument.defaultView!.scrollBy(0, -140); }), 'Desça até o formulário.', {
        target: label('Seu nome'),
        press: false,
      });
      await r.say('Ele aparece do jeito que o cliente vê: nome, telefone, e-mail, a loja, o assunto e a mensagem.', {
        point: [
          [label('Seu nome'), 'nome'],
          [label('Telefone ou WhatsApp'), 'telefone'],
          [label('E-mail'), 'e-mail'],
          [label('Loja'), 'a loja'],
          [label('Assunto'), 'o assunto'],
        ],
      });
      await r.click(label('Telefone ou WhatsApp'), 'Para mudar um campo, clique nele. Por exemplo, Telefone ou WhatsApp.');
      await r.wait(600);
      const aside = p.locator('aside').last();
      await r.say('Do lado direito abrem as configurações do campo. Em Rótulo fica o nome que aparece em cima da caixa.', {
        point: [
          [aside.getByText('Telefone ou WhatsApp', { exact: true }).first(), 'as configurações do campo'],
          [aside.getByText('Rótulo', { exact: true }), 'Em Rótulo'],
          [label('Telefone ou WhatsApp'), 'em cima da caixa'],
        ],
      });
      await r.type(aside.getByPlaceholder('Adicionar ajuda'), 'Com DDD. Respondemos pelo WhatsApp.', 'Em Ajuda, escreva uma dica curta. Por exemplo: com DDD, respondemos pelo WhatsApp.');
      await r.wait(800);
      await r.say('A dica já aparece na página, embaixo do nome do campo.', {
        point: [[form.getByText('Com DDD. Respondemos pelo WhatsApp.').first(), 'embaixo do nome']],
      });
      await r.say('Obrigatório ligado quer dizer que o cliente só consegue enviar se preencher. Os campos sem isso mostram Opcional.', {
        point: [
          [aside.getByRole('switch', { name: 'Obrigatório' }), 'Obrigatório ligado'],
          [form.getByText('Opcional', { exact: true }).first(), 'mostram Opcional'],
        ],
      });
      await r.act(
        () => label('Loja').evaluate((el) => el.scrollIntoView({ block: 'center' })),
        'Agora vamos acrescentar um campo. Desça um pouco.',
        { target: label('Loja'), press: false },
      );
      await r.click(label('Loja'), 'Clique em Loja: o campo novo entra logo depois dele.');
      await r.wait(600);
      const palette = p.locator('aside').first();
      await r.click(palette.getByRole('button', { name: 'Texto curto', exact: true }), 'Os tipos de campo ficam no painel da esquerda. Clique em Texto curto.', {
        point: [[palette.getByText(/^campos$/i).first(), 'Os tipos de campo']],
      });
      await r.wait(800);
      await r.say('O campo novo aparece embaixo de Loja, já selecionado.', {
        point: [[label('Sua resposta'), 'O campo novo']],
      });
      const rotulo = aside.getByText('Rótulo', { exact: true }).locator('xpath=following::*[@role="textbox"][1]');
      await r.type(rotulo, 'Bairro', 'Em Rótulo, escreva o nome. Por exemplo, Bairro, para saber se dá para entregar.');
      await r.wait(800);
      await r.say('Pronto, o campo Bairro já está no formulário.', { point: [[label('Bairro'), 'o campo Bairro']] });
      await r.click(p.locator('button[title="Excluir"]').first(), 'Mudou de ideia? Com o campo selecionado, clique na lixeira para tirar.', { at: 0.85 });
      await r.wait(600);
      await r.click(aside.getByRole('button', { name: 'Formulário', exact: true }).first(), 'Agora, as opções do formulário inteiro. No alto do painel, clique em Formulário.');
      await r.wait(600);
      await r.say('Repare: este formulário também aparece em outros lugares do site. O que você muda aqui muda em todos eles.', {
        point: [[aside.getByText(/também em mais/).first(), 'outros lugares']],
        zoom: aside.getByText(/também em mais/).first(),
      });
      await r.type(aside.getByText('Texto do botão', { exact: true }).locator('xpath=following::textarea[1]'), 'Enviar para a loja', 'Em Texto do botão, escreva o que o botão diz. Por exemplo, Enviar para a loja.');
      await r.wait(800);
      const button = form.locator('[data-vp-submit]').first();
      await r.act(() => button.evaluate((el) => el.scrollIntoView({ block: 'center' })), 'O botão, no fim do formulário, já mudou.', {
        target: button,
        press: false,
      });
      const depois = aside.getByText('Depois', { exact: true });
      await r.say('Em Depois do envio você escolhe o que o cliente vê depois de mandar: um agradecimento, outra página do site ou um endereço da web.', {
        point: [
          [aside.getByText('Depois do envio', { exact: true }), 'Em Depois do envio'],
          [aside.getByRole('radio', { name: 'Agradecer' }), 'um agradecimento'],
          [aside.getByRole('radio', { name: 'Uma página' }), 'outra página'],
          [aside.getByRole('radio', { name: /Um endereço da web/ }), 'um endereço da web'],
        ],
      });
      await r.say('Deixe em Agradecer. A mensagem de agradecimento fica logo abaixo: diga quando vocês respondem.', {
        point: [
          [aside.getByRole('radio', { name: 'Agradecer' }), 'Deixe em Agradecer'],
          [aside.getByText('Mensagem de agradecimento', { exact: true }), 'A mensagem de agradecimento'],
        ],
      });
      void depois;
      await r.click(aside.getByRole('radio', { name: 'Agradecimento' }), 'Para ver como fica, em Prévia na página, clique em Agradecimento.', {
        point: [[aside.getByText('Prévia na página', { exact: true }), 'Prévia na página']],
      });
      await r.wait(900);
      await r.say('A página mostra o agradecimento, com o link Enviar outra, para quem quer mandar mais uma mensagem.', {
        point: [
          [f.getByText(/Recebemos sua mensagem/).first(), 'o agradecimento'],
          [f.getByText('Enviar outra', { exact: true }).first(), 'o link Enviar outra'],
        ],
      });
      await r.click(aside.getByRole('radio', { name: 'Formulário', exact: true }), 'Volte para Formulário.');
      await r.click(aside.getByRole('button', { name: 'Testar' }), 'Agora, para testar de verdade, clique em Testar.');
      await r.wait(1500);
      const f2 = p.frameLocator('main iframe');
      const form2 = f2.locator('[data-vp-form]').first();
      await r.say('O editor vira prévia. Pode preencher e enviar: nada é salvo e ninguém recebe e-mail.', {
        point: [[p.getByText('Preencha o formulário para testar').first(), 'nada é salvo']],
      });
      await r.type(form2.locator('[name="f.name"]'), 'Ana Exemplo', 'Preencha o nome…');
      await r.type(form2.locator('[name="f.phone"]'), '(21) 99999-0000', 'o telefone…');
      await r.act(() => form2.locator('[name="f.message"]').evaluate((el) => el.scrollIntoView({ block: 'center' })), 'desça…', {
        target: form2.locator('[name="f.message"]'),
        press: false,
      });
      await r.type(form2.locator('[name="f.message"]'), 'Vocês têm parafuso sextavado 3/8 em inox?', 'e escreva uma mensagem.');
      await r.click(form2.locator('[data-vp-submit]'), 'Clique em Enviar para a loja.');
      await r.wait(1200);
      await r.say('Deu certo: o formulário passou. Aqui aparece que nada foi enviado. No site, a mensagem chegaria em Formulários.', {
        point: [
          [f2.getByText(/Nada foi enviado/).first(), 'Deu certo'],
          [f2.getByText(/As respostas passaram/).first(), 'chegaria em Formulários'],
        ],
      });
      await r.say('As mudanças ficam guardadas como rascunho. Quando estiver tudo certo, clique em Publicar página para valer no site.', {
        point: [
          [p.getByText(/alteraç(ão|ões) não publicada/).first(), 'rascunho'],
          [p.getByRole('button', { name: 'Publicar página' }), 'clique em Publicar página'],
        ],
        hold: 0.5,
      });
    } finally {
      // Off camera: the form's content back as it was (the draft; nothing was published).
      const now = (await api(r, 'GET', '/admin/api/bootstrap?project=store')).state.docs[FORM];
      const data1 = now.sections[0].data as Record<string, unknown>;
      const ops = [...new Set([...Object.keys(data0), ...Object.keys(data1)])]
        .filter((k) => JSON.stringify(data0[k]) !== JSON.stringify(data1[k]))
        .map((k) => ({ op: 'section.set', docId: FORM, sectionId: before.sections[0].id, path: k, value: data0[k] ?? null }));
      if (ops.length) await api(r, 'POST', '/admin/api/ops?project=store', { clientId: 'rec-10.4', batchId: `rec-10.4-${Date.now()}`, ops });
      // It was live as it is now: publish only this form, so the test edits leave no pending changes behind (another
      // page's Publicar would otherwise take this form's draft live with it).
      if (before.rev === before.publishedRev) await api(r, 'POST', '/admin/api/publish?project=store', { docIds: [FORM] });
      console.log(`10.4: put back ${ops.length} part(s) of ${FORM}${before.rev === before.publishedRev ? ' and published only it' : ''}`);
    }
  },
});
