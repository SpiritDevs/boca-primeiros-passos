// Test of `point`: the cursor glides to what the narration names.
import { defineVideo } from '../../lib/rec';

export default defineVideo({
  id: 'teste-pontos',
  slug: 'teste-pontos',
  module: 6,
  title: 'Teste: apontar o que a narração diz',
  device: 'desktop',
  signedIn: false,
  async run(r) {
    const p = r.page;
    await r.open('http://store.localhost:4491/');
    await r.say('No alto ficam a busca, a escolha da sua loja e o carrinho de orçamento.', {
      point: [
        [p.getByRole('link', { name: /Buscar produtos/ }).first(), 'a busca'],
        [p.getByText('Minha loja').first(), 'a escolha da sua loja'],
        [p.getByRole('link', { name: /Carrinho/ }).first(), 'o carrinho'],
      ],
    });
    await r.click(p.getByRole('link', { name: 'Ferragens', exact: true }).first(), 'Logo abaixo fica o menu de departamentos. Clique em Ferragens.', {
      point: [[p.getByRole('button', { name: /Departamentos/ }).first(), 'menu de departamentos']],
    });
  },
});
