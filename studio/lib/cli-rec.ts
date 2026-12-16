// pnpm rec <id> [--headed]
import { pathToFileURL } from 'node:url';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { Rec, type VideoDef } from './rec';
import { findVideoFolder } from './config';

export async function record(id: string, headed = false, device?: VideoDef['device']) {
  const folder = findVideoFolder(id);
  const mod = (await import(pathToFileURL(folder.script).href)) as { default: VideoDef };
  const def = device ? { ...mod.default, device } : mod.default;
  if (!def || typeof def.run !== 'function') throw new Error(`${folder.script} must export default defineVideo({...})`);
  if (def.id !== folder.id) console.warn(`! script id "${def.id}" differs from folder id "${folder.id}"`);
  const r = new Rec(def);
  console.log(`● Recording ${def.id} "${def.title}" (${r.device}${headed ? ', headed' : ''})`);
  const t0 = Date.now();
  await r.start(headed);
  try {
    await def.run(r);
  } catch (e) {
    const message = (e as Error).message.split('\n').slice(0, 6).join('\n');
    const failing = r.currentStep;
    try {
      mkdirSync(join(r.dir, 'debug'), { recursive: true });
      await r.page.screenshot({ path: join(r.dir, 'debug', 'error.png') });
    } catch {}
    r.writeCapture({ step: r.steps.length + 1, ...r.failing, message });
    await r.stop();
    console.error(`\n✗ Failed at ${failing}\n  ${message.replace(/\n/g, '\n  ')}`);
    console.error(`  Partial capture kept: ${join(r.dir, 'capture.json')} (${r.steps.length} steps), screen: ${join(r.dir, 'debug', 'error.png')}`);
    throw Object.assign(new Error('recording failed'), { quiet: true });
  }
  const cap = r.writeCapture();
  await r.stop();
  console.log(`✓ ${cap.steps.length} steps, ${cap.steps.reduce((n, s) => n + s.shots.length, 0)} shots in ${((Date.now() - t0) / 1000).toFixed(1)} s → ${join(r.dir, 'capture.json')}`);
  return cap;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const id = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--device');
  if (!id) {
    console.error('Usage: pnpm rec <id> [--headed]');
    process.exit(2);
  }
  const d = args.indexOf('--device');
  record(id, args.includes('--headed'), d >= 0 ? (args[d + 1] as VideoDef['device']) : undefined).catch((e) => {
    if (!(e as { quiet?: boolean }).quiet) console.error(e);
    process.exit(1);
  });
}
