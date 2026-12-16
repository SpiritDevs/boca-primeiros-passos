// pnpm render <id> [--stills] [--frame N] [--concurrency N]
import { pathToFileURL } from 'node:url';
import { render } from './render';

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const id = args.find((a, i) => !a.startsWith('--') && !['--frame', '--concurrency'].includes(args[i - 1] ?? ''));
  if (!id) {
    console.error('Usage: pnpm render <id> [--stills] [--frame N] [--concurrency N]');
    process.exit(2);
  }
  const num = (flag: string) => {
    const i = args.indexOf(flag);
    return i >= 0 ? Number(args[i + 1]) : undefined;
  };
  render(id, { stills: args.includes('--stills'), frame: num('--frame'), concurrency: num('--concurrency') ?? Number(process.env.RENDER_CONCURRENCY || 4) }).catch(
    (e) => {
      console.error(`✗ ${(e as Error).message}`);
      process.exit(1);
    },
  );
}
