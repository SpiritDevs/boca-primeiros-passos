// 1.1 Seu primeiro acesso: aceitar o convite e entrar
// Creates a real invite as Equipe Boca, accepts it in a brand-new signed-out browser, signs in again, and shows
// Seus dados › Perfil › Idioma do painel. The person is removed from Boca in video 2.3 (or by hand afterwards).
// EMAIL / NAME env vars allow test takes with throwaway addresses (an invite works once; an account stays).
import { defineVideo } from '../../lib/rec';
import { freshBrowser, mailedCode, morePrivacy, quietTours } from '../_m1-lib/helpers';

const EMAIL = process.env.EMAIL ?? 'rafael@exemplo.com.br';
const NAME = process.env.NAME ?? 'Rafael Exemplo';
// Example account on the local copy; typed off camera, never spoken or shown.
const SENHA = 'Boca-Exemplo-2026!';

export default defineVideo({
  id: '1.1',
  slug: 'primeiro-acesso',
  module: 1,
  title: 'Seu primeiro acesso: aceitar o convite e entrar',
  device: 'desktop',
  tip: 'Cada pessoa da loja deve ter o próprio convite e a própria senha. Nunca passe a sua senha nem o código para ninguém, nem pelo WhatsApp.',
  async run(r) {
    let p = r.page;
    await morePrivacy(r);
    await quietTours(r, 'off');

    // 1. O convite (Equipe Boca)
    await r.open('/org/boca/users');
    await r.say('Marcelo, Roberta, ninguém cria conta sozinho no painel. Tudo começa com um convite, feito aqui em Usuários.', {
      point: [[p.getByRole('link', { name: 'Usuários', exact: true }).first(), 'Usuários']],
    });
    await r.click(p.getByRole('button', { name: 'Convidar', exact: true }), 'Para convidar, clique em Convidar.');
    await r.type(p.getByRole('textbox', { name: 'E-mail' }), EMAIL, 'Escreva o e-mail da pessoa. Aqui, um funcionário de exemplo.');
    await r.type(p.getByRole('textbox', { name: 'Nome (opcional)' }), NAME, 'E o nome dela.');
    await r.click(p.getByRole('button', { name: 'Criar convite' }), 'Deixe a função como está e clique em Criar convite.', {
      point: [[p.getByText('Membro', { exact: true }).first(), 'a função']],
    });
    await p.getByRole('heading', { name: 'Convite pronto' }).waitFor();
    const link = await p.getByRole('dialog').getByRole('textbox').first().inputValue();
    await r.say('Pronto. O convite vai por e-mail, e você também pode copiar o link e mandar pelo WhatsApp.', {
      point: [
        [p.getByText('Enviamos o convite por e-mail', { exact: false }), 'por e-mail'],
        [p.getByRole('button', { name: 'Copiar' }), 'copiar o link'],
      ],
    });
    await r.say('O link vale por sete dias e só funciona uma vez.', {
      point: [[p.getByRole('dialog').getByRole('textbox').first(), 'O link']],
    });

    // 2. Aceitar o convite, num navegador novo
    p = await freshBrowser(r);
    await morePrivacy(r);
    await r.open(link);
    await p.getByLabel('Seu nome').waitFor();
    await r.say('Agora, do lado de quem recebe. A pessoa abre o link e cai nesta página: Participe de Boca dos Parafusos.', {
      point: [[p.getByRole('heading', { level: 1 }), 'Participe de Boca dos Parafusos']],
    });
    await r.say('Em Seu nome, o nome já vem preenchido. Dá para mudar, se quiser.', {
      point: [[p.getByLabel('Seu nome'), 'Seu nome']],
    });
    const senha1 = p.getByLabel('Escolha uma senha');
    await r.act(() => r.fillSecret(senha1, SENHA), 'Em Escolha uma senha, ela cria uma senha com pelo menos dez caracteres. Os pontinhos escondem a senha.', {
      target: senha1,
      point: [[p.getByText('Pelo menos 10 caracteres'), 'pelo menos dez caracteres']],
    });
    let t0 = Date.now();
    await r.click(p.getByRole('button', { name: 'Continuar' }), 'Depois, clique em Continuar.');
    await p.getByRole('heading', { name: 'Verifique seu e-mail' }).waitFor();
    let code = await mailedCode(EMAIL, t0 - 3000);
    await r.say('Chega um código de seis dígitos no e-mail dela. É a confirmação de que é ela mesma.', {
      point: [[p.getByText(/Enviamos um código/), 'um código de seis dígitos']],
    });
    await r.type(p.getByRole('textbox', { name: 'Código de 6 dígitos' }), code, 'Ela olha o código no e-mail e digita aqui. O painel já entra sozinho.', { clear: false });
    await p.waitForURL((u) => !u.pathname.startsWith('/invite'), { timeout: 30_000 });
    await r.wait(2500);
    // The site Painel shows English report cards; start the person on Visão geral instead.
    await r.open('/org/boca');
    const welcome = p.getByRole('button', { name: 'Agora não' });
    await welcome.waitFor({ timeout: 15_000 });
    await r.say('Pronto, ela está dentro do painel. Na primeira vez aparece um convite para um tour. Ele fica para o próximo vídeo.', {
      point: [[p.getByRole('button', { name: 'Faça um tour comigo' }), 'um convite para um tour']],
    });
    await r.click(welcome, 'Por agora, Agora não.');
    await quietTours(r, 'off');

    // 3. Entrar de novo outro dia
    const conta = p.getByRole('button', { name: `${NAME} – conta` });
    await r.click(conta, 'Agora, como entrar outro dia. Primeiro, vamos sair. Clique no seu nome, aqui embaixo.');
    await r.click(p.getByRole('menuitem', { name: 'Sair' }), 'E depois em Sair.');
    await p.getByRole('heading', { name: 'Entrar' }).waitFor();
    await r.say('Esta é a tela Entrar. Quem criou uma chave de acesso no celular entra por aqui, sem senha.', {
      point: [
        [p.getByRole('heading', { name: 'Entrar' }), 'a tela Entrar'],
        [p.getByRole('button', { name: 'Entrar com uma chave de acesso' }), 'entra por aqui'],
      ],
    });
    await r.type(p.getByRole('textbox', { name: 'E-mail' }), EMAIL, 'Do jeito normal, digite o seu e-mail.');
    await r.click(p.getByRole('button', { name: 'Continuar' }), 'E clique em Continuar.');
    const senha2 = p.getByRole('textbox', { name: 'Senha' });
    await senha2.waitFor();
    await r.act(() => r.fillSecret(senha2, SENHA), 'Digite a sua senha. Se esquecer, o link Esqueceu a senha? manda um e-mail para criar outra.', {
      target: senha2,
      point: [[p.getByRole('button', { name: 'Esqueceu a senha?' }), 'Esqueceu a senha?']],
    });
    t0 = Date.now();
    await r.click(p.getByRole('button', { name: 'Entrar', exact: true }), 'Clique em Entrar.');
    const confiar = p.getByRole('checkbox', { name: /Confiar neste dispositivo/ });
    await confiar.waitFor();
    code = await mailedCode(EMAIL, t0 - 3000);
    await r.say('Chega um código novo por e-mail. Repare nesta opção: Confiar neste dispositivo por 30 dias.', {
      point: [
        [p.getByText(/Enviamos um código/), 'um código novo'],
        [confiar, 'Confiar neste dispositivo'],
      ],
    });
    await r.say('Com ela marcada, este aparelho não pede o código por um mês.', {
      point: [[p.getByText(/Pule o código/), 'não pede o código']],
    });
    await r.click(confiar, 'Marque só no seu próprio celular ou computador. Nunca num computador compartilhado.');
    const campo = p.getByRole('textbox', { name: 'Código de 6 dígitos' });
    await r.act(
      async () => {
        await campo.pressSequentially(code, { delay: 80 });
        await p.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 30_000 });
        await p.getByRole('heading', { level: 1 }).waitFor();
        await r.wait(1500);
      },
      'Digite o código, e pronto. O painel abre.',
      { target: campo },
    );

    // 4. Seus dados › Idioma do painel
    await r.click(conta, 'Por último, o idioma. Clique de novo no seu nome.');
    await r.act(
      async () => {
        await p.getByRole('menuitem', { name: 'Seus dados' }).click();
        await p.getByRole('tab', { name: 'Perfil' }).click();
      },
      'Abra Seus dados e escolha Perfil.',
      { target: p.getByRole('menuitem', { name: 'Seus dados' }) },
    );
    await r.say('Em Idioma do painel, cada pessoa escolhe o idioma dela. Aqui está Português, do Brasil.', {
      point: [
        [p.getByText('Idioma do painel', { exact: true }), 'Idioma do painel'],
        [p.getByRole('combobox', { name: 'Idioma do painel' }), 'Português'],
      ],
      zoom: p.getByRole('combobox', { name: 'Idioma do painel' }),
    });
    await r.say('Mudar o seu não muda o de mais ninguém.', {
      point: [[p.getByText(/As outras pessoas mantêm/), 'mais ninguém']],
    });
    await r.say('É isso. Convite aceito, senha criada e o código confirmado. Daqui para frente, é só entrar com e-mail, senha e código.');
  },
});
