// 11.3 Busca do site: o que os clientes procuram. The shop's header search panel (the only search that is counted):
// a search that finds products and one that finds nothing; then Complementos › Busca › Relatórios: Termos
// principais, Termos sem resultados, Termos sem resultado aberto, as a monthly to-do.
// A normal Chrome user agent: the server doesn't count searches from "HeadlessChrome" (a bot). The report also has
// off-camera example searches made the same way today (silicone, veda rosca, lixa d'água, bucha 6…).
// The report's chart title is English ("Searches by day"), so the report is filmed from its term lists down.
import { defineVideo } from '../../lib/rec';
import { prepare } from '../_m10-lib/helpers';

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

export default defineVideo({
  id: '11.3',
  slug: 'busca-do-site',
  module: 11,
  title: 'Busca do site: o que os clientes procuram',
  device: 'desktop',
  userAgent: UA,
  tip: 'Uma vez por mês, abra Busca › Relatórios e leia os termos sem resultado. É a lista do que o cliente quer comprar e não achou na Boca.',
  async run(r) {
    const p = r.page;
    await prepare(r);
    await r.openSite('/');
    await r.wait(1200);
    const box = p.getByRole('button', { name: /Buscar produtos/ }).or(p.getByRole('link', { name: /Buscar produtos/ })).first();
    await r.say('Marcelo, Roberta: no alto do site fica a busca. É por ali que o cliente procura um item pelo nome ou pela medida.', {
      point: [[box, 'no alto do site fica a busca']],
    });
    await r.click(box, 'Vamos fazer como um cliente. Clique na busca.');
    await r.wait(600);
    const input = p.locator('input[name=q][role=combobox]').first();
    await r.type(input, 'chipboard', 'Digite o que ele procura. Por exemplo, chipboard.');
    await r.wait(2600); // the panel counts a search after a 2-second pause
    const panel = p.locator('dialog[open]').filter({ has: p.getByText('Produtos', { exact: true }) }).first();
    await r.say('Aparecem sugestões, a categoria e os produtos, com foto. Cada busca feita aqui fica anotada para você.', {
      point: [
        [panel.getByText('Sugestões', { exact: true }).first(), 'sugestões'],
        [panel.getByText('Categoria', { exact: true }).filter({ visible: true }).first(), 'a categoria'],
        [panel.getByText('Produtos', { exact: true }).first(), 'os produtos'],
      ],
    });
    const no = p.getByRole('button', { name: 'Não, obrigado' });
    if (await no.isVisible().catch(() => false)) {
      await r.click(no, 'No canto, o site pergunta se pode lembrar as buscas do cliente. Ele escolhe. Aqui, clique em Não, obrigado.', {
        point: [[p.getByText('Cookies', { exact: true }).first(), 'No canto']],
      });
    }
    await r.type(input, 'disco de corte', 'Agora, uma busca que não acha nada: disco de corte.');
    await r.wait(2600);
    await r.say('O cliente vê Nada encontrado, com um botão para mandar uma foto da peça pelo WhatsApp.', {
      point: [
        [p.getByText(/Nada encontrado para/).filter({ visible: true }).first(), 'Nada encontrado'],
        [p.getByText('Mande uma foto pelo WhatsApp').filter({ visible: true }).first(), 'mandar uma foto'],
      ],
    });
    await r.say('Muitos clientes não mandam. Fecham o site e vão procurar em outra loja. Por isso vale saber o que eles buscaram.', {
      point: [[input, 'o que eles buscaram']],
    });
    await r.open('/store');
    await r.wait(1500);
    const rail = p.getByRole('link', { name: 'Busca', exact: true }).first();
    await r.click(rail, 'No painel, em Complementos, clique em Busca.', {
      point: [[p.getByText('Complementos', { exact: true }).first(), 'em Complementos']],
    });
    await r.wait(800);
    const reports = p.getByRole('link', { name: 'Relatórios', exact: true }).first();
    const top = p.getByText('Termos principais', { exact: true }).first();
    await r.act(
      async () => {
        await reports.click();
        await top.waitFor();
        await p.waitForTimeout(800);
        await top.evaluate((el) => {
          const y = el.getBoundingClientRect().top + window.scrollY - 24;
          const s = [document.scrollingElement, ...document.querySelectorAll('main, main *')].find(
            (x) => x && x.scrollHeight > x.clientHeight + 40 && /(auto|scroll)/.test(getComputedStyle(x as Element).overflowY),
          ) as HTMLElement | undefined;
          if (s && s !== document.scrollingElement) s.scrollTop += el.getBoundingClientRect().top - s.getBoundingClientRect().top - 24;
          else window.scrollTo(0, y);
        });
      },
      'Clique em Relatórios e desça até as listas de termos.',
      { target: reports },
    );
    const card = (title: string) => p.locator('section, div').filter({ has: p.getByText(title, { exact: true }) }).filter({ has: p.locator('table') }).last();
    const tp = card('Termos principais');
    await r.say('Termos principais mostra o que os clientes mais procuram, quantas vezes e se abriram algum resultado.', {
      point: [
        [top, 'Termos principais'],
        [tp.getByRole('cell', { name: 'chipboard', exact: true }).first(), 'mais procuram'],
        [tp.getByRole('columnheader', { name: 'Buscas' }).first(), 'quantas vezes'],
        [tp.getByRole('columnheader', { name: 'Aberto' }).first(), 'abriram algum resultado'],
      ],
    });
    const sr = card('Termos sem resultados');
    await r.say('A lista mais importante é Termos sem resultados: o que procuraram e não acharam no site.', {
      point: [
        [p.getByText('Termos sem resultados', { exact: true }).first(), 'Termos sem resultados'],
        [sr.getByRole('cell', { name: 'disco de corte', exact: true }).first(), 'não acharam'],
      ],
      zoom: sr,
    });
    await r.say('Lá está o disco de corte que acabamos de buscar. E outros clientes procuraram silicone e veda rosca.', {
      point: [
        [sr.getByRole('cell', { name: 'disco de corte', exact: true }).first(), 'o disco de corte'],
        [sr.getByRole('cell', { name: 'silicone', exact: true }).first(), 'silicone'],
        [sr.getByRole('cell', { name: 'veda rosca', exact: true }).first(), 'veda rosca'],
      ],
    });
    await r.say('Se a Boca vende, cadastre o produto. Se já está no site com outro nome, escreva também a palavra que o cliente usa.', {
      point: [[sr.getByRole('cell', { name: 'veda rosca', exact: true }).first(), 'a palavra que o cliente usa']],
    });
    const so = card('Termos sem resultado aberto');
    await r.say('Em Termos sem resultado aberto, a busca achou algo, mas o cliente não abriu. Talvez a foto ou o nome não ajudem.', {
      point: [
        [p.getByText('Termos sem resultado aberto', { exact: true }).first(), 'Termos sem resultado aberto'],
        [so.locator('tbody tr').first(), 'o cliente não abriu'],
      ],
      hold: 0.5,
    });
  },
});
