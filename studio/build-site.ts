// pnpm site → docs/ (static, pt-BR, relative URLs; GitHub Pages serves the folder).
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DOCS, STUDIO, VIDEOS, loadCurriculum, type CurriculumModule } from './lib/config';

interface PageJson {
  resumo?: string;
  passos?: string[];
  dicas?: string[];
  perguntas?: { p: string; r: string }[];
}
interface Glossary {
  termo: string;
  texto: string;
  videos?: string[];
}
interface FaqGroup {
  grupo: string;
  perguntas: { p: string; r: string; videos?: string[] }[];
}

interface Video {
  id: string;
  title: string;
  module: CurriculumModule;
  phaseA: boolean;
  phaseIndex: number;
  ready: boolean;
  href?: string;
  seconds?: number;
  page: PageJson;
}

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

function duration(file: string): number | undefined {
  try {
    const out = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString().trim();
    return Number(out) || undefined;
  } catch {
    return undefined;
  }
}
const mmss = (sec?: number) => (sec ? `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, '0')}` : '');
const spoken = (sec?: number) => {
  if (!sec) return '';
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return m ? `${m} min${s ? ` ${s} s` : ''}` : `${s} s`;
};

// ------------------------------------------------------------------ data

const cur = loadCurriculum();
const folders = new Map<string, string>();
for (const name of readdirSync(VIDEOS)) {
  if (name.startsWith('_') || !existsSync(join(VIDEOS, name, 'script.ts'))) continue;
  folders.set(name.split('-')[0], name);
}

const videos: Video[] = [];
for (const m of cur.modules) {
  for (const v of m.videos) {
    const folder = folders.get(v.id);
    const mp4 = join(DOCS, 'videos', `${v.id}.mp4`);
    const ready = existsSync(mp4);
    let page: PageJson = {};
    const pj = folder ? join(VIDEOS, folder, 'page.json') : '';
    if (pj && existsSync(pj)) {
      try {
        page = JSON.parse(readFileSync(pj, 'utf8'));
      } catch (e) {
        console.warn(`! ${pj}: ${(e as Error).message}`);
      }
    }
    videos.push({
      id: v.id,
      title: v.title,
      module: m,
      phaseA: cur.phaseA.includes(v.id),
      phaseIndex: cur.phaseA.indexOf(v.id),
      ready,
      href: ready ? `${folder ?? `video-${v.id}`}.html` : undefined,
      seconds: ready ? duration(mp4) : undefined,
      page,
    });
  }
}
const glossary = (JSON.parse(readFileSync(join(STUDIO, 'site', 'glossario.json'), 'utf8')) as Glossary[]).sort((a, b) =>
  a.termo.localeCompare(b.termo, 'pt-BR'),
);
const faq = JSON.parse(readFileSync(join(STUDIO, 'site', 'perguntas.json'), 'utf8')) as FaqGroup[];
const byId = new Map(videos.map((v) => [v.id, v]));

// ------------------------------------------------------------------ parts

const ICON = {
  search:
    '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  play: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5z"/></svg>',
  check:
    '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  left: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5m6-7-7 7 7 7"/></svg>',
  right:
    '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14m-6-7 7 7-7 7"/></svg>',
  bulb: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1.1 1.3 1.1 2.2h5c0-.9.5-1.7 1.1-2.2A6 6 0 0 0 12 3z"/></svg>',
};

