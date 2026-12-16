# Boca · Primeiros passos

Tutorial videos in Brazilian Portuguese for the Boca dos Parafusos team, and the small website that shows them.

- `docs/` is the website (GitHub Pages serves this folder): https://spiritdevs.github.io/boca-primeiros-passos/
- `studio/` records, narrates and renders the videos, and builds `docs/`. Start with [studio/README.md](studio/README.md).

```sh
cd studio
pnpm install
pnpm make <id>     # e.g. pnpm make 3.2
pnpm site
```

Node 26, pnpm 11, ffmpeg, the Playwright browsers in `~/Library/Caches/ms-playwright`, and `edge-tts` at the path in
`studio/rec.config.json`.
