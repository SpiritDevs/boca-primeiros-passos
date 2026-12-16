# Primeiros passos: the video studio

How the Boca tutorial videos are made. You write one script per video. The recorder drives the real app with
Playwright and keeps a screenshot before and after every action. Remotion then animates the cursor, clicks, zooms
and crossfades over those screenshots, and the narration comes from Microsoft's neural voice. Picture and audio
can't drift, and the voice can change without recording again.

Everything a viewer sees or hears is Brazilian Portuguese. Write it for Marcelo and Roberta: "você", short
sentences, the exact words on screen.

## Commands

Run them from `studio/`.

```sh
pnpm make 3.2                  # record + narrate + render + rebuild the site, stopping at the first failure
pnpm make 3.2 --from tts       # keep the screenshots, narrate and render again (new voice, rate or pronunciation)
pnpm make 3.2 --from render    # keep screenshots and audio, render again (after changing timing or the composition)

pnpm rec 3.2 [--headed]        # record only → out/3.2/capture.json + out/3.2/shots/*.png
pnpm tts 3.2                   # narrate only → out/3.2/audio/*.wav + out/3.2/narration.json (cached by text)
pnpm render 3.2                # → docs/videos/3.2.mp4, docs/posters/3.2.jpg, docs/captions/3.2.vtt
pnpm render 3.2 --stills       # PNGs at each click, zoom and step end → out/3.2/stills/ (look at them!)
pnpm render 3.2 --frame 450    # one frame → out/3.2/stills/frame-450.png
pnpm site                      # rebuild docs/ (home, one page per rendered video, glossário, perguntas)
pnpm status                    # every video in the curriculum: script, page.json, capture, audio, mp4
pnpm tts --say "Clique em SKU" # hear a sentence through the pronunciation map (out/_say.wav)
pnpm check                     # TypeScript check of the whole studio
```

Narration text lives in the script, so a changed sentence needs `pnpm make <id>` (recording again is quick and
keeps narration and screenshots in step). `--from tts` is for a changed voice, rate or pronunciation.

Renders use 4 Chrome tabs (`RENDER_CONCURRENCY=2 pnpm render 3.2` for fewer). Different ids never touch each
other's files, so several agents can record and render at once.

## Folders

```
studio/videos/<id>-<slug>/script.ts   the recording script and narration (you write it)
studio/videos/<id>-<slug>/page.json   the text under the video on the site (you write it)
studio/videos/_exemplo/               reference: desktop, every kind of step, public shop
studio/videos/_exemplo-celular/       reference: phone layout
studio/out/<id>/                      screenshots, audio, props, stills (gitignored)
studio/curriculum.json                modules, ids and titles; the site and the video outro read it
studio/rec.config.json                adminBase, siteBase, storageState, privacy, voice
studio/lib/pronounce.ts               how the voice says words it gets wrong
studio/site/glossario.json            Glossário page
studio/site/perguntas.json            Perguntas frequentes page
docs/                                 the website GitHub Pages serves (generated, but committed)
```

The folder name must start with the id from `curriculum.json` (`3.2-mudar-textos`). Folders starting with `_`
are ignored by the site and by `pnpm status`. Put shared helpers there (`_m1-lib/helpers.ts`, no `script.ts`).

`rec.config.json` is overlaid by `/Users/coreybaines/wb-tut/auth/env.json` when it exists (same keys), and by
`REC_ADMIN_BASE`, `REC_SITE_BASE` and `REC_STORAGE_STATE`.

## A script

```ts
// studio/videos/3.2-mudar-textos/script.ts
import { defineVideo } from '../../lib/rec';

export default defineVideo({
  id: '3.2',
  slug: 'mudar-textos',
  module: 3,
  title: 'Mudar textos',                 // same as curriculum.json
  device: 'desktop',                     // 'phone' (390×844), 'tablet' (820×1180) or 'tablet-landscape'
  tip: 'Escreva como você fala no balcão. O cliente entende melhor.',   // spoken and shown at the end
  async run(r) {
    const p = r.page;                    // the Playwright page
    await r.open('/boca/edit');          // relative to adminBase; r.openSite('/lojas') for siteBase
    await r.say('Neste vídeo você vai aprender a mudar qualquer texto do site.');
    await r.click(p.getByRole('button', { name: 'Editar site' }), 'Clique em Editar site.');
    const canvas = p.frameLocator('main iframe');   // the editor shows the site in an iframe: boxes still line up
    await r.click(canvas.getByRole('heading', { level: 1 }), 'Clique no título que você quer mudar.');
    await r.type(p.getByLabel('Título'), 'Parafusos e muito mais', 'Digite o novo texto.');
    await r.say('Pronto! O texto foi salvo como rascunho.', { highlight: p.getByText('Salvo'), zoom: true });
  },
});
```

