// L.8 Domínio próprio bocadosparafusos.com.br. An explainer: the Webbuildr team connects the domain, Marcelo and
// Roberta give access to Registro.br (or add the records the team sends). Filmed on the site's Domínios page: the
// built-in address (Sempre conectado), Adicionar domínio with bocadosparafusos.com.br (its www comes too, the apex
// redirects to it), the www's sheet (Verificar agora, Tornar principal).
//
// The local copy isn't linked to Vercel, so a new domain shows "Só local" and no DNS records: the narration says so
// and says what the real panel shows instead (Aguardando DNS and the records). Nothing is invented on screen.
// Claims checked in the builder's code (wb-tut/rec): the built-in address always works and, once a connected custom
// domain is the primary, redirects to it with path and query kept (projects/resolve.ts, ADR 0030); the built-in
// address answers noindex, nofollow while it is the primary (resolve.ts BUILT_IN_ROBOTS); https comes with the
// connection (help guide connect-domain); the records the builder asks for are A, AAAA, CNAME and TXT only, never
// e-mail (MX) records (core/domains.ts DnsRecord).
//
// The domain is added on camera and removed off camera at the start and the end, so the store keeps only its
// built-in address. Never "Tornar principal" here: the built-in address must stay the primary for the other agents.
import { defineVideo } from '../../lib/rec';
import { api, morePrivacy, noTourCard, quietTours } from '../_m6-lib/helpers';

const APEX = 'bocadosparafusos.com.br';
const WWW = `www.${APEX}`;

async function removeDomain(r: Parameters<typeof api>[0]) {
  await api(r, 'DELETE', `/admin/api/projects/store/domains/${APEX}?removeRedirects=1`).catch(() => {});
  await api(r, 'DELETE', `/admin/api/projects/store/domains/${WWW}`).catch(() => {});
}

