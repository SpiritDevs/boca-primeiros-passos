// 6.1 Como o cliente faz um orçamento. The shopper's side on a phone: search, the size grid, several sizes at once,
// "Adicionar ao orçamento", the cart's quote form with pickup at a store, "Enviar orçamento", "Pedir no WhatsApp"
// (explained, not followed) and "Minhas listas". The quote it sends (Cliente Exemplo) is a real example quote that
// videos 9.1 and 9.2 answer.
import { defineVideo } from '../../lib/rec';
import { center, consentAnswered, morePrivacy } from '../_m6-lib/helpers';

export default defineVideo({
  id: '6.1',
  slug: 'como-o-cliente-faz-um-orcamento',
  module: 6,
  title: 'Como o cliente faz um orçamento',
  device: 'phone',
  signedIn: false,
  tip: 'Peça para o cliente escrever na observação quando vai buscar. Assim a Boca separa o pedido antes e ele não espera no balcão.',
  async run(r) {
    const p = r.page;
    morePrivacy(r);
    await consentAnswered(r);

    await r.openSite('/');
    const nav = p.getByRole('navigation', { name: 'Atalhos' });
    await r.say('Marcelo, Roberta: neste vídeo vocês veem o site da Boca como o cliente vê, no celular, pedindo um orçamento.');
    await r.say('O cliente acha os produtos pelo menu de Categorias, aqui embaixo, ou pela busca, lá em cima.', {
      point: [
        [nav.getByRole('button', { name: 'Categorias' }), 'menu de Categorias'],
        [p.getByRole('link', { name: /Buscar produtos ou medidas/ }).first(), 'pela busca'],
      ],
    });
    await r.click(p.getByRole('link', { name: /Buscar produtos ou medidas/ }).first(), 'Vamos pela busca. Toque em Buscar produtos ou medidas.');
    const box = p.getByRole('combobox', { name: 'Pesquisar' });
    await r.type(box, 'chipboard', 'Digite o nome do produto. Por exemplo, chipboard.');
    await r.wait(800);
    await r.say('Enquanto ele digita, já aparecem as categorias e os produtos que combinam.', {
      point: [
        [p.getByRole('option', { name: /^Categoria Chipboard Phillips/ }), 'as categorias'],
        [p.getByRole('option', { name: /^Parafuso chipboard bicromatizado/ }), 'os produtos'],
      ],
    });
    await r.click(p.getByRole('option', { name: /^Parafuso Chipboard Consultar preço/ }), 'Toque em Parafuso Chipboard.');
    await p.getByRole('heading', { level: 1, name: 'Parafuso Chipboard' }).waitFor();
    await r.wait(600);

    await r.say('Repare: não aparece preço. Está escrito Consultar preço, porque a Boca manda o preço no orçamento, já conferido com o estoque.', {
      point: [
        [p.getByRole('main').getByText('Consultar preço', { exact: true }).first(), 'Consultar preço'],
        [p.getByText('O preço vem no seu orçamento.').first(), 'manda o preço no orçamento'],
      ],
    });

    const gridTitle = p.getByRole('heading', { name: 'Escolha as medidas e as quantidades' });
    await r.scroll(gridTitle, 'Mais abaixo fica a grade de medidas: Escolha as medidas e as quantidades.', { align: 0.15, highlight: gridTitle });
    const legend = gridTitle.locator('xpath=following::ul[1]');
    await r.say('A legenda explica as marcas: a bolinha é Consultar disponibilidade, e o riscado é Não fabricado.', {
      point: [
        [legend.getByText('Consultar disponibilidade'), 'a bolinha'],
        [legend.getByText('Não fabricado'), 'o riscado'],
      ],
    });
    await r.say('Cada linha é uma espessura. Ao lado, quantos comprimentos a Boca tem nessa espessura.', {
      point: [
        [p.getByRole('rowheader', { name: /^3 mm/ }).getByText('3', { exact: true }), 'uma espessura'],
        [p.getByRole('rowheader', { name: /^3 mm/ }).getByText('9 medidas'), 'quantos comprimentos'],
      ],
    });
    await r.click(p.getByRole('rowheader', { name: /^3,5 mm/ }).getByRole('button'), 'Toque na espessura que o cliente quer. Por exemplo, 3,5 milímetros.');
    await r.wait(400);
    await center(p.getByRole('cell').filter({ hasText: '3,5 mm × 25 mm' }));
    await r.say('Agora aparecem os comprimentos. Os quadros riscados são medidas que não são fabricadas, então nem dá para pedir.', {
      point: [
        [p.getByRole('cell').filter({ hasText: '3,5 mm × 22 mm ·' }), 'os comprimentos'],
        [p.getByRole('cell').filter({ hasText: '3,5 mm × 45 mm ·' }), 'Os quadros riscados'],
      ],
    });
    const cell = (mm: number) => p.getByRole('cell').filter({ hasText: `3,5 mm × ${mm} mm ·` }).getByRole('spinbutton');
    await r.type(cell(25), '200', 'No comprimento de 25, ele digita a quantidade: 200 parafusos.');
    await r.type(cell(30), '100', 'Dá para escolher várias medidas de uma vez. No de 30, mais 100.');
    await r.say('A barra de baixo soma tudo: duas medidas, 300 unidades.', {
      highlight: p.getByText(/2 medidas · 300 unidades/).first(),
      zoom: true,
    });
    const add = p.getByRole('button', { name: 'Adicionar ao orçamento' }).first();
    // On a phone the bar's buttons sit under the tab bar until the grid ends (see PIPELINE-ISSUES.md).
    await r.scroll(p.getByRole('cell').filter({ hasText: '3,5 mm × 100 mm' }), 'Role até o fim da grade. Ali estão os botões para pedir.', { align: 0.3 });
    await r.say('O botão verde, Pedir no WhatsApp, leva essas medidas para o carrinho e manda o pedido pelo WhatsApp da loja.', {
      highlight: p.getByRole('button', { name: 'Pedir no WhatsApp' }).first(),
    });
    await r.click(add, 'Aqui vamos pelo caminho mais comum. Toque em Adicionar ao orçamento.');
    await r.wait(600);
    const sheet = p.getByRole('dialog').last();
    await r.say('As duas medidas foram para o carrinho, cada uma com a sua quantidade.', {
      point: [
        [sheet.getByText('25 mm × 3,5 mm').first(), 'As duas medidas'],
        [sheet.getByText('30 mm × 3,5 mm').first(), 'para o carrinho'],
        [sheet.getByRole('spinbutton').first(), 'a sua quantidade'],
      ],
    });
    await r.click(sheet.getByText('Ver carrinho', { exact: true }).first(), 'Toque em Ver carrinho.');
    await p.getByRole('heading', { level: 1, name: 'Seu carrinho' }).waitFor();

    const form = p.getByRole('complementary');
    await r.say('No carrinho, o cliente preenche os dados dele: o nome, o WhatsApp e o e-mail. Depois, diz como quer receber.', {
      point: [
        [form.getByRole('textbox', { name: 'Nome' }), 'o nome'],
        [form.getByRole('textbox', { name: 'WhatsApp' }), 'o WhatsApp'],
        [form.getByRole('textbox', { name: 'E-mail' }), 'o e-mail'],
        [form.getByText('Como deseja receber?'), 'como quer receber'],
      ],
    });
    await r.type(form.getByRole('textbox', { name: 'Nome' }), 'Cliente Exemplo', 'O nome…');
    await r.type(form.getByRole('textbox', { name: 'WhatsApp' }), '(21) 99999-0000', 'o WhatsApp…');
    await r.type(form.getByRole('textbox', { name: 'E-mail' }), 'cliente@exemplo.com.br', 'e o e-mail. É para lá que vai o link do orçamento.');
    await r.say('CPF ou CNPJ é opcional. Empresa e construtora costumam pôr o CNPJ.', {
      highlight: form.getByRole('textbox', { name: 'CPF ou CNPJ (opcional)' }),
    });
    await r.click(form.getByRole('radio', { name: 'Retirar na loja' }), 'Em Como deseja receber, ele escolhe Entrega ou Retirar na loja. Toque em Retirar na loja.', {
      point: [[form.getByRole('radio', { name: 'Entrega' }), 'Entrega']],
    });
    await r.wait(300);
    await center(form.getByRole('radio', { name: 'Loja Itaipu' }));
    await r.click(form.getByRole('radio', { name: 'Loja Itaipu' }), 'Aí escolhe a loja: Piratininga ou Itaipu. Aqui, Itaipu.', {
      point: [[form.getByRole('radio', { name: 'Loja Piratininga' }), 'Piratininga']],
    });
    await r.type(form.getByRole('textbox', { name: 'Observações gerais (opcional)' }), 'Busco amanhã de manhã.', 'Em Observações, dá para deixar um recado. Por exemplo, quando vai buscar.');
    await r.say('Aqui também tem Pedir no WhatsApp. O pedido chega ao painel do mesmo jeito, e o WhatsApp abre com a mensagem pronta para a loja.', {
      highlight: form.getByRole('button', { name: 'Pedir no WhatsApp' }),
    });
    await r.wait(1500);
    await r.click(form.getByRole('button', { name: 'Enviar orçamento' }), 'Pelo site mesmo, é só tocar em Enviar orçamento.');
    await p.getByRole('heading', { name: 'Orçamento enviado!' }).waitFor();
    await r.wait(500);
    await r.say('Orçamento enviado! O cliente ganha um número e um link para acompanhar o pedido.', {
      point: [
        [p.getByText(/^Q-\d{4}$/).first(), 'um número'],
        [p.getByRole('main').getByRole('textbox').first(), 'um link'],
      ],
    });
    await r.say('O link chega no e-mail dele também. Depois, a Boca responde com os preços, e o cliente aprova por aqui.', {
      point: [
        [p.getByText('Você recebe o link com os preços'), 'responde com os preços'],
        [p.getByText('Aprova e paga'), 'aprova'],
      ],
    });

    // Minhas listas
    await r.openSite('/produtos/boca-porca-sextavada-metrica-zb-ou-inox?variant=var_bc_7938003a73c22d');
    const heart = p.getByRole('button', { name: 'Salvar nos favoritos' });
    await center(heart);
    await r.say('Mais uma coisa útil: as listas. Em produtos com botões de medida, como esta porca, aparece um coração.', {
      point: [
        [p.getByRole('link', { name: 'M8 MA-1,25' }), 'botões de medida'],
        [heart, 'um coração'],
      ],
    });
    await r.click(heart, 'Toque no coração para guardar o que você compra sempre.');
    await r.click(p.getByRole('link', { name: /Minhas listas/ }), 'Depois, toque em Listas, aqui embaixo.');
    await p.getByRole('heading', { level: 1 }).waitFor();
    await r.say('Em Salvos neste aparelho fica tudo o que o cliente guardou. Na próxima compra, ele acha rapidinho, sem procurar.', {
      point: [
        [p.getByRole('heading', { level: 1 }), 'Salvos neste aparelho'],
        [p.getByRole('main').getByRole('listitem').first(), 'tudo o que o cliente guardou'],
      ],
      hold: 0.5,
    });
  },
});