Each call is one step: one screen, one sentence or two of narration.

| Call | What it records |
|---|---|
| `r.say(text, { highlight?, zoom?, hold? })` | The current screen. `highlight`: a locator to outline in yellow. `zoom: true` zooms (1.5×) to the highlight, or pass a locator. |
| `r.click(locator, text, opts)` | Screen before, the target's box, the click, settle, screen after. The cursor glides to the target and clicks near the end of the sentence. On phone and tablet it taps. |
| `r.tap(locator, text, opts)` | Same with a tap (finger dot). |
| `r.hover(locator, text, opts)` | Glide and hover, no click ripple. |
| `r.type(locator, value, text, opts)` | Clicks the field, clears it (`clear: false` to keep), types with 3 to 6 in-between screenshots. Refuses password fields. |
| `r.scroll(locatorOrPixels, text, { align?, container? })` | Scrolls the page (or the panel the target is in) until the target is near the top. Sticky headers and bottom bars stay still in the video. |
| `r.act(async () => {...}, text, { target?, press? })` | Anything custom. Before shot, your code, settle, after shot. With `target`, the cursor goes there and clicks visually (your code does the real action). |
| `r.fillSecret(locator, value)` | Fills a field off camera. No screenshot, no step. Use it for passwords and codes. |
| `r.wait(ms)` | Waits without a step. |
| `r.shot(name)` | Debug screenshot to `out/<id>/debug/`. Not in the video. |
| `r.box(locator)` | The box the video would use (CSS px). |

Options on action steps: `highlight: true` outlines the target before the click; a locator is measured after the
action and outlined on the result. `zoom: true` zooms toward the highlight or the target. `at: 0.4` lands the click
at 40% of the sentence instead of 75%. `hold: 1` keeps the step on screen one more second.

### Point at what you talk about (`point`) — required

The client's first feedback: "you talk about what you can press and do, but the cursor doesn't move". Viewers
follow the cursor, so **every sentence that names or describes something on screen points at it**. Give each
thing the sentence names, with the phrase that names it; the cursor glides there just before the phrase is spoken
and a yellow ring shows it, then it moves on:

```ts
await r.say('No alto ficam a busca, a escolha da sua loja e o carrinho de orçamento.', {
  point: [
    [p.getByRole('link', { name: /Buscar produtos/ }).first(), 'a busca'],
    [p.getByText('Minha loja').first(), 'a escolha da sua loja'],
    [p.getByRole('link', { name: /Carrinho/ }).first(), 'o carrinho'],
  ],
});
// on actions the points come first, then the cursor goes on to click the target
await r.click(p.getByRole('link', { name: 'Ferragens' }), 'Logo abaixo fica o menu de departamentos. Clique em Ferragens.', {
  point: [[p.getByRole('button', { name: /Departamentos/ }), 'menu de departamentos']],
});
```

