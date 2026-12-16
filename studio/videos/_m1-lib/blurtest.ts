import { Rec } from '../../lib/rec';
import { morePrivacy } from './helpers';
const r = new Rec({ id: 'm1-blurtest', slug: 'x', module: 0, title: 'x', async run() {} });
await r.start();
morePrivacy(r);
await r.open('/store');
const res = await r.page.evaluate((needles: string[]) => {
  try {
  const hit = (s: string | null | undefined) => !!s && needles.some((n) => s.toLowerCase().includes(n.toLowerCase()));
  const marked: string[] = [];
  const mark = (el: Element | null) => { if (el instanceof HTMLElement) { el.style.setProperty('filter', 'blur(7px)', 'important'); marked.push(el.tagName); } };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) if (hit(n.nodeValue)) mark(n.parentElement);
  return marked;
  } catch (e) { return 'ERR ' + (e as Error).message; }
}, r.cfg.privacy);
console.log(res);
await r.stop();
