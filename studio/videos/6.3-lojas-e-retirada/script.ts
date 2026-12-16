// 6.3 Lojas e retirada: Itaipu e Piratininga. Comércio › Configurações › Locais: the two shops, their order, the
// location sheet (address, opening hours, "Retirada na loja": "Os clientes podem retirar aqui", "Pronto em",
// "Instruções", pickup hours). One edit is shown and thrown away by closing the sheet without "Salvar local".
import { defineVideo } from '../../lib/rec';
import { morePrivacy, noTourCard, ptBrowser, quietTours } from '../_m6-lib/helpers';

export default defineVideo({
  id: '6.3',
  slug: 'lojas-e-retirada',
  module: 6,
  title: 'Lojas e retirada: Itaipu e Piratininga',
  device: 'desktop',
  tip: 'Escreva nas Instruções onde fica o balcão de retirada e o que trazer, como o número do pedido. O cliente chega sabendo onde ir.',
  async run(r) {
    morePrivacy(r);
    await ptBrowser(r);
    await quietTours(r);
    const p = r.page;

    await r.open('/store/commerce/settings');
    await noTourCard(r);
    await r.click(p.getByRole('link', { name: /^Locais/ }), 'Marcelo, Roberta: as lojas da Boca ficam em Comércio, Configurações, na aba Locais.', {
      point: [[p.getByRole('list', { name: 'Comércio' }).getByRole('link', { name: 'Configurações' }), 'Configurações']],
    });
    const main = p.getByRole('main');
    const itaipu = main.getByRole('listitem').filter({ hasText: 'Loja Itaipu' });
    const pira = main.getByRole('listitem').filter({ hasText: 'Loja Piratininga' });
    await r.say('Aqui estão os dois locais: a Loja Itaipu e a Loja Piratininga, cada uma com o seu endereço.', {
      point: [
        [itaipu.getByText('Loja Itaipu', { exact: true }), 'a Loja Itaipu'],
        [pira.getByText('Loja Piratininga', { exact: true }), 'a Loja Piratininga'],
        [pira.getByText(/Estrada Francisco da Cruz Nunes/), 'o seu endereço'],
      ],
    });
    await r.say('As etiquetas resumem cada loja. Retirada, pronto em 1 hora, quer dizer que o cliente pode buscar ali.', {
      point: [
        [itaipu.getByText('Envia pedidos online'), 'As etiquetas'],
        [itaipu.getByText(/Retirada · pronto em/), 'Retirada, pronto em 1 hora'],
      ],
    });
    await r.say('A ordem conta: os pedidos do site tentam primeiro a loja de cima. As setas trocam a ordem.', {
      point: [
        [main.getByText('os pedidos online tentam os locais nesta ordem'), 'A ordem conta'],
        [main.getByRole('button', { name: 'Mover Loja Itaipu para baixo' }), 'As setas'],
      ],
    });
    await r.say('E se um dia abrir uma terceira loja, é só clicar em Adicionar local.', {
      point: [[main.getByRole('button', { name: 'Adicionar local' }), 'Adicionar local']],
    });
    await r.click(itaipu.getByRole('button', { name: 'Loja Itaipu, abrir' }), 'Clique numa loja para ver os detalhes. Vamos abrir Itaipu.');
    await r.wait(500);
    const d = p.getByRole('dialog').last();
    await r.say('Em Local ficam o nome, a rua, o CEP e o telefone da loja.', {
      point: [
        [d.getByRole('textbox', { name: 'Nome' }), 'o nome'],
        [d.getByRole('textbox', { name: 'Rua' }), 'a rua'],
        [d.getByRole('textbox', { name: 'CEP' }), 'o CEP'],
        [d.getByRole('textbox', { name: 'Telefone' }), 'o telefone'],
      ],
    });
    const hoursTitle = d.getByRole('heading', { name: 'Horário de funcionamento' });
    await r.scroll(hoursTitle, 'Mais abaixo, o Horário de funcionamento, dia por dia.', { align: 0.12 });
    await r.say('Cada dia tem a abertura e o fechamento. Sábado, por exemplo, das 8 à uma da tarde.', {
      point: [
        [d.getByRole('textbox', { name: 'Abertura seg.' }).first(), 'a abertura'],
        [d.getByRole('textbox', { name: 'Fechamento seg.' }).first(), 'o fechamento'],
        [d.getByRole('textbox', { name: 'Fechamento sáb.' }).first(), 'à uma da tarde'],
      ],
    });
    await r.say('O botão liga ou desliga o dia. No domingo está desligado: a loja fica fechada.', {
      point: [
        [d.getByRole('switch', { name: 'Aberto seg.' }).first(), 'liga ou desliga'],
        [d.getByRole('switch', { name: 'Aberto dom.' }).first(), 'No domingo'],
      ],
    });
    const pickupTitle = d.getByRole('heading', { name: 'Retirada na loja' });
    await r.scroll(pickupTitle, 'Agora a parte que mais interessa: Retirada na loja.', { align: 0.1 });
    const canPick = d.getByRole('switch', { name: 'Os clientes podem retirar aqui' });
    await r.say('Os clientes podem retirar aqui está ligado. É isso que põe Itaipu na lista de lojas do carrinho.', {
      point: [
        [d.getByText('Os clientes podem retirar aqui', { exact: true }), 'Os clientes podem retirar aqui'],
        [canPick, 'está ligado'],
      ],
    });
    await r.say('Pronto em é o prazo para separar o pedido. Na Boca, uma hora.', {
      point: [[d.getByRole('textbox', { name: /^Pronto em/ }), 'Pronto em']],
    });
    const ins = d.getByRole('textbox', { name: 'Instruções' });
    await r.say('Instruções é o recado para quem vai buscar. Ele aparece no e-mail de pedido pronto e na página do pedido.', {
      point: [
        [ins, 'Instruções'],
        [d.getByText('No e-mail Pronto e na página do pedido.'), 'no e-mail de pedido pronto'],
      ],
    });
    await r.type(ins, 'Retire no balcão da loja com o número do pedido e um documento.', 'Para mudar, é só escrever. Por exemplo, pedir um documento na retirada.');
    const save = d.getByRole('button', { name: 'Salvar local' });
    await r.say('O botão Salvar local acende. E repare: Entra no ar ao salvar. Não precisa publicar o site.', {
      point: [
        [save, 'Salvar local'],
        [d.getByText('Entra no ar ao salvar'), 'Entra no ar ao salvar'],
      ],
    });
    await r.say('Logo abaixo fica o Horário de retirada. Se for o mesmo da loja, use Igual ao horário de funcionamento.', {
      point: [
        [d.getByText('Horário de retirada').first(), 'Horário de retirada'],
        [d.getByRole('button', { name: 'Igual ao horário de funcionamento' }), 'Igual ao horário de funcionamento'],
      ],
    });
    await r.click(d.getByRole('button', { name: 'Fechar' }), 'Aqui era só um exemplo. Feche sem salvar, e nada muda.');
    await r.say('Piratininga funciona do mesmo jeito, com o endereço e o horário dela. Confira as duas sempre que mudar o horário da loja.', {
      point: [[pira.getByText('Loja Piratininga', { exact: true }), 'Piratininga']],
      hold: 0.5,
    });
  },
});
