// Render out/<id> to docs/videos/<id>.mp4 + docs/posters/<id>.jpg + docs/captions/<id>.vtt.
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import { execFile } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { promisify } from 'node:util';
import type { Capture, Narration, TimelineProps } from './types';
import { DOCS, OUT, STUDIO, curriculumInfo, loadCurriculum, outDir } from './config';
import { buildTimeline, buildVtt } from './timeline';

const run = promisify(execFile);

export interface RenderOpts {
  concurrency?: number;
  /** Render PNG stills at key moments instead of the video (out/<id>/stills/). */
  stills?: boolean;
  /** Render one PNG frame instead of the video. */
  frame?: number;
}

export function propsFor(id: string): { props: TimelineProps; narration?: Narration; capture: Capture } {
  const dir = outDir(id);
  const capPath = join(dir, 'capture.json');
  if (!existsSync(capPath)) throw new Error(`No ${capPath}. Run pnpm rec ${id} first.`);
  const capture = JSON.parse(readFileSync(capPath, 'utf8')) as Capture;
  const narrPath = join(dir, 'narration.json');
  let narration: Narration | undefined;
  if (existsSync(narrPath)) {
    narration = JSON.parse(readFileSync(narrPath, 'utf8')) as Narration;
    const stale = capture.steps.some((s) => narration!.steps.find((c) => c.index === s.index)?.text !== s.text);
    if (stale) throw new Error(`narration.json does not match capture.json. Run pnpm tts ${id} again.`);
  } else console.warn(`! No narration yet: silent render with estimated timings (run pnpm tts ${id})`);
  const info = curriculumInfo(id);
  const cur = loadCurriculum();
  const mod = info?.module ?? cur.modules.find((m) => m.number === String(capture.module));
  const props = buildTimeline({
    capture,
    narration,
    moduleNumber: String(mod?.number ?? capture.module),
    moduleName: mod?.title ?? '',
    next: info?.next,
  });
  return { props, narration, capture };
}

export async function render(id: string, opts: RenderOpts = {}) {
  const t0 = Date.now();
  const dir = outDir(id);
  const { props, narration } = propsFor(id);
  writeFileSync(join(dir, 'props.json'), JSON.stringify(props, null, 2));

  // public dir = out/<id> (shots, audio) + the shared brand files
  mkdirSync(join(dir, '_shared'), { recursive: true });
  for (const f of ['dmsans.woff2', 'logo.webp']) copyFileSync(join(STUDIO, 'public', f.endsWith('.woff2') ? `fonts/${f}` : f), join(dir, '_shared', f));

  const bundleDir = join(OUT, '_bundles', id);
  rmSync(bundleDir, { recursive: true, force: true });
  process.stdout.write('● Bundling… ');
  const serveUrl = await bundle({
    entryPoint: join(STUDIO, 'remotion', 'index.ts'),
    publicDir: dir,
    outDir: bundleDir,
    // several agents render at once: no shared webpack cache to fight over
    enableCaching: false,
    onProgress: () => {},
  });
  console.log('done');
  const inputProps = props as unknown as Record<string, unknown>;
  const composition = await selectComposition({ serveUrl, id: 'Tutorial', inputProps });

  if (opts.stills || opts.frame !== undefined) {
    const stillsDir = join(dir, 'stills');
    mkdirSync(stillsDir, { recursive: true });
    const frames = opts.frame !== undefined ? [{ name: `frame-${opts.frame}`, frame: opts.frame }] : keyFrames(props);
    for (const { name, frame } of frames) {
      const output = join(stillsDir, `${name}.png`);
      await renderStill({ composition, serveUrl, output, frame: Math.min(frame, props.totalFrames - 1), inputProps, imageFormat: 'png' });
      console.log(`  ✓ ${output}`);
    }
    rmSync(bundleDir, { recursive: true, force: true });
    return;
  }

  for (const d of ['videos', 'posters', 'captions']) mkdirSync(join(DOCS, d), { recursive: true });
  const tmp = join(dir, 'render.mp4');
  let last = -1;
  await renderMedia({
    composition,
    serveUrl,
    codec: 'h264',
    outputLocation: tmp,
    inputProps,
    crf: 26,
    x264Preset: 'slow',
    pixelFormat: 'yuv420p',
    audioCodec: 'aac',
    audioBitrate: '96k',
    imageFormat: 'jpeg',
    jpegQuality: 92,
    concurrency: opts.concurrency ?? 4,
    onProgress: ({ progress }) => {
      const pct = Math.floor(progress * 100);
      if (pct >= last + 10) {
        last = pct;
        process.stdout.write(`  ${pct}%`);
      }
    },
  });
  console.log('');
  const mp4 = join(DOCS, 'videos', `${id}.mp4`);
  await run('ffmpeg', ['-y', '-v', 'error', '-i', tmp, '-c', 'copy', '-movflags', '+faststart', mp4]);
  rmSync(tmp, { force: true });

  // poster: a still from the first content step, once its fade has finished
  const first = props.steps[0];
  const posterFrame = first ? first.from + 24 : Math.floor(props.totalFrames / 2);
  const posterPng = join(dir, 'poster.png');
  await renderStill({ composition, serveUrl, output: posterPng, frame: posterFrame, inputProps, imageFormat: 'png' });
  const poster = join(DOCS, 'posters', `${id}.jpg`);
  await run('ffmpeg', ['-y', '-v', 'error', '-i', posterPng, '-vf', 'scale=1280:-2:flags=lanczos', '-q:v', '4', poster]);

  if (narration) writeFileSync(join(DOCS, 'captions', `${id}.vtt`), buildVtt(props, narration));
  else rmSync(join(DOCS, 'captions', `${id}.vtt`), { force: true });

  rmSync(bundleDir, { recursive: true, force: true });
  const { stdout } = await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration,bit_rate', '-of', 'json', mp4]);
  const fmt = JSON.parse(stdout).format;
  const mb = statSync(mp4).size / 1e6;
  console.log(
    `✓ ${mp4}\n  ${Number(fmt.duration).toFixed(1)} s, ${mb.toFixed(2)} MB (${Math.round(Number(fmt.bit_rate) / 1000)} kb/s) in ${((Date.now() - t0) / 1000).toFixed(0)} s`,
  );
  console.log(`✓ ${poster} (${Math.round(statSync(poster).size / 1000)} kB)`);
  if (narration) console.log(`✓ ${join(DOCS, 'captions', `${id}.vtt`)}`);
}

/** Stills that show whether things line up: intro, each step's click moment and its end, the outro. */
function keyFrames(p: TimelineProps) {
  const out = [{ name: '00-intro', frame: 40 }];
  for (const s of p.steps) {
    const n = String(s.index + 1).padStart(2, '0');
    if (s.cursor.pressAt !== undefined) out.push({ name: `${n}-${s.kind}-a-press`, frame: s.from + s.cursor.pressAt + 2 });
    else if (s.scroll) out.push({ name: `${n}-scroll-a-mid`, frame: s.from + s.scroll.startAt + Math.floor(s.scroll.length / 2) });
    if (s.zoom) out.push({ name: `${n}-${s.kind}-b-zoom`, frame: s.from + Math.min(s.zoom.inAt + 24, s.zoom.outAt) });
    out.push({ name: `${n}-${s.kind}-c-end`, frame: s.from + s.duration - 6 });
  }
  out.push({ name: '99-outro', frame: p.outro.from + p.outro.duration - 10 });
  return out;
}
