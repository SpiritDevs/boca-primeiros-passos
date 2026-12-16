// L.5 Nota fiscal (NF-e). Comércio › Configurações › Imposto, card "Brasil: CNPJ e NF-e": CNPJ (an example number with
// valid check digits), Inscrição Estadual, Provedor de NF-e (Focus NFe for real, "Provedor de teste" here), Ambiente
// (Homologação / Produção), Série, saved. Then a paid test order and its NF-e card on the order sheet.
// What the code does (apps/server/src/commerce/nfe): a paid order (checkout or "Marcar como pago") asks the provider
// for its nota by itself; the Focus NFe token, regime and UF have no field in the admin (the team connects them);
// nothing e-mails the nota to the customer. Set L5_PART=settings to stop after the settings (rehearsal).
// Each take places one new test order (Cliente Exemplo, Entrega padrão) and puts Imposto back at the end.
import { defineVideo } from '../../lib/rec';
import { morePrivacy, noTourCard, quietTours } from '../_m6-lib/helpers';
import { placeTestOrder, resetTax } from '../_lc-lib/helpers';

/** Made up, with valid check digits (the field checks them). Not Boca's. */
const CNPJ = '11.222.333/0001-81';

export default defineVideo({
  id: 'L.5',
  slug: 'nota-fiscal',
  module: 'L',
  title: 'Nota fiscal (NF-e)',
  device: 'desktop',
  tip: 'Antes de passar para Produção, peça ao contador para conferir uma nota de teste. Uma nota errada em Produção dá trabalho para cancelar.',
  async run(r) {
    const p = r.page;
    morePrivacy(r);
    await quietTours(r);

    await r.open('/store/commerce/today');
    await noTourCard(r);
    const rail = p.getByRole('list', { name: 'Comércio' });
    await r.click(
      rail.getByRole('link', { name: 'Configurações' }),
      'Marcelo, Roberta: hoje a Boca só faz orçamento, então a nota fiscal pelo site está desligada. Quando vocês venderem pelo site, ela se liga em Configurações.',
      { point: [[p.getByRole('link', { name: 'Comércio', exact: true }), 'pelo site']] },
    );
    await noTourCard(r);
    const tab = p.getByRole('tab', { name: 'Imposto' }).or(p.getByRole('link', { name: 'Imposto', exact: true })).first();
    await r.click(tab, 'Abra a aba Imposto.');
    await r.wait(500);

    const main = p.getByRole('main');
    const box = main;
    await r.say('O quadro Brasil: CNPJ e NF-e tem o que a nota precisa saber da loja.', {
      point: [[main.getByText('Brasil: CNPJ e NF-e', { exact: true }), 'Brasil: CNPJ e NF-e']],
    });
    const cnpj = box.getByRole('textbox', { name: 'CNPJ', exact: true });
    await r.type(cnpj, CNPJ, 'Em CNPJ vai o CNPJ da Boca. No vídeo usamos um número de exemplo.');
    await r.say('Em Inscrição Estadual, o número da loja na Sefaz do Rio. O contador tem os dois.', {
      point: [[box.getByRole('textbox', { name: 'Inscrição Estadual' }), 'Inscrição Estadual']],
    });

    const provider = box.getByRole('combobox').first();
    await r.click(provider, 'Agora, o Provedor de NF-e: a empresa que manda cada nota para a Sefaz autorizar.');
    await r.wait(400);
    await r.say('Para valer, é a Focus NFe. Para treinar, tem o Provedor de teste, que não emite nada de verdade.', {
      point: [
        [p.getByRole('option', { name: 'Focus NFe' }), 'Focus NFe'],
        [p.getByRole('option', { name: 'Provedor de teste' }), 'Provedor de teste'],
      ],
    });
    await r.click(p.getByRole('option', { name: 'Provedor de teste' }), 'No vídeo, escolha Provedor de teste.');
    await r.wait(300);

    const env = box.getByRole('combobox').nth(1);
    await r.say('Em Ambiente, Homologação é o modo de testes da Sefaz: a nota sai, mas não vale. Produção é a nota de verdade.', {
      point: [[env, 'Homologação']],
    });
    const series = box.getByRole('textbox', { name: 'Série', exact: true });
    await r.type(series, '2', 'Em Série, use o número que o contador indicar. Se a loja já emite NF-e por outro sistema, escolha outra série, como a 2.');
    await r.say('Assim os números das notas do site não se cruzam com os do outro sistema.', { highlight: series, zoom: true });

    const save = p.getByRole('button', { name: 'Salvar alterações' });
    await r.act(
      async () => {
        await save.click();
        const t = p.getByText('Impostos salvos').first();
        await t.waitFor();
        await t.hover();
      },
      'Clique em Salvar alterações.',
      { target: save },
    );
    await r.say('Pronto, salvo. Vale na hora, sem publicar o site.', { point: [[p.getByText('Impostos salvos').first(), 'salvo']] });

    await r.say('E a Focus NFe? A conta é de vocês. Lá vai o cadastro da empresa e o certificado digital A1.', {
      point: [[provider, 'Focus NFe']],
    });
    await r.say('A Sefaz também precisa liberar a empresa para emitir NF-e. Normalmente é o contador quem cuida disso.');
    await r.say('Com tudo pronto, a equipe do Webbuildr liga a conta da Focus à loja. Essa ligação não tem campo aqui na tela.', {
      point: [[provider, 'a conta da Focus']],
    });
    await r.say('Resumindo, peça ao contador o CNPJ, a Inscrição Estadual, o regime de impostos e a série.', {
      point: [
        [cnpj, 'o CNPJ'],
        [box.getByRole('textbox', { name: 'Inscrição Estadual' }), 'a Inscrição Estadual'],
        [series, 'a série'],
      ],
    });
    if (process.env.L5_PART === 'settings') return;

    // Off camera: Cliente Exemplo buys on the shop with a test card and delivery, so a paid order exists now that the
    // store issues NF-e. The paid order asks the test provider for its nota by itself.
    const order = await placeTestOrder(r);

    await r.click(rail.getByRole('link', { name: /^Pedidos/ }), 'Agora, um pedido pago. A Cliente Exemplo acabou de comprar no site, com um cartão de teste. Clique em Pedidos.');
    await r.wait(600);
    const row = main.getByRole('row').filter({ hasText: order.number }).first();
    await r.click(row, `Abra o pedido dela, o ${order.number.slice(1)}.`);
    await r.wait(1200);
    const sheet = p.getByRole('dialog').last();
    const nfe = sheet.getByRole('heading', { name: 'NF-e', exact: true }).or(sheet.getByText('NF-e', { exact: true })).first();
    await r.scroll(nfe, 'Desça até NF-e.', { align: 0.25 });
    const waiting = sheet.getByText('Aguardando a SEFAZ').first();
    const authorised = sheet.getByText('Autorizada', { exact: true }).first();
    await r.say('A nota já foi para a Sefaz sozinha, assim que o pedido foi pago. Ninguém precisou clicar em nada.', {
      point: [[waiting.or(authorised).first(), 'já foi para a Sefaz']],
    });
    await r.say('E repare: Homologação, sem valor fiscal. É uma nota de teste.', {
      point: [[sheet.getByText('Homologação: sem valor fiscal').first(), 'Homologação, sem valor fiscal']],
    });
    if (await waiting.isVisible().catch(() => false)) {
      const now = sheet.getByRole('button', { name: /^Verificar agora/ }).first();
      await r.act(
        async () => {
          await now.click();
          await authorised.waitFor({ timeout: 15_000 });
          const t = p.getByText('NF-e autorizada').first();
          await t.waitFor().catch(() => {});
          await t.hover().catch(() => {});
        },
        'A Sefaz costuma levar um ou dois minutos. Para não esperar, clique em Verificar agora.',
        { target: now },
      );
    }
    await r.say('Autorizada. Aqui ficam o número da nota e a chave de acesso.', {
      point: [
        [authorised, 'Autorizada'],
        [sheet.getByText('Número', { exact: true }).first(), 'o número'],
        [sheet.getByText('Chave de acesso', { exact: true }).first(), 'a chave de acesso'],
      ],
    });
    const danfe = sheet.getByRole('link', { name: /DANFE/ }).first();
    await r.say('Em DANFE fica o PDF da nota. O XML é o arquivo que o contador pede.', {
      point: [
        [danfe, 'DANFE'],
        [sheet.getByRole('link', { name: 'XML', exact: true }).first(), 'O XML'],
      ],
    });
    await r.say('O site não manda a nota para o cliente. Baixe o DANFE e envie por e-mail ou WhatsApp.', { point: [[danfe, 'Baixe o DANFE']] });
    const cancel = sheet.getByRole('button', { name: 'Cancelar NF-e' }).first();
    await r.say('Se precisar cancelar, use Cancelar NF-e. A Sefaz pede um motivo, e em geral só aceita até 24 horas depois.', {
      point: [[cancel, 'Cancelar NF-e']],
    });
    await r.say('Cancelar a nota não cancela o pedido nem devolve o dinheiro. Isso se faz no próprio pedido.', {
      point: [[sheet.getByRole('button', { name: 'Editar pedido' }).first(), 'no próprio pedido']],
    });
    await r.say('Antes de ligar de verdade: o contador confere uma nota de teste, vocês mudam o Ambiente para Produção, e a equipe liga a Focus.', {
      point: [[sheet.getByText('Homologação: sem valor fiscal').first(), 'uma nota de teste']],
      hold: 0.5,
    });
    // Off camera: Imposto back to "Nenhum ainda" (no CNPJ, no série), as the store was before the take.
    await resetTax();
  },
});
