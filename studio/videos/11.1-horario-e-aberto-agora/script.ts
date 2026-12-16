// 11.1 Horário de funcionamento e o selo "Aberto agora". Loja Itaipu page in the editor: the badge, the section
// settings (De/Até picked, not typed), the note for holidays. The note edit is put back off camera afterwards.
import { defineVideo } from '../../lib/rec';
import { prepare } from '../_m10-lib/helpers';

export default defineVideo({
  id: '11.1',
  slug: 'horario-e-aberto-agora',
  module: 11,
  title: 'Horário de funcionamento e o selo "Aberto agora"',
  device: 'desktop',
  tip: 'Mudou o horário no fim do ano ou num feriado? Atualize aqui e também no Google Maps, no mesmo dia. Cliente que dá com a porta fechada não volta.',
  async run(r) {
    const p = r.page;
    await prepare(r);
    await r.openSite('/lojas/itaipu');
    const live = p.getByRole('heading', { name: 'Horário de funcionamento' }).first();
    await r.act(() => live.evaluate((el) => el.scrollIntoView({ block: 'center' })), 'Esta é a página da loja de Itaipu, no site. Desça até o horário.');
    const badge = p.getByText(/(Fechado|Aberto) agora/).first();
    await r.say('Aqui está a seção Horário de funcionamento: de segunda a sexta, no sábado e no domingo.', {
      point: [
        [live, 'Horário de funcionamento'],
        [p.getByText('segunda-feira', { exact: true }).first(), 'de segunda a sexta'],
        [p.getByText('sábado', { exact: true }).first(), 'no sábado'],
        [p.getByText('domingo', { exact: true }).first(), 'no domingo'],
      ],
    });
    await r.say('Embaixo do título fica o selo. Como agora é madrugada, ele diz Fechado agora, abre às 8h. No horário da loja, ele vira Aberto agora, com a hora de fechar.', {
      point: [[badge, 'fica o selo']],
      zoom: badge,
    });
    await r.say('O site faz essa conta sozinho, pelo horário de Brasília. Você só precisa manter os horários certos.', {
      point: [[p.getByText('08:00 - 18:00').first(), 'os horários certos']],
    });
    await r.open('/store/edit?doc=p_itaipu');
    await r.wait(5000);
    const f = p.frameLocator('main iframe');
    // In the editor the badge reads English ("Closed now"): keep the list at the top of the canvas so it stays out.
    const week = f.getByText('segunda-feira', { exact: true }).first();
    const toList = () => week.evaluate((el) => el.scrollIntoView({ block: 'start' }));
    const sunday = f.getByText('Confirme o horário em feriados.').first();
    await r.act(() => sunday.evaluate((el) => el.scrollIntoView({ block: 'start' })), 'Para mudar, abra a página da loja no editor e desça até o horário.');
    await r.click(sunday, 'Clique na seção.');
    const cog = p.getByRole('button', { name: 'Configurações da seção' });
    await r.act(
      async () => {
        await cog.click();
        await p.waitForTimeout(700);
        await toList();
      },
      'E depois em Configurações da seção.',
      { target: cog },
    );
    const aside = p.locator('aside').last();
    await r.say('Cada linha da lista é um horário: dias úteis, sábado e domingo.', {
      point: [
        [aside.getByText('Horário 1', { exact: true }), 'dias úteis'],
        [aside.getByText('Horário 2', { exact: true }), 'sábado'],
        [aside.getByText('Horário 3', { exact: true }), 'domingo'],
      ],
    });
    await r.click(aside.getByText('Horário 1', { exact: true }), 'Abra o Horário 1.');
    await toList();
    const de = aside.getByText('De', { exact: true }).locator('xpath=following::button[1]');
    const ate = aside.getByText('Até', { exact: true }).locator('xpath=following::button[1]');
    await r.say('Os dias são escolhidos em De e Até: segunda-feira até sexta-feira. Escolha sempre por aqui, em vez de escrever o dia.', {
      point: [
        [de, 'De'],
        [ate, 'Até'],
        [de, 'Escolha sempre por aqui'],
      ],
    });
    await r.say('Assim o selo Aberto agora entende os dias, e quem abrir o site em outro idioma vê os nomes certos.', {
      point: [[week, 'os nomes certos']],
    });
    const horas = aside.getByText('Horários', { exact: true }).last();
    await r.scroll(horas, 'Desça um pouco.', { align: 0.35 });
    await r.say('Em Horários vai a hora de abrir e de fechar, como oito às dezoito.', {
      point: [
        [horas, 'Em Horários'],
        [f.getByText('08:00 - 18:00').first(), 'oito às dezoito'],
      ],
    });
    const obs = aside.getByText('Observação', { exact: true });
    await r.scroll(obs, 'E os feriados? Desça até Observação.', { align: 0.5 });
    await r.say('Escreva aqui o que vale nos feriados. O texto aparece embaixo dos horários, na página.', {
      point: [
        [obs, 'Escreva aqui'],
        [f.getByText('Confirme o horário em feriados.').first(), 'embaixo dos horários'],
      ],
    });
    await r.say('Num feriado específico, como o Natal, avise também na barra de avisos, que aparece em outro vídeo.', {
      point: [[f.getByText('Confirme o horário em feriados.').first(), 'Num feriado específico']],
    });
    await r.say('Depois de mudar, clique em Publicar para a mudança ir para o site.', {
      point: [[p.getByRole('button', { name: /^Publicar/ }).first(), 'clique em Publicar']],
      hold: 0.5,
    });
  },
});
