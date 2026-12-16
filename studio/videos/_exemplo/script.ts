// Reference script. Records the public shop (no sign-in) and shows each kind of step.
// Run: pnpm make exemplo   (or pnpm rec exemplo, then pnpm tts exemplo, then pnpm render exemplo)
import { defineVideo } from '../../lib/rec';

export default defineVideo({
  id: 'exemplo',
  slug: 'exemplo',
  module: 6,
  title: 'Exemplo: a loja vista pelo cliente',
  device: 'desktop',
  signedIn: false, // the public shop needs no sign-in
  tip: 'Abra o site no celular de vez em quando. É assim que a maioria dos clientes vê a loja.',
  async run(r) {
    const p = r.page;
    await r.open('https://boca.webbuildr.space/');
    await r.say('Esta é a página inicial da Boca, do jeito que o cliente vê. No alto ficam a busca, a sua loja e o carrinho de orçamento.', {
      highlight: p.getByRole('link', { name: /Carrinho/ }).first(),
    });
    await r.click(p.getByRole('link', { name: /Buscar produtos/ }).first(), 'Para procurar um produto, clique na busca.');
    await r.type(p.getByPlaceholder('Busque produtos, medidas ou marcas'), 'parafuso sextavado', 'Digite o que você procura, por exemplo, parafuso sextavado.');
    await r.act(() => p.keyboard.press('Escape'), 'Para fechar a busca, aperte Esc.');
    await r.click(p.getByRole('link', { name: 'Ferragens', exact: true }).first(), 'Pelo menu, o cliente também chega direto a um departamento.');
    const vitrine = p.getByRole('heading', { name: 'Ferragens à venda no site' });
    await r.scroll(vitrine, 'Rolando a página, aparecem os produtos à venda.');
    await r.say('Pronto! Em poucos cliques, o cliente encontra o que precisa.', { highlight: vitrine, zoom: true });
  },
});