export default defineVideo({
  id: 'L.8',
  slug: 'dominio-proprio',
  module: 'L',
  title: 'Domínio próprio bocadosparafusos.com.br',
  device: 'desktop',
  tip: 'Anotem a data de vencimento do domínio no Registro.br. Domínio vencido tira do ar o site e o e-mail da loja.',
  async run(r) {
    const p = r.page;
    morePrivacy(r);
    await quietTours(r);
    await removeDomain(r);

    // A busy server shows skeletons for a while: wait until every card and the rail's add-ons have loaded.
    const loaded = async () => {
      await p.locator('a[href^="/store/commerce"]').first().waitFor({ timeout: 45_000 });
      await p.waitForFunction(() => !document.querySelector('.ve-skeleton, [aria-busy="true"]'), undefined, { timeout: 45_000 });
      await p.waitForTimeout(400);
    };

    await r.open('/store');
    await loaded();
    await noTourCard(r);

    const main = p.getByRole('main');
    const name = (n: string) => main.getByText(n, { exact: true }).first();
    const builtIn = name('store.localhost');

    // The rail link by its address: a sheet would hide the rail from role queries.
    const railDomains = p.locator('a[href="/store/domains"]').first();
    await r.act(
      async () => {
        await railDomains.click();
        await builtIn.waitFor({ timeout: 45_000 });
        await loaded();
      },
      'Marcelo, Roberta: hoje o site da Boca usa o endereço que veio com o Webbuildr. Quando quiserem, ele vira bocadosparafusos.com.br. Os endereços ficam em Domínios.',
      { target: railDomains, at: 0.92 },
    );
    await noTourCard(r);
    await r.say('O primeiro da lista é o Endereço padrão. A estrela mostra que hoje ele é o Principal.', {
      point: [
        [builtIn, 'o primeiro da lista'],
        [main.getByText('Endereço padrão', { exact: true }).first(), 'Endereço padrão'],
        [main.getByText('Principal', { exact: true }).first(), 'Principal'],
      ],
    });
    await r.say('No painel de vocês, ele aparece como boca.webbuildr.space. Aqui o nome é outro porque o vídeo foi gravado numa cópia de testes.', {
      point: [
        [builtIn, 'boca.webbuildr.space'],
        [main.getByText(/não está vinculado à Vercel/).first(), 'cópia de testes'],
      ],
    });
    await r.say('Enquanto o site fica nesse endereço, o Google não mostra a Boca nas buscas. Com um domínio próprio como principal, o site pode aparecer no Google.', {
      point: [
        [builtIn, 'nesse endereço'],
        [main.getByText('Conecte um domínio seu', { exact: true }), 'domínio próprio'],
      ],
    });

    await r.click(main.getByRole('button', { name: /^store\.localhost,/ }), 'Abra o endereço padrão para ver o que acontece com ele.');
    await r.wait(500);
    const builtInSheet = p.getByRole('dialog', { name: 'store.localhost' });
    await r.say('Sempre conectado. Ele sempre funciona e não pode ser removido.', {
      point: [
        [builtInSheet.getByRole('heading', { name: 'Sempre conectado' }), 'Sempre conectado'],
        [builtInSheet.getByText(/sempre funciona e não pode ser removido/), 'sempre funciona'],
      ],
    });
    await r.click(builtInSheet.getByRole('button', { name: 'Fechar' }), 'Feche a ficha.');
    await r.wait(500);

    // Adding: the team's job, shown once so they know what happens.
    await r.click(
      main.getByRole('button', { name: 'Adicionar domínio', exact: true }),
      'Quem conecta o domínio é a nossa equipe, mas vale ver como é. Começa em Adicionar domínio.',
    );
    await r.wait(500);
    const add = p.getByRole('dialog', { name: 'Adicionar domínios' });
    await r.type(add.getByRole('textbox', { name: 'Domínio' }).first(), APEX, 'Aqui entra o domínio, sem https e sem www.');
    await r.say('Redirecionar domínios raiz para www fica marcado. Com ou sem www, o cliente chega no site.', {
      point: [[add.getByRole('checkbox', { name: /Redirecionar domínios raiz para www/ }), 'Redirecionar domínios raiz']],
    });
    await r.say('Em Conectar a um ambiente fica Produção, que é o site publicado.', {
      point: [
        [add.getByRole('radio', { name: 'Conectar a um ambiente' }), 'Conectar a um ambiente'],
        [add.getByRole('combobox', { name: 'Ambiente' }), 'Produção'],
      ],
    });
    const submit = add.getByRole('button', { name: 'Adicionar domínio', exact: true });
    await r.act(
      async () => {
        await submit.click();
        // The new domain's sheet opens; close it to show both new rows in the list.
        const opened = p.getByRole('dialog', { name: APEX });
        await opened.waitFor();
        await p.waitForTimeout(400);
        await opened.getByRole('button', { name: 'Fechar' }).click();
        await opened.waitFor({ state: 'hidden' });
        await name(WWW).waitFor();
      },
      'Clique em Adicionar domínio.',
      { target: submit },
    );
    await r.wait(400);

    await r.say('Entram dois endereços. O com www abre o site, e o sem www leva o visitante para ele.', {
      point: [
        [name(WWW), 'O com www'],
        [main.getByText('Também abre o site', { exact: true }).first(), 'abre o site'],
        [main.getByText(/Redireciona para www/).first(), 'leva o visitante'],
      ],
    });
    await r.click(main.getByRole('button', { name: new RegExp(`^www\\.bocadosparafusos\\.com\\.br,`) }), 'Abra o endereço com www.');
    await r.wait(500);

    const sheet = p.getByRole('dialog', { name: WWW });
    const pill = sheet.getByText('Só local', { exact: true }).first();
    // The records aren't on this screen (local copy): the sentence says where the real panel shows them.
    await r.say('Aqui aparece Só local por causa da cópia de testes. No painel de vocês, aparece Aguardando DNS, com os registros que dizem à internet onde está o site.', {
      point: [
        [pill, 'Só local'],
        [sheet.getByRole('heading', { name: 'Só local' }), 'Aguardando DNS'],
      ],
    });
    await r.say('Esses registros são criados onde o domínio está registrado: no Registro.br, no nome da Boca.', {
      point: [[sheet.getByRole('heading', { name: WWW }).last(), 'onde o domínio está registrado']],
    });
    await r.say('Vocês dão acesso à nossa equipe lá, ou criam os registros que a gente mandar por e-mail.');
    await r.say('Depois, é esperar. Costuma levar menos de uma hora, às vezes até um dia. Verificar agora confere na hora.', {
      point: [
        [sheet.getByText(/Última verificação/), 'esperar'],
        [sheet.getByRole('button', { name: 'Verificar agora' }), 'Verificar agora'],
      ],
    });
    await r.say('Quando o status ficar verde, em Conectado, a equipe clica em Tornar principal.', {
      point: [
        [pill, 'o status'],
        [sheet.getByRole('button', { name: 'Tornar principal' }), 'Tornar principal'],
      ],
    });
    await r.say('Aí o endereço antigo continua funcionando, mas leva o cliente para o novo, na mesma página. Link mandado no WhatsApp não quebra.', {
      point: [[sheet.getByText(/os outros domínios do site redirecionam para ele/), 'leva o cliente para o novo']],
    });
    await r.say('E o cadeado do https vem sozinho quando o domínio conecta. Não precisa comprar certificado.', {
      point: [[sheet.getByRole('heading', { name: WWW }).last(), 'o domínio conecta']],
    });
    await r.say('O e-mail é outro serviço, e o Webbuildr não cuida dele. A troca mexe só nos registros do site, e o e-mail continua onde está.');
    await r.say('Antes da troca, confiram se vocês conseguem entrar na conta do Registro.br. O resto fica com a nossa equipe.', { hold: 0.5 });

    // Off camera: the store goes back to its built-in address only.
    await removeDomain(r);
  },
});