function layout(opts: { title: string; description: string; body: string; current?: 'videos' | 'glossario' | 'perguntas'; home?: boolean }) {
  const nav = (key: string, href: string, label: string) =>
    `<a href="${href}"${opts.current === key ? ' aria-current="page"' : ''}>${label}</a>`;
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>${esc(opts.title)}</title>
<meta name="description" content="${esc(opts.description)}">
<meta name="theme-color" content="#17191d">
<link rel="icon" href="assets/logo.webp" type="image/webp">
<link rel="preload" href="assets/dmsans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/site.css">
</head>
<body>
<a class="skip" href="#conteudo">Pular para o conteúdo</a>
<header class="top">
  <div class="wrap top-in">
    <a class="brand" href="index.html" aria-label="Primeiros passos: início">
      <img src="assets/logo.webp" alt="" width="58" height="48">
      <span><strong>Primeiros passos</strong><small>Boca dos Parafusos</small></span>
    </a>
    <nav class="menu" aria-label="Principal">
      ${nav('videos', 'index.html#modulos', 'Vídeos')}
      ${nav('glossario', 'glossario.html', 'Glossário')}
      ${nav('perguntas', 'perguntas.html', 'Perguntas frequentes')}
    </nav>
    <form class="search" role="search" action="index.html" method="get">
      <label class="sr" for="q">Buscar vídeos</label>
      ${ICON.search}
      <input id="q" name="q" type="search" placeholder="Buscar vídeos, ex.: foto, publicar" autocomplete="off" enterkeyhint="search"${opts.home ? ' data-live' : ''}>
    </form>
  </div>
</header>
<main id="conteudo">
${opts.body}
</main>
<footer class="foot">
  <div class="wrap foot-in">
    <p>Feito para a equipe da Boca dos Parafusos, em Niterói.</p>
    <p><a href="https://boca.webbuildr.space/">Abrir o site da Boca</a></p>
  </div>
</footer>
<script src="assets/site.js" defer></script>
</body>
</html>
`;
}

function searchText(v: Video) {
  const p = v.page;
  return norm(
    [v.id, v.title, v.module.title, p.resumo, ...(p.passos ?? []), ...(p.dicas ?? []), ...(p.perguntas ?? []).flatMap((q) => [q.p, q.r])]
      .filter(Boolean)
      .join(' '),
  );
}

function thumb(v: Video, size: 'card' | 'mini') {
  if (v.ready) {
    return `<span class="thumb"><img src="posters/${esc(v.id)}.jpg" alt="" width="1280" height="720" loading="lazy" decoding="async"><span class="play">${ICON.play}</span>${
      v.seconds ? `<span class="dur">${mmss(v.seconds)}</span>` : ''
    }</span>`;
  }
  return `<span class="thumb thumb-soon${size === 'mini' ? ' is-mini' : ''}" aria-hidden="true"><span class="num">${esc(v.id)}</span></span>`;
}

function card(v: Video, size: 'card' | 'mini' = 'card') {
  const meta = v.ready
    ? `<span class="meta"><span>${spoken(v.seconds)}</span><span class="seen" data-seen-label hidden>${ICON.check} Assistido</span></span>`
    : `<span class="meta"><span class="soon">Em breve</span></span>`;
  const inner = `${thumb(v, size)}<span class="card-text"><span class="vid">${
    size === 'mini' && v.phaseIndex >= 0 ? `${v.phaseIndex + 1}. ` : ''
  }Vídeo ${esc(v.id)}</span><span class="name">${esc(v.title)}</span>${meta}</span>`;
  const attrs = `class="card${size === 'mini' ? ' card-mini' : ''}${v.ready ? '' : ' is-soon'}" data-id="${esc(v.id)}" data-busca="${esc(searchText(v))}"`;
  return v.ready ? `<li><a ${attrs} href="${esc(v.href)}">${inner}</a></li>` : `<li><div ${attrs}>${inner}</div></li>`;
}

// ------------------------------------------------------------------ pages

function home() {
  const phase = cur.phaseA.map((id) => byId.get(id)!).filter(Boolean);
  const welcome = byId.get('0.1');
  const readyCount = videos.filter((v) => v.ready).length;
  const body = `
<section class="hero">
  <div class="wrap hero-in">
    <p class="eyebrow">Vídeos curtos em português</p>
    <h1>Primeiros passos no novo site da Boca</h1>
    <p class="lead">Cada vídeo mostra uma tarefa do dia a dia, em 2 a 4 minutos: mudar um texto, cadastrar um produto, responder um orçamento. Embaixo de cada vídeo ficam o passo a passo por escrito, as dicas e as dúvidas mais comuns.</p>
    <div class="hero-actions">
      ${
        welcome?.ready
          ? `<a class="btn" href="${esc(welcome.href)}">${ICON.play} Comece pelo vídeo de boas-vindas</a>`
          : `<a class="btn" href="#comece">Ver por onde começar ${ICON.right}</a>`
      }
      <a class="btn btn-ghost" href="perguntas.html">Perguntas frequentes</a>
    </div>
    <p class="count">${readyCount === 0 ? 'Os primeiros vídeos chegam em breve.' : `${readyCount} de ${videos.length} vídeos prontos.`}</p>
  </div>
</section>

<div class="wrap">
  <p class="results" id="resultado" role="status" aria-live="polite" hidden></p>

  <section class="block" id="comece" aria-labelledby="comece-t" data-hide-on-search>
    <div class="block-head">
      <div>
        <h2 id="comece-t">Comece por aqui</h2>
        <p>Os ${phase.length} vídeos da primeira semana, na ordem certa para assistir.</p>
      </div>
      <div class="progress" data-progress data-total="${phase.filter((v) => v.ready).length}" hidden>
        <span class="progress-text"></span>
        <span class="bar"><span></span></span>
      </div>
    </div>
    <ol class="row" role="list">${phase.map((v) => card(v, 'mini')).join('')}</ol>
  </section>

  <div id="modulos">
  ${cur.modules
    .map(
      (m) => `
  <section class="block module" aria-labelledby="m-${esc(m.number)}" data-module>
    <div class="block-head">
      <div>
        <p class="eyebrow eyebrow-dark">${m.number === 'L' ? 'Para depois' : `Módulo ${esc(m.number)}`}</p>
        <h2 id="m-${esc(m.number)}">${esc(m.title)}</h2>
        ${m.intro ? `<p>${esc(m.intro)}</p>` : ''}
      </div>
    </div>
    <ul class="grid" role="list">${m.videos.map((v) => card(byId.get(v.id)!)).join('')}</ul>
  </section>`,
    )
    .join('')}
  </div>
</div>`;
  return layout({
    title: 'Primeiros passos no novo site da Boca',
    description: 'Vídeos curtos, em português, para a equipe da Boca dos Parafusos cuidar do site e da loja.',
    body,
    current: 'videos',
    home: true,
  });
}

function videoPage(v: Video, i: number) {
  const prev = videos[i - 1];
  const next = videos[i + 1];
  const p = v.page;
  const navLink = (x: Video | undefined, dir: 'prev' | 'next') => {
    if (!x) return '<span></span>';
    const label = dir === 'prev' ? 'Vídeo anterior' : 'Próximo vídeo';
    const inner = `<span class="pn-label">${dir === 'prev' ? ICON.left : ''}${label}${dir === 'next' ? ICON.right : ''}</span><span class="pn-title">${esc(x.id)} · ${esc(x.title)}</span>${
      x.ready ? '' : '<span class="soon">Em breve</span>'
    }`;
    return x.ready ? `<a class="pn pn-${dir}" href="${esc(x.href)}">${inner}</a>` : `<div class="pn pn-${dir} is-soon">${inner}</div>`;
  };
  const body = `
<article class="wrap video-page" data-video="${esc(v.id)}">
  <p class="back"><a href="index.html#m-${esc(v.module.number)}">${ICON.left} Todos os vídeos</a></p>
  <p class="eyebrow eyebrow-dark">${v.module.number === 'L' ? 'Para depois' : `Módulo ${esc(v.module.number)}`} · ${esc(v.module.title)}</p>
  <h1>${esc(v.title)}</h1>
  <p class="sub">Vídeo ${esc(v.id)}${v.seconds ? ` · ${spoken(v.seconds)}` : ''}</p>
  <div class="player">
    <video controls playsinline preload="metadata" poster="posters/${esc(v.id)}.jpg" width="1920" height="1080">
      <source src="videos/${esc(v.id)}.mp4" type="video/mp4">
      <track kind="captions" srclang="pt-BR" label="Português (Brasil)" src="captions/${esc(v.id)}.vtt" default>
      <p>Seu navegador não abre este vídeo. <a href="videos/${esc(v.id)}.mp4">Baixe o vídeo</a>.</p>
    </video>
  </div>
  <div class="watch-row">
    <button type="button" class="btn btn-soft" data-toggle-seen aria-pressed="false">${ICON.check}<span>Marcar como assistido</span></button>
    <a class="link" href="videos/${esc(v.id)}.mp4" download>Baixar o vídeo</a>
  </div>
  ${p.resumo ? `<p class="lead lead-dark">${esc(p.resumo)}</p>` : ''}
  <div class="cols">
    ${
      p.passos?.length
        ? `<section aria-labelledby="passos"><h2 id="passos">Passo a passo</h2><ol class="steps">${p.passos.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></section>`
        : '<div></div>'
    }
    ${
      p.dicas?.length
        ? `<aside class="tips" aria-labelledby="dicas"><h2 id="dicas">${ICON.bulb} Dicas</h2><ul>${p.dicas.map((d) => `<li>${esc(d)}</li>`).join('')}</ul></aside>`
        : ''
    }
  </div>
  ${
    p.perguntas?.length
      ? `<section class="faq-video" aria-labelledby="faq"><h2 id="faq">Perguntas frequentes</h2>${p.perguntas
          .map((q) => `<details class="qa"><summary>${esc(q.p)}</summary><p>${esc(q.r)}</p></details>`)
          .join('')}</section>`
      : ''
  }
  <nav class="prevnext" aria-label="Outros vídeos">${navLink(prev, 'prev')}${navLink(next, 'next')}</nav>
</article>`;
  return layout({ title: `${v.id} · ${v.title} | Primeiros passos`, description: p.resumo ?? v.title, body });
}

function videoLinks(ids?: string[]) {
  const ready = (ids ?? []).map((id) => byId.get(id)).filter((v): v is Video => !!v && v.ready);
  if (!ready.length) return '';
  return `<p class="see">Veja o vídeo: ${ready.map((v) => `<a href="${esc(v.href)}">${esc(v.id)} · ${esc(v.title)}</a>`).join(', ')}</p>`;
}

function glossaryPage() {
  const body = `
<div class="wrap page">
  <p class="eyebrow eyebrow-dark">Palavras do painel</p>
  <h1>Glossário</h1>
  <p class="lead lead-dark">As palavras que aparecem no painel e nos vídeos, explicadas sem complicação.</p>
  <nav class="letters" aria-label="Termos">${glossary.map((g) => `<a href="#${slug(g.termo)}">${esc(g.termo)}</a>`).join('')}</nav>
  <dl class="gloss">
    ${glossary.map((g) => `<div id="${slug(g.termo)}"><dt>${esc(g.termo)}</dt><dd><p>${esc(g.texto)}</p>${videoLinks(g.videos)}</dd></div>`).join('')}
  </dl>
</div>`;
  return layout({ title: 'Glossário | Primeiros passos', description: 'As palavras do painel do site da Boca, explicadas.', body, current: 'glossario' });
}

function faqPage() {
  const body = `
<div class="wrap page">
  <p class="eyebrow eyebrow-dark">Dúvidas comuns</p>
  <h1>Perguntas frequentes</h1>
  <p class="lead lead-dark">As dúvidas que mais aparecem no começo. Toque numa pergunta para ver a resposta.</p>
  ${faq
    .map(
      (g) => `<section class="faq-group" aria-labelledby="${slug(g.grupo)}"><h2 id="${slug(g.grupo)}">${esc(g.grupo)}</h2>${g.perguntas
        .map((q) => `<details class="qa"><summary>${esc(q.p)}</summary><p>${esc(q.r)}</p>${videoLinks(q.videos)}</details>`)
        .join('')}</section>`,
    )
    .join('')}
</div>`;
  return layout({ title: 'Perguntas frequentes | Primeiros passos', description: 'Respostas para as dúvidas mais comuns sobre o site da Boca.', body, current: 'perguntas' });
}

function slug(s: string) {
  return norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

// ------------------------------------------------------------------ write

mkdirSync(join(DOCS, 'assets'), { recursive: true });
for (const f of ['site.css', 'site.js']) copyFileSync(join(STUDIO, 'site', f), join(DOCS, 'assets', f));
for (const f of ['dmsans.woff2']) copyFileSync(join(STUDIO, 'public', 'fonts', f), join(DOCS, 'assets', f));
copyFileSync(join(STUDIO, 'public', 'logo.webp'), join(DOCS, 'assets', 'logo.webp'));
writeFileSync(join(DOCS, '.nojekyll'), '');
writeFileSync(join(DOCS, 'index.html'), home());
writeFileSync(join(DOCS, 'glossario.html'), glossaryPage());
writeFileSync(join(DOCS, 'perguntas.html'), faqPage());
let pages = 0;
videos.forEach((v, i) => {
  if (!v.ready) return;
  writeFileSync(join(DOCS, v.href!), videoPage(v, i));
  pages++;
  if (!existsSync(join(DOCS, 'posters', `${v.id}.jpg`))) console.warn(`! ${v.id}: no poster`);
  if (!existsSync(join(DOCS, 'captions', `${v.id}.vtt`))) console.warn(`! ${v.id}: no captions`);
  if (!v.page.passos?.length) console.warn(`! ${v.id}: page.json has no "passos"`);
});
console.log(`✓ docs/: home, glossário, perguntas, ${pages} video page(s), ${videos.length - pages} em breve`);
