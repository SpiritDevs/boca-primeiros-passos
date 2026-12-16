// How the voice should say words it gets wrong. Applied to the TTS input only: captions and the website keep
// the written text. Add a line, run `pnpm tts <id>` again (only the changed steps go back to the voice).
//
// Keys match whole words. Case-sensitive keys (acronyms) stay case-sensitive; write a key in lower case to
// match any case. Longer keys win over shorter ones.

export const PRONOUNCE: Record<string, string> = {
  Webbuildr: 'Web Builder',
  webbuildr: 'Web Builder',
  SKU: 'esse cá u',
  SKUs: 'esse cá us',
  CSV: 'cê esse vê',
  'pop-up': 'pópap',
  'pop-ups': 'pópaps',
  URL: 'u erre éle',
  SEO: 'ésse é ó',
  CNPJ: 'cê ene pê jota',
  CPF: 'cê pê éfe',
  PDF: 'pê dê éfe',
  checkout: 'tchéquiaute',
  'mega menu': 'méga menu',
  Esc: 'ésqui',
  // Nota fiscal words, as a Brazilian accountant says them.
  'NF-e': 'éne éfe é',
  DANFE: 'dânfe',
  XML: 'xís ême éle',
  A1: 'á um',
  // The discount code in the discounts video.
  BOCA10: 'Boca dez',
  // Web addresses, said the way people in Brazil read them aloud.
  www: 'dáblio dáblio dáblio',
  https: 'agá tê tê pê ésse',
  'bocadosparafusos.com.br': 'boca dos parafusos ponto com ponto bê érre',
  'Registro.br': 'Registro ponto bê érre',
  'boca.webbuildr.space': 'boca ponto Web Builder ponto spêice',
};

export function pronounce(text: string): string {
  const keys = Object.keys(PRONOUNCE).sort((a, b) => b.length - a.length);
  let out = text;
  for (const key of keys) {
    const caseless = key === key.toLowerCase();
    const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(?<![\\p{L}\\p{N}-])${escaped}(?![\\p{L}\\p{N}-])`, caseless ? 'giu' : 'gu');
    out = out.replace(re, PRONOUNCE[key]);
  }
  return out;
}
