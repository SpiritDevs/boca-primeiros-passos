// pnpm tts <id>            narrate every step of out/<id>/capture.json
// pnpm tts --say "texto"   hear a sentence through the pronunciation map (writes out/_say.wav and plays it)
import { execFile } from 'node:child_process';
import { copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { narrate, speak } from './tts';
import { loadConfig, OUT } from './config';
import { pronounce } from './pronounce';

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const sayAt = args.indexOf('--say');
  const main = async () => {
    if (sayAt >= 0) {
      const text = args.slice(sayAt + 1).join(' ');
      const { voice, rate, bin } = loadConfig().tts;
      const spoken = pronounce(text);
      const res = await speak(spoken, voice, rate, bin);
      const file = join(OUT, '_say.wav');
      copyFileSync(res.wav, file);
      console.log(`spoken: ${spoken}\n${res.duration.toFixed(2)} s → ${file}`);
      if (!args.includes('--quiet')) execFile('afplay', [file]);
      return;
    }
    const id = args.find((a) => !a.startsWith('--'));
    if (!id) {
      console.error('Usage: pnpm tts <id> | pnpm tts --say "texto"');
      process.exit(2);
    }
    await narrate(id);
  };
  main().catch((e) => {
    console.error(`✗ ${(e as Error).message}`);
    process.exit(1);
  });
}
