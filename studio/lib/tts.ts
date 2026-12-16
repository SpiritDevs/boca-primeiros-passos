// Narration: one WAV per step from Microsoft's neural voice (edge-tts), cached by text + voice + rate.
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { promisify } from 'node:util';
import type { Capture, Narration, NarrationClip, Sentence } from './types';
import { loadConfig, OUT, outDir } from './config';
import { pronounce } from './pronounce';

const run = promisify(execFile);
const CACHE = join(OUT, '_tts-cache');

interface Spoken {
  wav: string;
  duration: number;
  /** Sentence timings of the spoken text, from edge-tts SentenceBoundary events. */
  cues: Sentence[];
}

export async function speak(spoken: string, voice: string, rate: string, bin: string): Promise<Spoken> {
  mkdirSync(CACHE, { recursive: true });
  const hash = createHash('sha1').update(`${voice}|${rate}|${spoken}`).digest('hex').slice(0, 16);
  const wav = join(CACHE, `${hash}.wav`);
  const meta = join(CACHE, `${hash}.json`);
  if (existsSync(wav) && existsSync(meta)) return { wav, ...JSON.parse(readFileSync(meta, 'utf8')) };
  const mp3 = join(CACHE, `${hash}.${process.pid}.mp3`);
  const srt = join(CACHE, `${hash}.${process.pid}.srt`);
  let lastErr: unknown;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      await run(bin, ['--voice', voice, `--rate=${rate}`, '--text', spoken, '--write-media', mp3, '--write-subtitles', srt], {
        timeout: 60_000,
      });
      const tmpWav = join(CACHE, `${hash}.${process.pid}.wav`);
      await run('ffmpeg', ['-y', '-v', 'error', '-i', mp3, '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s16le', tmpWav]);
      const duration = await probeDuration(tmpWav);
      const cues = parseSrt(readFileSync(srt, 'utf8'));
      // rename last, so another agent narrating the same sentence never reads half a file
      renameSync(tmpWav, wav);
      writeFileSync(`${meta}.${process.pid}`, JSON.stringify({ duration, cues }));
      renameSync(`${meta}.${process.pid}`, meta);
      rmSync(mp3, { force: true });
      rmSync(srt, { force: true });
      return { wav, duration, cues };
    } catch (e) {
      lastErr = e;
      await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }
  throw new Error(`edge-tts failed for "${spoken.slice(0, 60)}": ${(lastErr as Error).message}`);
}

export async function probeDuration(file: string): Promise<number> {
  const { stdout } = await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]);
  return Number(stdout.trim());
}

function parseSrt(srt: string): Sentence[] {
  const t = (s: string) => {
    const [h, m, rest] = s.trim().split(':');
    const [sec, ms] = rest.split(/[,.]/);
    return Number(h) * 3600 + Number(m) * 60 + Number(sec) + Number(ms) / 1000;
  };
  const cues: Sentence[] = [];
  for (const block of srt.replace(/\r/g, '').split(/\n\n+/)) {
    const lines = block.trim().split('\n');
    const timing = lines.find((l) => l.includes('-->'));
    if (!timing) continue;
    const [a, b] = timing.split('-->');
    const text = lines.slice(lines.indexOf(timing) + 1).join(' ').trim();
    if (text) cues.push({ text, start: t(a), end: t(b) });
  }
  return cues;
}

export function splitSentences(text: string): string[] {
  return text
    .replace(/\s+/g, ' ')
    .trim()
    .split(/(?<=[.!?…])\s+(?=[^\s])/u)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Written sentences with times: 1:1 with the voice's sentence events when the counts match, else by length. */
export function timeSentences(written: string, spoken: Spoken): Sentence[] {
  const parts = splitSentences(written);
  if (spoken.cues.length === parts.length) {
    return parts.map((text, i) => ({ text, start: spoken.cues[i].start, end: spoken.cues[i].end }));
  }
  const first = spoken.cues[0]?.start ?? 0.05;
  const last = spoken.cues.at(-1)?.end ?? spoken.duration;
  const total = parts.reduce((n, p) => n + p.length, 0) || 1;
  let t = first;
  return parts.map((text) => {
    const len = ((last - first) * text.length) / total;
    const s = { text, start: t, end: t + len };
    t += len;
    return s;
  });
}

async function pool<T, R>(items: T[], n: number, fn: (x: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(n, items.length) }, async () => {
      while (i < items.length) {
        const k = i++;
        out[k] = await fn(items[k]);
      }
    }),
  );
  return out;
}

export async function narrate(id: string): Promise<Narration> {
  const cfg = loadConfig();
  const dir = outDir(id);
  const capPath = join(dir, 'capture.json');
  if (!existsSync(capPath)) throw new Error(`No ${capPath}. Run pnpm rec ${id} first.`);
  const cap = JSON.parse(readFileSync(capPath, 'utf8')) as Capture;
  if (cap.error) console.warn(`! capture.json is partial (recording failed at ${cap.error.kind}); narrating what is there`);
  const audioDir = join(dir, 'audio');
  rmSync(audioDir, { recursive: true, force: true });
  mkdirSync(audioDir, { recursive: true });
  const { voice, rate, bin } = cfg.tts;

  const jobs: { index: number; text: string }[] = cap.steps.map((s) => ({ index: s.index, text: s.text }));
  if (cap.tip) jobs.push({ index: -1, text: `Dica: ${cap.tip}` });

  const t0 = Date.now();
  const clips = await pool(jobs, 3, async (job): Promise<NarrationClip> => {
    const spoken = pronounce(job.text);
    const res = await speak(spoken, voice, rate, bin);
    const file = job.index < 0 ? 'audio/tip.wav' : `audio/step-${String(job.index + 1).padStart(2, '0')}.wav`;
    copyFileSync(res.wav, join(dir, file));
    process.stdout.write(`  ✓ ${job.index < 0 ? 'tip' : String(job.index + 1).padStart(3)} ${res.duration.toFixed(2)} s  ${job.text.slice(0, 70)}\n`);
    return { index: job.index, text: job.text, spoken, file, duration: res.duration, sentences: timeSentences(job.text, res) };
  });

  const narration: Narration = {
    id,
    voice,
    rate,
    steps: clips.filter((c) => c.index >= 0),
    tip: clips.find((c) => c.index < 0),
  };
  writeFileSync(join(dir, 'narration.json'), JSON.stringify(narration, null, 2));
  const total = clips.reduce((n, c) => n + c.duration, 0);
  console.log(`✓ ${clips.length} clips, ${total.toFixed(1)} s of speech in ${((Date.now() - t0) / 1000).toFixed(1)} s → ${join(dir, 'narration.json')}`);
  return narration;
}