- The phrase must appear in the sentence (case doesn't matter). Without a phrase the points are spread evenly.
- A `say` with a `highlight` and no `point` now also moves the cursor to the highlight.
- Points are measured on the screen as it is at the start of the step; something off screen is skipped with a
  warning (scroll to it first). Keep to 1–4 points per sentence, in the order the sentence names them.
- Overview sentences ("Aqui você tem X, Y e Z") are the most important ones to point: one point per item.
- Reference: `videos/_teste-pontos/script.ts`.

Before every screenshot the recorder waits for the network to go quiet (up to 4 s, ignoring streams), for fonts,
then 500 ms. If a panel animates longer, add `await r.wait(600)` before the step.

## Recording rules

1. **Film the real thing.** The running Webbuildr admin, the real development database and the installed Boca
   theme. Never a mock screen, a fixture or a reconstruction. If the app can't run, stop and say why.
2. **Nothing private on screen.** Before every screenshot the recorder blurs any element whose text, value, title
   or alt contains a string in `privacy` (config plus env file). Add names with
   `r.cfg.privacy.push('Fulano')` at the top of `run`. If the blur can't run, the recording stops. Check the stills.
3. **No passwords or codes on camera.** `r.type` refuses password fields. Use `r.fillSecret`.
4. **Nothing outward.** Don't send real e-mails, WhatsApp messages, quotes or forms to real people, and don't
   publish to the live Boca site, unless the coordinator says the environment is safe for it. On the public shop
   (`https://boca.webbuildr.space`) never submit forms, add to cart or sign in.
5. **Clear the clutter first.** Close tours, tips and cookie banners before the first step (see the `clean()` and
   `quietTours()` helpers other agents wrote in `videos/3.1-*` and `videos/_m1-lib/`). Don't film English text if
   a pt-BR setting exists; report English you can't avoid to the coordinator.
6. **Show what you say.** Every sentence that names or describes something on screen points at it (`point`,
   above). Never describe a screen with a still cursor.
7. **One action per step.** "Clique em Publicar." is one click step. What happens next goes in the following
   `r.say`. The click lands at the end of its sentence, so a second sentence after it would play over the new screen.
8. **Narration.** pt-BR, "você", 6 to 20 words a sentence. Name buttons exactly as the screen does. Don't read
   out every label; say why. No English unless it is on screen. 2 to 4 minutes per video.
9. **Stable locators.** Prefer `getByRole(..., { name })`, `getByLabel`, `getByPlaceholder`. In the editor the site
   is in `p.frameLocator('main iframe')`.

## page.json

The text under the video on the site, in pt-BR:

```json
{
  "resumo": "Uma ou duas frases sobre o que o vídeo ensina.",
  "passos": ["Abra o editor em Editar site.", "Clique no texto que quer mudar.", "…"],
  "dicas": ["Uma dica curta e prática."],
  "perguntas": [{ "p": "Uma dúvida comum?", "r": "A resposta, em duas ou três frases." }]
}
```

`passos` are the written steps someone follows without the video, one action each, with the button names.

## Check your video before you hand it in

1. `pnpm render <id> --stills` and open every PNG in `out/<id>/stills/`: the cursor tip sits on the button, the
   outline hugs the right thing, nothing private is readable, no English that has a pt-BR setting, the zoom shows
   what the sentence talks about.
2. `pnpm render <id>` and check the size line: aim for under 15 MB for 3 minutes. The sample came out at 2.95 MB
   for 45.5 s (518 kb/s).
3. Read `docs/captions/<id>.vtt` once.
4. `pnpm site`, then open `docs/index.html` and `docs/<id>-<slug>.html`.
5. Commit `studio/videos/<id>-<slug>/`, `docs/videos/<id>.mp4`, `docs/posters/<id>.jpg`,
   `docs/captions/<id>.vtt` and the regenerated `docs/*.html`. Never `studio/out/`.

## Voice and pronunciation

Voice `pt-BR-ThalitaMultilingualNeural` via `edge-tts` (`rec.config.json` › `tts`, rate `+0%`). Audio is cached in
`out/_tts-cache` by voice + rate + spoken text, so a second run only fetches changed sentences.

`lib/pronounce.ts` rewrites words on their way to the voice only. Captions and the site keep the written text.
Add a line when the voice gets a word wrong, then `pnpm tts --say "a frase"` to hear it (or ask a human to listen).

## When a recording fails

The CLI prints the failing step and the Playwright error, keeps `out/<id>/capture.json` with the steps that
worked and saves the screen at the moment of failure to `out/<id>/debug/error.png`. Look at that PNG first.
`pnpm rec <id> --headed` shows the browser.

If you call `p.evaluate(() => ...)` yourself, it works: the recorder defines the `__name` helper tsx adds to
functions.

## How the video is built

- 1920×1080, 30 fps. Desktop screenshots are 1440×810 CSS px at 2× (2880×1620), shown at 1.33×, so a 1.5× zoom
  stays sharp. Phone: 390×844 at 3×, drawn in a phone frame on the left with the step text on the right.
- Intro (3.2 s): module, title and video number on the dark Boca band. Outro (4 s or longer): the `tip`, spoken,
  and "Próximo vídeo" from `curriculum.json`.
- Each step lasts its narration + 0.45 s (actions at least 1.8 s). The cursor appears with the first action and
  glides from where it was.
- H.264 CRF 26, x264 `slow`, yuv420p, AAC 96 kb/s, faststart. Poster: a still 0.8 s into the first step.
  Captions: one cue per sentence from the voice's own sentence timings, long sentences split at commas.
- `lib/timeline.ts` holds every timing decision; `remotion/Tutorial.tsx` only draws. `pnpm studio` opens Remotion
  Studio if you need to debug the composition (pass `--props=out/<id>/props.json --public-dir=out/<id>`).
