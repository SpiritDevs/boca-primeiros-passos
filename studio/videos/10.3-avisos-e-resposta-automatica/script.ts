// 10.3 Quem recebe os avisos e a resposta automática. Formulários › form › E-mails: "Mandar envios por e-mail para"
// on the Itaipu and Piratininga forms, "Não incluir as respostas nos e-mails" on Contato, and "Enviar uma resposta
// para a pessoa" in Portuguese, then the two e-mails as they arrive (Mailpit, local). Put back afterwards: the two
// shop forms' addresses removed, the auto-reply off (its Portuguese text kept).
import { defineVideo } from '../../lib/rec';
import type { BrowserContext } from 'playwright';
import { MAILPIT, mailTo, prepare } from '../_m10-lib/helpers';

/** A customer sends the Contato form on the shop, off camera (its own signed-out page). */
async function clienteEnvia(context: BrowserContext, siteBase: string, email: string) {
  const browser = context.browser()!;
  const ctx = await browser.newContext({ locale: 'pt-BR', viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(siteBase + '/contato', { waitUntil: 'load' });
  const form = page.locator('form[data-vp-form="fm_contact"][data-vp-placement="section"]');
  await form.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  await form.locator('[name="f.name"]').pressSequentially('Lucas Exemplo', { delay: 30 });
  await form.locator('[name="f.phone"]').pressSequentially('(21) 99999-0007', { delay: 30 });
  await form.locator('[name="f.email"]').pressSequentially(email, { delay: 20 });
  await form.locator('label:has(input[name="f.store"][value="Loja Itaipu"])').click();
  await form.locator('label:has(input[name="f.topic"][value="Orçamento"])').click();
  await form.locator('[name="f.message"]').pressSequentially('Preciso de 30 metros de corrente galvanizada 5 mm e 10 cadeados médios. Vocês têm?', { delay: 5 });
  await page.waitForTimeout(600);
  await form.locator('[data-vp-submit]').click();
  await page.waitForTimeout(2500);
  await ctx.close();
}

export default defineVideo({
  id: '10.3',
  slug: 'avisos-e-resposta-automatica',
  module: 10,
  title: 'Quem recebe os avisos e a resposta automática',
  device: 'desktop',
  tip: 'Na resposta automática, diga quando a loja responde e lembre o WhatsApp. O cliente que pediu orçamento fica tranquilo e não manda a mesma lista para outra loja enquanto espera.',
  async run(r) {
    const p = r.page;
    await prepare(r);
    await r.open('/store/forms');
    const main = p.locator('main');
    const tab = main.getByRole('link', { name: 'Formulários', exact: true });
    await r.say('Cada mensagem que chega pelo site também manda um aviso por e-mail. Vamos escolher quem recebe esse aviso.', {
      point: [[p.locator('table').first(), 'Cada mensagem']],
    });
    await r.click(tab, 'Abra a aba Formulários.');
    const row = (name: RegExp) => main.getByRole('button', { name });
    await r.say('Aqui estão os formulários do site: o Contato, um para cada loja, e o das ofertas por e-mail.', {
      point: [
        [row(/^Contato:/), 'o Contato'],
        [row(/^Fale com a loja de Itaipu:/), 'um para cada loja'],
        [row(/^Fale com a loja de Piratininga:/), 'cada loja'],
        [row(/^Ofertas por e-mail:/), 'ofertas por e-mail'],
      ],
    });
    await r.click(row(/^Fale com a loja de Itaipu:/), 'Abra o Fale com a loja de Itaipu.');
    let sheet = p.getByRole('dialog').last();
    await r.scroll(sheet.getByText('E-mails', { exact: true }), 'Desça até E-mails.', { align: 0.1 });
    await r.say('Em Mandar envios por e-mail para, ainda não tem ninguém. Assim, o aviso vai para os Proprietários e Administradores da Boca: vocês dois.', {
      point: [
        [sheet.getByText('Mandar envios por e-mail para', { exact: true }).first(), 'Mandar envios'],
        [sheet.getByText(/Ninguém adicionado/), 'Proprietários e Administradores'],
      ],
      zoom: sheet.getByText(/Ninguém adicionado/),
    });
    let to = sheet.getByRole('textbox', { name: 'Mandar envios por e-mail para' });
    await r.type(to, 'itaipu@exemplo.com.br', 'Para a loja de Itaipu receber as próprias mensagens, digite o e-mail de quem atende lá. Aqui usamos um endereço de exemplo.');
    await r.act(() => to.press('Enter'), 'Aperte Enter.');
    await r.say('O endereço entra na lista. Dá para colocar mais de um.', {
      point: [[sheet.getByText('itaipu@exemplo.com.br', { exact: true }), 'O endereço']],
    });
    await r.click(sheet.getByRole('button', { name: 'Salvar' }), 'Clique em Salvar.');
    await r.say('Vale na hora, sem precisar publicar o site.', {
      point: [[sheet.getByText('itaipu@exemplo.com.br', { exact: true }), 'Vale na hora']],
    });
    await r.click(sheet.getByRole('button', { name: 'Fechar' }).first(), 'Feche.');
    await r.click(row(/^Fale com a loja de Piratininga:/), 'Faça o mesmo no formulário da loja de Piratininga.');
    sheet = p.getByRole('dialog').last();
    await r.scroll(sheet.getByText('E-mails', { exact: true }), 'Desça até E-mails.', { align: 0.1 });
    to = sheet.getByRole('textbox', { name: 'Mandar envios por e-mail para' });
    await r.type(to, 'piratininga@exemplo.com.br', 'Digite o e-mail da equipe de Piratininga…');
    await r.act(() => to.press('Enter'), 'aperte Enter…');
    await r.click(sheet.getByRole('button', { name: 'Salvar' }), 'e clique em Salvar.');
    await r.say('Agora cada loja recebe as suas mensagens, e ninguém perde tempo com o que é da outra.', {
      point: [[sheet.getByText('piratininga@exemplo.com.br', { exact: true }), 'cada loja recebe']],
    });
    await r.click(sheet.getByRole('button', { name: 'Fechar' }).first(), 'Feche.');
    await r.click(row(/^Contato:/), 'Agora abra o Contato, o formulário da página de contato.');
    sheet = p.getByRole('dialog').last();
    await r.scroll(sheet.getByText('E-mails', { exact: true }), 'Desça até E-mails.', { align: 0.1 });
    await r.say('O Contato já manda os avisos para o e-mail da loja.', {
      point: [[sheet.getByText('contato@bocadosparafusos.com.br', { exact: true }), 'o e-mail da loja']],
      zoom: sheet.getByText('contato@bocadosparafusos.com.br', { exact: true }),
    });
    const leave = sheet.getByRole('switch', { name: /Não incluir as respostas nos e-mails/ });
    await r.say('E está ligado Não incluir as respostas nos e-mails. Então o aviso só diz que chegou mensagem, com um botão para abrir aqui no painel.', {
      point: [
        [leave, 'está ligado'],
        [sheet.getByText(/Os e-mails avisam que chegou um envio/), 'o aviso só diz'],
      ],
    });
    await r.say('Se você desligar, o e-mail traz a mensagem inteira, e é só responder o próprio e-mail para falar com o cliente.', {
      point: [[leave, 'Se você desligar']],
    });
    await r.click(sheet.getByRole('switch', { name: /Enviar uma resposta para a pessoa/ }), 'Agora, a resposta automática. Ligue Enviar uma resposta para a pessoa.', {
      point: [[sheet.getByText('Enviar uma resposta para a pessoa', { exact: true }), 'a resposta automática']],
    });
    const hint = sheet.getByText('Uma linha em branco começa um novo parágrafo.');
    await r.say('Em Enviar para fica E-mail: a resposta vai para o endereço que o cliente digitou no formulário.', {
      point: [[sheet.getByText('Enviar para', { exact: true }).locator('xpath=following::button[1]'), 'fica E-mail']],
    });
    await r.type(hint.locator('xpath=preceding::input[1]'), 'Recebemos sua mensagem', 'Escreva o assunto do e-mail…');
    await r.type(
      hint.locator('xpath=preceding::textarea[1]'),
      'Olá! Recebemos sua mensagem. Respondemos em horário comercial, de segunda a sábado. Se for urgente, chame a gente no WhatsApp da loja.',
      'e a mensagem. Diga quando vocês respondem e lembre o WhatsApp.',
    );
    await r.click(sheet.getByRole('button', { name: 'Salvar' }), 'Clique em Salvar.');
    const since = Date.now();
    // A new address each take: the auto-reply goes to one address only so often.
    const email = `lucas.${Date.now().toString(36).slice(-4)}@exemplo.com.br`;
    await clienteEnvia(r.context, r.cfg.siteBase, email);
    const reply = await mailTo(email, since);
    const notice = await mailTo('contato@bocadosparafusos.com.br', since);
    await r.open(`${MAILPIT}/view/${reply}.html`);
    await r.say('Vamos testar. Um cliente mandou uma mensagem pelo site, e logo depois recebeu este e-mail, com o seu texto.', {
      point: [
        [p.getByText('Recebemos sua mensagem', { exact: true }).first(), 'este e-mail'],
        [p.getByText(/Respondemos em horário comercial/).filter({ visible: true }).first(), 'o seu texto'],
      ],
    });
    await r.open(`${MAILPIT}/view/${notice}.html`);
    await r.say('E este é o aviso que chegou para a loja, com o botão Abrir em Formulários para ler a mensagem no painel.', {
      point: [
        [p.getByText('Novo envio: Contato').first(), 'o aviso'],
        [p.getByText('Abrir em Formulários').first(), 'Abrir em Formulários'],
      ],
      hold: 0.5,
    });
  },
});
