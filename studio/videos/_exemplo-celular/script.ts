// Reference script for phone videos (390×844): the frame shows the phone on the left and the step text on the
// right. Run: pnpm make exemplo-celular
import { defineVideo } from '../../lib/rec';

export default defineVideo({
  id: 'exemplo-celular',
  slug: 'exemplo-celular',
  module: 1,
  title: 'Exemplo: a loja no celular',
  device: 'phone',
  signedIn: false,
  async run(r) {
    const p = r.page;
    await r.open('https://boca.webbuildr.space/');
    await r.say('No celular, a loja da Boca se ajusta à tela.');
    await r.scroll(700, 'Role para baixo para ver as categorias.');
    await r.tap(p.getByRole('link', { name: /Buscar produtos/ }).first(), 'Para procurar um produto, toque na busca.');
    await r.type(p.getByPlaceholder('Busque produtos, medidas ou marcas'), 'bucha', 'Digite o que procura, por exemplo, bucha.');
    await r.say('Os resultados aparecem enquanto você digita.');
  },
});
