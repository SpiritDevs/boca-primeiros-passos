// 12.1 Como o site está indo: visitas e Google
// Painel's three top cards, then Análises › Visão geral (visits, results, speed, what to fix next) and Saúde do site
// (the score by area and the note that Google never shows the builder's test address). Nothing is changed.
import { defineVideo } from '../../lib/rec';
import { morePrivacy, quietTours } from '../_m1-lib/helpers';

export default defineVideo({
  id: '12.1',
  slug: 'como-o-site-esta-indo',
  module: 12,
  title: 'Como o site está indo: visitas e Google',
  device: 'desktop',
  tip: 'Uma vez por mês, abra Análises e resolva o primeiro item de O que corrigir a seguir. Um pouquinho por mês, e o site sobe no Google.',
  async run(r) {
    const p = r.page;
    await morePrivacy(r);
    await quietTours(r, 'off');
    const vis = (l: ReturnType<typeof p.getByText>) => l.filter({ visible: true }).first();

    await r.open('/store');
    await vis(p.getByText('Visitantes', { exact: true })).waitFor();
    await r.say('Marcelo, Roberta, para saber como o site está indo, comece pelo Painel. Os três cartões de cima resumem tudo.', {
      point: [
        [vis(p.getByText('Visitantes', { exact: true })), 'Os três cartões'],
        [vis(p.getByText('Cliques no Google', { exact: true })), 'resumem'],
        [vis(p.getByText('Saúde do site', { exact: true })), 'tudo'],
      ],
    });
    await r.say('Visitantes conta as pessoas que abriram o site. O período você escolhe aqui: 7, 30 ou 90 dias.', {
      point: [
        [vis(p.getByText('Visitantes', { exact: true })), 'Visitantes'],
        [p.getByRole('radio', { name: '7 dias' }), '7'],
        [p.getByRole('radio', { name: '90 dias' }), '90 dias'],
      ],
    });
    await r.say('Cliques no Google ainda está vazio. Ele começa a contar quando o site estiver no domínio próprio da Boca.', {
      point: [[vis(p.getByText(/Adicione seu domínio/)), 'ainda está vazio']],
    });
    await r.say('Saúde do site é uma nota de zero a cem para o site publicado. Quanto mais perto de cem, melhor.', {
      point: [[vis(p.getByText(/^\d+\/100$/)), 'uma nota']],
    });
    await r.click(p.getByRole('link', { name: 'Análises', exact: true }).first(), 'Para ver mais detalhes, abra Análises, na lateral.');
    await vis(p.getByText('Velocidade da página', { exact: true })).waitFor();
    await r.say('Em Visão geral ficam as visitas, os visitantes, os resultados e a velocidade da página.', {
      point: [
        [vis(p.getByText('Visitas', { exact: true })), 'as visitas'],
        [vis(p.getByText('Visitantes', { exact: true })), 'os visitantes'],
        [vis(p.getByText('Resultados', { exact: true })), 'os resultados'],
        [vis(p.getByText('Velocidade da página', { exact: true })), 'a velocidade'],
      ],
    });
    await r.say('Resultados conta o que os clientes fizeram no site, como mandar um formulário.', {
      point: [[vis(p.getByText('Resultados', { exact: true })), 'Resultados']],
    });
    await r.say('A velocidade está Bom: o site abre rápido no celular, e o Google gosta disso.', {
      point: [[vis(p.getByText('Bom', { exact: true })), 'Bom']],
    });
    await r.say('O gráfico mostra as visitas de cada dia. Num site novo ele começa baixinho, e tudo bem.', {
      point: [[p.getByRole('img', { name: /Visitas por dia/ }), 'O gráfico']],
    });
    const corrigir = p.getByRole('heading', { name: 'O que corrigir a seguir' });
    await r.scroll(corrigir, 'Mais abaixo, O que corrigir a seguir lista o que melhorar, começando pelo que pesa mais.', { align: 0.12 });
    const primeiro = corrigir.locator('xpath=ancestor::*[.//li][1]').getByRole('listitem').first();
    await r.say('Cada item diz o problema, a página e por que importa. Abrir leva direto até ela.', {
      point: [
        [primeiro.getByRole('paragraph').first(), 'o problema'],
        [primeiro.getByRole('paragraph').nth(1), 'a página'],
        [primeiro.getByRole('link', { name: 'Abrir' }), 'Abrir'],
      ],
    });
    await r.click(p.getByRole('link', { name: 'Saúde do site', exact: true }).first(), 'Agora, a aba Saúde do site.');
    const aviso = vis(p.getByText(/endereço padrão do builder/));
    await aviso.waitFor();
    await r.say('Este aviso é o mais importante: no endereço de teste, o Google nunca mostra o site. Com o domínio próprio, isso muda.', {
      point: [[aviso, 'Este aviso']],
    });
    await r.say('A nota vem separada por área: se o Google consegue ler, títulos e descrições, links e imagens.', {
      point: [
        [vis(p.getByText(/^O Google consegue ler/)), 'se o Google consegue ler'],
        [vis(p.getByText(/^Títulos e descrições/)), 'títulos e descrições'],
        [vis(p.getByText(/^Links/)), 'links'],
        [vis(p.getByText(/^Imagens e acessibilidade/)), 'imagens'],
      ],
    });
    await r.say('E a verificação roda sozinha depois de cada publicação. Vocês não precisam fazer nada.', {
      point: [[vis(p.getByText(/Última verificação/)), 'depois de cada publicação']],
    });
  },
});
