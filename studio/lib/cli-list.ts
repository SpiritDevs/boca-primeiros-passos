// pnpm list: where every video in the curriculum stands.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { DOCS, VIDEOS, loadCurriculum, outDir } from './config';
import type { Capture } from './types';

const cur = loadCurriculum();
const folders = new Map<string, string>();
for (const name of readdirSync(VIDEOS)) if (!name.startsWith('_')) folders.set(name.split('-')[0], name);

const rows: string[][] = [['id', 'A', 'folder', 'page', 'capture', 'voz', 'mp4', 'title']];
for (const m of cur.modules) {
  for (const v of m.videos) {
    const folder = folders.get(v.id);
    const dir = outDir(v.id);
    let capture = '';
    if (existsSync(join(dir, 'capture.json'))) {
      const c = JSON.parse(readFileSync(join(dir, 'capture.json'), 'utf8')) as Capture;
      capture = c.error ? `FAILED@${c.error.step}` : `${c.steps.length} steps`;
    }
    const mp4 = join(DOCS, 'videos', `${v.id}.mp4`);
    rows.push([
      v.id,
      cur.phaseA.includes(v.id) ? 'A' : '',
      folder ?? '',
      folder && existsSync(join(VIDEOS, folder, 'page.json')) ? 'yes' : '',
      capture,
      existsSync(join(dir, 'narration.json')) ? 'yes' : '',
      existsSync(mp4) ? `${(statSync(mp4).size / 1e6).toFixed(1)} MB` : '',
      v.title,
    ]);
  }
}
const widths = rows[0].map((_, i) => Math.max(...rows.map((r) => r[i].length)));
for (const r of rows) console.log(r.map((c, i) => (i === r.length - 1 ? c : c.padEnd(widths[i]))).join('  '));
const done = rows.slice(1).filter((r) => r[6]).length;
console.log(`\n${done} of ${rows.length - 1} rendered`);
