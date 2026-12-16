// 4.4 Dados da empresa: telefone, endereço, WhatsApp e horários. Read-only: shows Configurações › Dados da empresa,
// where Comércio reuses those details, the pickup locations, the WhatsApp number's place, and the two store pages.
// Nothing is changed (the run checks that the business details are the same at the end).
import { defineVideo } from '../../lib/rec';
import { morePrivacy, quietTours } from '../_m1-lib/helpers';
import { clean, noDevReloads, state } from '../_m45-lib/helpers';

const KEYS = ['name', 'address', 'mapsUrl', 'phone', 'phoneLink', 'email', 'tagline', 'hours'];

export default defineVideo({
  id: '4.4',
  slug: 'dados-da-empresa',
  module: 4,
  title: 'Dados da empresa: telefone, endereço, WhatsApp e horários',
  device: 'desktop',
  tip: 'Mudou um telefone ou um horário? Faça a ronda no mesmo dia: Dados da empresa, a página de cada loja e os Locais do Comércio. Assim ninguém liga para um número antigo.',
  async run(r) {
    const p = r.page;
    await morePrivacy(r);
    await quietTours(r);
    await noDevReloads(r);
    const before = await state(r);
    const snap = (s: any) => JSON.stringify(KEYS.map((k) => (k === 'name' ? s.site.name : s.site.settings[k])));
    await r.open('/store/settings');
    await clean(p);
    await p.mouse.move(700, 760);
    const rail = p.getByRole('navigation', { name: 'Administrador' });

    const cog = p.getByRole('button', { name: 'Configurações do site' });
    await r.say('Marcelo, Roberta: telefone, endereço, WhatsApp e horários. Neste vídeo vocês vão ver onde cada um fica.', {
      point: [[p.getByRole('heading', { name: 'Configurações', level: 1 }), 'onde cada um fica']],
    });
    await r.say('Tudo começa nas Configurações, que abrem pela engrenagem, aqui embaixo.', {
      point: [[cog, 'engrenagem']],
    });
    const card = p.getByRole('button', { name: /Dados da empresa/ }).first();
    await r.say('Na parte Site, o primeiro item é Dados da empresa: nome, telefone, endereço e e-mail.', {
      point: [
        [p.getByRole('navigation', { name: 'Seções das configurações' }).getByRole('button', { name: 'Site' }), 'parte Site'],
        [card, 'Dados da empresa'],
      ],
    });
    await r.click(card, 'Clique em Dados da empresa.');
    await r.wait(500);
    const main = p.locator('main');
    await r.say('O Nome do site aparece nas abas do navegador, no Google e nos links compartilhados.', {
      point: [[main.getByRole('textbox', { name: 'Nome do site' }), 'Nome do site']],
    });
    await r.say('Em Contato e localização ficam o Endereço e o Link de como chegar, que abre o Google Maps.', {
      point: [
        [main.getByRole('heading', { name: 'Contato e localização' }), 'Contato e localização'],
        [main.getByRole('textbox', { name: 'Endereço' }), 'Endereço'],
        [main.getByRole('textbox', { name: 'Link de como chegar' }), 'Link de como chegar'],
      ],
    });
    const tel = main.getByRole('textbox', { name: 'Telefone', exact: true });
    const telLink = main.getByRole('textbox', { name: /para ligar com um toque/ });
    await r.scroll(tel, 'Mais embaixo, os telefones e o e-mail.', { align: 0.35 });
    await r.say('Telefone é o número do jeito que as pessoas discam. Logo abaixo vai o mesmo número só com algarismos: é ele que faz o celular ligar com um toque.', {
      point: [
        [tel, 'Telefone é o número'],
        [telLink, 'só com algarismos'],
      ],
    });
    await r.say('Depois vêm o E-mail e o Slogan.', {
      point: [
        [main.getByRole('textbox', { name: 'E-mail' }), 'E-mail'],
        [main.getByRole('textbox', { name: 'Slogan' }), 'Slogan'],
      ],
    });
    await r.say('O site entrega esses dados ao Google, que mostra a Boca como loja, com endereço e telefone. Então vale manter tudo certinho.', {
      point: [
        [main.getByRole('textbox', { name: 'Endereço' }), 'endereço'],
        [tel, 'telefone'],
      ],
    });
    await r.say('Tudo se salva sozinho e entra no ar quando você publica. Hoje está tudo certo, então não vamos mudar nada.', {
      point: [[p.getByText('As configurações estão no ar').or(p.getByRole('button', { name: 'Publicar configurações' })).first(), 'quando você publica']],
    });

    // Comércio uses the same details
    await r.click(rail.getByRole('link', { name: /^Comércio/ }), 'Esses mesmos dados aparecem na loja. Clique em Comércio.');
    await r.wait(500);
    await clean(p);
    await r.click(p.locator('a[href="/store/commerce/settings"]').first(), 'Depois, em Configurações da loja.');
    await r.wait(600);
    await clean(p);
    await p.mouse.move(700, 600);
    await r.say('No quadro Loja aparecem a empresa, o contato e o endereço. Eles vêm de Dados da empresa: mudou lá, muda aqui.', {
      point: [
        [main.getByText('Empresa', { exact: true }).first(), 'a empresa'],
        [main.getByText('Contato', { exact: true }).first(), 'o contato'],
        [main.getByText('Endereço', { exact: true }).first(), 'o endereço'],
        [main.getByText(/de Configurações › Site › Dados da empresa/).first(), 'vêm de Dados da empresa'],
      ],
    });
    await r.say('E o WhatsApp? O número que recebe os pedidos de orçamento fica na aba Pagamentos, como mostra o vídeo seis ponto dois.', {
      point: [[main.getByText('Pagamentos', { exact: true }).first(), 'aba Pagamentos']],
    });
    const locais = main.locator('text=Locais').first();
    await r.click(locais, 'Agora, a aba Locais.');
    await r.wait(600);
    await p.mouse.move(700, 600);
    await r.say('Aqui estão as duas lojas, Itaipu e Piratininga. Cada uma tem endereço e horário para a retirada das encomendas. O vídeo seis ponto três mostra como mudar.', {
      point: [
        [main.getByText('Loja Itaipu', { exact: true }).first(), 'Itaipu'],
        [main.getByText('Loja Piratininga', { exact: true }).first(), 'Piratininga'],
      ],
    });

    // The store pages
    const edit = p.getByRole('link', { name: /Editar site/ }).first();
    await r.click(edit, 'Falta o que o cliente vê: as páginas das lojas. Clique em Editar site.');
    const side = p.getByRole('complementary').first();
    await side.getByRole('button', { name: 'Loja Itaipu', exact: true }).waitFor();
    await r.wait(800);
    await clean(p);
    await p.mouse.move(560, 28);
    await r.click(side.getByRole('button', { name: 'Loja Itaipu', exact: true }), 'Abra a página Loja Itaipu.');
    const frame = p.frameLocator('main iframe');
    const shops = frame.locator('[data-ve-section="s_shops"]');
    await shops.waitFor();
    await r.wait(800);
    await r.say('O cartão da loja tem o endereço, o horário, o telefone e o botão de WhatsApp de Itaipu.', {
      point: [
        [shops.getByText('Av. Central Ewerton Xavier, 2423').last(), 'o endereço'],
        [shops.getByText(/Seg a sex, 8h às 18h/).last(), 'o horário'],
        [shops.getByText('(21) 2709-6797').last(), 'o telefone'],
        [shops.getByText('Fale pelo WhatsApp').last(), 'botão de WhatsApp'],
      ],
    });
    await r.say('Esses textos são da própria página, e não de Dados da empresa. Para mudar, clique neles, como no vídeo de textos.', {
      point: [[shops.getByText(/Seg a sex, 8h às 18h/).last(), 'clique neles']],
    });
    await r.click(side.getByRole('button', { name: 'Loja Piratininga', exact: true }), 'A loja de Piratininga tem a página dela, com os mesmos itens.');
    await frame.locator('[data-ve-section="s_shops"]').getByText('Estrada Francisco da Cruz Nunes, 96').last().waitFor();
    await r.wait(600);
    const shops2 = frame.locator('[data-ve-section="s_shops"]');
    await r.say('Endereço, horário, telefone e WhatsApp de Piratininga, cada um no seu lugar.', {
      point: [
        [shops2.getByText('Estrada Francisco da Cruz Nunes, 96').last(), 'Endereço'],
        [shops2.getByText(/Seg a sex, 8h às 17h/).last(), 'horário'],
        [shops2.getByText('(21) 2608-6662').last(), 'telefone'],
        [shops2.getByText('Fale pelo WhatsApp').last(), 'WhatsApp'],
      ],
    });

    // The hours section, on the live site (its open/closed badge)
    await r.openSite('/lojas/itaipu');
    await clean(p);
    const hoursHead = p.getByRole('heading', { name: 'Horário de funcionamento' }).first();
    await r.scroll(hoursHead, 'No site no ar, a página da loja mostra o horário de novo, mais embaixo.', { align: 0.3 });
    await r.say('É a seção Horário de funcionamento: cada dia da semana e um aviso que diz se a loja está aberta agora.', {
      point: [
        [hoursHead, 'Horário de funcionamento'],
        [p.getByText('sábado', { exact: true }).first(), 'cada dia da semana'],
        [p.getByText(/^(Aberto|Fechado|Abre|Fecha) /).first(), 'um aviso'],
      ],
    });
    await r.say('Então, quando o horário mudar, atualize nos dois lugares da página: no cartão da loja e nesta seção.', {
      point: [[hoursHead, 'nesta seção']],
    });

    const after = await state(r);
    if (snap(before) !== snap(after)) throw new Error('The business details changed during the take');
  },
});
