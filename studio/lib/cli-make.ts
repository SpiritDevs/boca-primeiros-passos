// pnpm make <id> [--from tts|render] [--headed] [--no-site]
// Record → narrate → render → rebuild the site, stopping at the first failure.
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { STUDIO, curriculumInfo } from './config';
import { record } from './cli-rec';
import { narrate } from './tts';
import { render } from './render';

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const id = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--from');
  const fromAt = args.indexOf('--from');
  const from = fromAt >= 0 ? args[fromAt + 1] : 'rec';
  if (!id || !['rec', 'tts', 'render'].includes(from)) {
    console.error('Usage: pnpm make <id> [--from tts|render] [--headed] [--no-site]');
    process.exit(2);
  }
  const main = async () => {
    const t0 = Date.now();
    if (from === 'rec') await record(id, args.includes('--headed'));
    if (from === 'rec' || from === 'tts') await narrate(id);
    await render(id, { concurrency: Number(process.env.RENDER_CONCURRENCY || 4) });
    if (!args.includes('--no-site') && curriculumInfo(id)) {
      execFileSync(process.execPath, [join(STUDIO, 'node_modules', 'tsx', 'dist', 'cli.mjs'), join(STUDIO, 'build-site.ts')], { stdio: 'inherit', cwd: STUDIO });
    }
    console.log(`✓ ${id} done in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  };
  main().catch((e) => {
    if (!(e as { quiet?: boolean }).quiet) console.error(`✗ ${(e as Error).message}`);
    process.exit(1);
  });
}
