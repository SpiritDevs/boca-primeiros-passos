// Helpers for videos 10.x, 11.x and 12.1 (no script.ts here, so the CLI skips this folder).
import type { Rec } from '../../lib/rec';
import { morePrivacy, quietTours } from '../_m1-lib/helpers';

export const MAILPIT = 'http://127.0.0.1:18025';

/** Before the first step: blur private names, keep tours and tour chips out of the shot (nothing saved). */
export async function prepare(r: Rec) {
  await morePrivacy(r);
  await quietTours(r, 'off');
}

/** Newest Mailpit message to an address, sent after `since` (ms). The outbox can take a minute. */
export async function mailTo(address: string, since: number, subject?: RegExp): Promise<string> {
  for (let i = 0; i < 240; i++) {
    const res = (await (await fetch(`${MAILPIT}/api/v1/messages?limit=30`)).json()) as {
      messages: { ID: string; Created: string; Subject: string; To: { Address: string }[] }[];
    };
    const m = res.messages.find(
      (x) => Date.parse(x.Created) >= since && x.To.some((t) => t.Address === address) && (!subject || subject.test(x.Subject)),
    );
    if (m) return m.ID;
    await new Promise((ok) => setTimeout(ok, 500));
  }
  throw new Error(`no e-mail to ${address}`);
}
