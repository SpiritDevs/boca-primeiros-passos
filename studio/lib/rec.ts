// The recorder. A video script calls r.say / r.click / r.type … and each call becomes one narrated step with
// real screenshots of the running app. Remotion animates the cursor, clicks, zooms and crossfades later, so
// audio and picture never drift and the voice can change without recording again.

import { chromium, devices, type Browser, type BrowserContext, type Locator, type Page, type Request } from 'playwright';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Box, Capture, CaptureStep, Device, StepKind } from './types';
import { loadConfig, outDir, type RecConfig } from './config';

export interface VideoDef {
  id: string;
  slug: string;
  module: number | string;
  title: string;
  device?: Device;
  /** Spoken and shown in the outro as "Dica: …". */
  tip?: string;
  /** Sign in with the storage state (default true). Set false for the public shop. */
  signedIn?: boolean;
  /** Override the user agent (phone defaults to an iPhone one). */
  userAgent?: string;
  run(r: Rec): Promise<void>;
}

export function defineVideo(def: VideoDef): VideoDef {
  return def;
}

export interface StepOpts {
  /** Yellow outline. On r.say: a locator on the current screen. On actions: `true` outlines the target before
   * the action, a locator is measured after the action and drawn on the result. */
  highlight?: Locator | boolean;
  /** Zoom (≈1.5×) towards the highlight / target, or towards the given locator. */
  zoom?: Locator | boolean;
  /** Seconds to hold after the narration ends. */
  hold?: number;
  /** When the click lands, as a fraction of the narration (0–1, default 0.75). */
  at?: number;
  /** Point at what the sentence talks about: the cursor glides to each thing (and rings it) as its phrase is
   * spoken. Each entry is a locator on the current screen, or [locator, 'phrase from the sentence'] to time the
   * arrival to that phrase (without a phrase they are spread evenly). On actions they all happen before the click.
   * Use it whenever the narration names or describes something on screen. */
  point?: PointSpec[];
}

export type PointSpec = Locator | [Locator, string];

export interface ScrollOpts extends StepOpts {
  /** Scroll this panel instead of the page (default: the target's nearest scrollable parent, or the page). */
  container?: Locator;
  /** Where to put the target, as a fraction of the viewport height (default 0.2). */
  align?: number;
}

export interface ActOpts extends StepOpts {
  /** Element the cursor goes to (and clicks, unless press: false) before the action runs. */
  target?: Locator;
  press?: boolean;
}

const VIEWPORTS: Record<Device, { width: number; height: number; dsf: number; mobile: boolean }> = {
  desktop: { width: 1440, height: 810, dsf: 2, mobile: false },
  phone: { width: 390, height: 844, dsf: 3, mobile: true },
  tablet: { width: 820, height: 1180, dsf: 2, mobile: true },
  'tablet-landscape': { width: 1180, height: 820, dsf: 2, mobile: true },
};

const IPHONE_UA = devices['iPhone 13']?.userAgent;
const IPAD_UA = devices['iPad (gen 7)']?.userAgent;

export class Rec {
  page!: Page;
  context!: BrowserContext;
  browser!: Browser;
  readonly cfg: RecConfig;
  readonly def: VideoDef;
  readonly dir: string;
  readonly shotsDir: string;
  readonly steps: CaptureStep[] = [];
  private shotCount = 0;
  private inflight = new Map<Request, number>();
  private current = '';
  private currentKind = '';
  private currentText = '';

  constructor(def: VideoDef, cfg = loadConfig()) {
    this.def = def;
    this.cfg = cfg;
    this.dir = outDir(def.id);
    this.shotsDir = join(this.dir, 'shots');
  }

  get device(): Device {
    return this.def.device ?? 'desktop';
  }

  get viewport() {
    const v = VIEWPORTS[this.device];
    return { width: v.width, height: v.height };
  }

  /** What the CLI prints when a step fails. */
  get currentStep() {
    return this.current;
  }

  get failing() {
    return { kind: this.currentKind || this.current, text: this.currentText || this.current };
  }

  async start(headed = false) {
    rmSync(this.shotsDir, { recursive: true, force: true });
    mkdirSync(this.shotsDir, { recursive: true });
    const v = VIEWPORTS[this.device];
    // --lang: native time/date inputs follow the browser's language (08:00, not 08:00 am)
    this.browser = await chromium.launch({ headless: !headed, args: ['--lang=pt-BR'] });
    const signedIn = this.def.signedIn !== false;
    let storageState: string | undefined;
    if (signedIn) {
      if (existsSync(this.cfg.storageState)) storageState = this.cfg.storageState;
      else console.warn(`! storageState ${this.cfg.storageState} not found: recording signed out`);
    }
    const ua =
      this.def.userAgent ?? (this.device === 'phone' ? IPHONE_UA : this.device.startsWith('tablet') ? IPAD_UA : undefined);
    this.context = await this.browser.newContext({
      viewport: { width: v.width, height: v.height },
      screen: { width: v.width, height: v.height },
      deviceScaleFactor: v.dsf,
      isMobile: v.mobile,
      hasTouch: v.mobile,
      userAgent: ua,
      locale: 'pt-BR',
      timezoneId: 'America/Sao_Paulo',
      reducedMotion: 'no-preference',
      colorScheme: 'light',
      storageState,
    });
    // tsx compiles functions passed to page.evaluate with a __name() helper the page does not have
    await this.context.addInitScript({ content: 'window.__name = window.__name || function (f) { return f; };' });
    // The local builder runs Vite in dev mode: a code edit elsewhere would reload the editor mid-take. Keep Vite's
    // reload socket silent in the recording browser (the editor's own live sync under /admin stays connected).
    try {
      const port = new URL(this.cfg.adminBase).port;
      if (port) await this.context.routeWebSocket((u) => u.port === port && !u.pathname.startsWith('/admin'), () => {});
    } catch { /* not a dev server */ }
    this.page = await this.context.newPage();
    this.page.setDefaultTimeout(15_000);
    this.context.on('request', (req) => {
      if (req.resourceType() === 'eventsource' || req.resourceType() === 'websocket') return;
      this.inflight.set(req, Date.now());
    });
    const done = (req: Request) => this.inflight.delete(req);
    this.context.on('requestfinished', done);
    this.context.on('requestfailed', done);
  }

  async stop() {
    await this.browser?.close().catch(() => {});
  }

  // ---------------------------------------------------------------- navigation

  /** Go to a URL. Relative paths use adminBase (or siteBase with { site: true }); absolute URLs as given. */
  async open(path: string, opts: { site?: boolean } = {}) {
    this.current = `open ${path}`;
    const base = opts.site ? this.cfg.siteBase : this.cfg.adminBase;
    const url = /^https?:\/\//.test(path) ? path : new URL(path, base.endsWith('/') ? base : base + '/').href;
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
    await this.settle(1000);
  }

  /** Same as open(path, { site: true }). */
  async openSite(path: string) {
    return this.open(path, { site: true });
  }

  // ---------------------------------------------------------------- steps

  /** A narrated step on the current screen. */
  async say(text: string, opts: StepOpts = {}) {
    return this.step('say', text, opts, async () => {
      await this.settle();
      const shot = await this.capture();
      const step: CaptureStep = this.base('say', text, opts, [shot]);
      const hl = isLocator(opts.highlight) ? await this.box(opts.highlight) : undefined;
      if (hl) step.highlight = { ...hl, on: 'before' };
      const z = isLocator(opts.zoom) ? await this.box(opts.zoom) : opts.zoom ? hl : undefined;
      if (z) step.zoom = z;
      const pts = await this.points(text, opts);
      if (pts) step.points = pts;
      return step;
    });
  }

  /** Measure `point` targets on the screen as it is now (before any action). */
  private async points(text: string, opts: StepOpts) {
    if (!opts.point?.length) return undefined;
    const out: { box: Box; phrase?: string }[] = [];
    for (const spec of opts.point) {
      const [loc, phrase] = Array.isArray(spec) ? spec : [spec, undefined];
      const box = await this.box(loc);
      if (!box) {
        process.stdout.write(`    ! point not visible on this screen, skipped${phrase ? ` ("${phrase}")` : ''}\n`);
        continue;
      }
      if (phrase && !text.toLowerCase().includes(phrase.toLowerCase())) process.stdout.write(`    ! point phrase "${phrase}" is not in the sentence; it will be spread evenly\n`);
      out.push(phrase ? { box, phrase } : { box });
    }
    return out.length ? out : undefined;
  }

  /** Click an element. Captures the screen before, where the cursor goes, and the screen after. */
  async click(target: Locator, text: string, opts: StepOpts = {}) {
    const touch = VIEWPORTS[this.device].mobile;
    return this.action(touch ? 'tap' : 'click', target, text, opts, async () => {
      if (touch) await target.tap();
      else await target.click();
    });
  }

  /** Tap an element (touch devices). */
  async tap(target: Locator, text: string, opts: StepOpts = {}) {
    return this.action('tap', target, text, opts, () => target.tap());
  }

  /** Point at an element without clicking (menus that open on hover, tooltips). */
  async hover(target: Locator, text: string, opts: StepOpts = {}) {
    return this.action('hover', target, text, opts, () => target.hover());
  }

  /** Click a field and type into it, keeping a few in-between screenshots for the typing animation. */
  async type(field: Locator, value: string, text: string, opts: StepOpts & { clear?: boolean } = {}) {
    return this.step('type', text, opts, async () => {
      const kind = await field.evaluate((el) => (el as HTMLInputElement).type ?? '').catch(() => '');
      if (kind === 'password') throw new Error('r.type() refuses password fields. Use r.fillSecret() (off camera).');
      for (const p of this.cfg.privacy) if (value.includes(p)) throw new Error('r.type() refuses private values.');
      await this.reveal(field);
      await this.settle();
      const before = await this.capture();
      const target = await this.box(field);
      const pts = await this.points(text, opts);
      const touch = VIEWPORTS[this.device].mobile;
      if (touch) await field.tap();
      else await field.click();
      if (opts.clear !== false) {
        await field.fill('');
      }
      const frames: string[] = [];
      const parts = chunk(value, Math.max(3, Math.min(6, Math.ceil(value.length / 5))));
      for (const part of parts) {
        await field.pressSequentially(part, { delay: 35 });
        await this.page.waitForTimeout(60);
        frames.push(await this.capture());
      }
      await this.settle();
      const after = await this.capture();
      const step = this.base('type', text, opts, [before, ...frames, after]);
      step.target = target;
      step.press = true;
      if (pts) step.points = pts;
      await this.decorate(step, opts, target);
      return step;
    });
  }

  /** Fill a field off camera (passwords, codes). No screenshot, no step. */
  async fillSecret(field: Locator, value: string) {
    this.current = 'fillSecret';
    await field.fill(value);
  }

  /** Scroll the page (pixels, or until a target is near the top) as a narrated step. */
  async scroll(to: Locator | number, text: string, opts: ScrollOpts = {}) {
    return this.step('scroll', text, opts, async () => {
      await this.settle();
      const before = await this.capture();
      const target = typeof to === 'number' ? undefined : to;
      const handle = opts.container
        ? await opts.container.elementHandle()
        : target
          ? await target.evaluateHandle((el) => {
              let p: HTMLElement | null = el.parentElement;
              while (p && p !== document.body && p !== document.documentElement) {
                const s = getComputedStyle(p);
                if (/(auto|scroll)/.test(s.overflowY) && p.scrollHeight > p.clientHeight + 4) return p;
                p = p.parentElement;
              }
              return null;
            })
          : null;
      const el = handle && (await (handle as import('playwright').JSHandle).evaluate((e: unknown) => !!e)) ? handle : null;
      const align = opts.align ?? 0.2;
      const targetEl = target ? await target.elementHandle() : null;
      // Where are we, how far to go, and which fixed bars sit over the scrolling region?
      const plan = await this.page.evaluate(
        ({ el, by, target, align }) => {
          const r = el ? (el as HTMLElement).getBoundingClientRect() : { x: 0, y: 0, width: innerWidth, height: innerHeight };
          const region = { x: r.x, y: r.y, width: r.width, height: r.height };
          const scroller = (el as HTMLElement | null) ?? document.scrollingElement ?? document.documentElement;
          let dy = by ?? 0;
          if (target) dy = (target as HTMLElement).getBoundingClientRect().top - region.y - region.height * align;
          const max = scroller.scrollHeight - scroller.clientHeight;
          dy = Math.max(-scroller.scrollTop, Math.min(max - scroller.scrollTop, dy));
          return { region, dy, y0: scroller.scrollTop };
        },
        { el, by: typeof to === 'number' ? to : undefined, target: targetEl, align },
      );
      const bars = () =>
        this.page.evaluate(
          ({ region }) => {
            let top = 0;
            let bottom = 0;
            for (const e of Array.from(document.querySelectorAll('body *'))) {
              const st = getComputedStyle(e);
              if (st.position !== 'fixed' && st.position !== 'sticky') continue;
              if (st.visibility === 'hidden' || st.display === 'none' || Number(st.opacity) === 0) continue;
              const b = e.getBoundingClientRect();
              if (b.height === 0 || b.width < region.width * 0.5 || b.height > region.height * 0.4) continue;
              if (b.top <= region.y + 4 && b.bottom > region.y) top = Math.max(top, b.bottom - region.y);
              else if (b.bottom >= region.y + region.height - 4 && b.top < region.y + region.height)
                bottom = Math.max(bottom, region.y + region.height - b.top);
            }
            return { top: Math.ceil(top), bottom: Math.ceil(bottom) };
          },
          { region: plan.region },
        );
      const band0 = await bars();
      const bandH = plan.region.height - band0.top - band0.bottom;
      const n = Math.max(1, Math.ceil(Math.abs(plan.dy) / Math.max(120, bandH * 0.7)));
      const shots = [before];
      const segments: number[] = [];
      let band = band0;
      let pos = plan.y0;
      for (let k = 1; k <= n; k++) {
        const now = await this.page.evaluate(
          ({ el, top }) => {
            const scroller = (el as HTMLElement | null) ?? document.scrollingElement ?? document.documentElement;
            scroller.scrollTo({ top, behavior: 'instant' as ScrollBehavior });
            return scroller.scrollTop;
          },
          { el, top: plan.y0 + (plan.dy * k) / n },
        );
        segments.push(now - pos);
        pos = now;
        await this.settle(k === n ? 500 : 250);
        const b = await bars();
        band = { top: Math.max(band.top, b.top), bottom: Math.max(band.bottom, b.bottom) };
        shots.push(await this.capture());
      }
      const step = this.base('scroll', text, opts, shots);
      step.scroll = { region: clipBox(round(plan.region), this.viewport), band, segments };
      if (isLocator(opts.highlight)) {
        const hl = await this.box(opts.highlight);
        if (hl) step.highlight = { ...hl, on: 'after' };
      } else if (opts.highlight === true && target) {
        const hl = await this.box(target);
        if (hl) step.highlight = { ...hl, on: 'after' };
      }
      if (opts.zoom) step.zoom = isLocator(opts.zoom) ? await this.box(opts.zoom) : step.highlight;
      return step;
    });
  }

  /** A custom action: before shot, optional cursor target, your code, settle, after shot. */
  async act(fn: () => Promise<unknown>, text: string, opts: ActOpts = {}) {
    return this.step('act', text, opts, async () => {
      if (opts.target) await this.reveal(opts.target);
      await this.settle();
      const before = await this.capture();
      const target = opts.target ? await this.box(opts.target) : undefined;
      const pts = await this.points(text, opts);
      await fn();
      await this.settle();
      const after = await this.capture();
      const step = this.base('act', text, opts, [before, after]);
      if (pts) step.points = pts;
      if (target) {
        step.target = target;
        step.press = opts.press !== false;
      }
      await this.decorate(step, opts, target);
      return step;
    });
  }

  /** Wait without making a step (animations, slow panels). */
  async wait(ms: number) {
    await this.page.waitForTimeout(ms);
  }

  /** Save a debug screenshot to out/<id>/debug/<name>.png. Not used in the video. */
  async shot(name = `debug-${Date.now()}`) {
    const dir = join(this.dir, 'debug');
    mkdirSync(dir, { recursive: true });
    await this.blurPrivate();
    await this.page.screenshot({ path: join(dir, `${name}.png`) });
    return join(dir, `${name}.png`);
  }

  // ---------------------------------------------------------------- internals

  private async action(kind: StepKind, target: Locator, text: string, opts: StepOpts, run: () => Promise<unknown>) {
    return this.step(kind, text, opts, async () => {
      await this.reveal(target);
      await this.settle();
      const before = await this.capture();
      const box = await this.box(target);
      if (!box) throw new Error('target is not visible');
      const pts = await this.points(text, opts);
      await run();
      await this.settle();
      const after = await this.capture();
      const step = this.base(kind, text, opts, [before, after]);
      step.target = box;
      step.press = kind !== 'hover';
      step.url = this.page.url();
      if (pts) step.points = pts;
      await this.decorate(step, opts, box);
      return step;
    });
  }

  private async decorate(step: CaptureStep, opts: StepOpts, target?: Box) {
    if (opts.highlight === true && target) step.highlight = { ...target, on: 'before' };
    else if (isLocator(opts.highlight)) {
      const hl = await this.box(opts.highlight);
      if (hl) step.highlight = { ...hl, on: 'after' };
    }
    if (isLocator(opts.zoom)) step.zoom = await this.box(opts.zoom);
    else if (opts.zoom) step.zoom = step.highlight ?? target;
  }

  private base(kind: StepKind, text: string, opts: StepOpts, shots: string[]): CaptureStep {
    const step: CaptureStep = { index: this.steps.length, kind, text: text.trim(), shots };
    if (opts.hold) step.hold = opts.hold;
    if (opts.at !== undefined) step.at = opts.at;
    return step;
  }

  private async step(kind: StepKind, text: string, _opts: StepOpts, build: () => Promise<CaptureStep>) {
    if (!text || !text.trim()) throw new Error(`r.${kind}() needs narration text`);
    this.current = `step ${this.steps.length + 1} (${kind}) "${text.slice(0, 70)}"`;
    this.currentKind = kind;
    this.currentText = text;
    const step = await build();
    this.steps.push(step);
    process.stdout.write(`  ✓ ${String(step.index + 1).padStart(2)} ${kind.padEnd(6)} ${text.slice(0, 80)}\n`);
    return step;
  }

  private async reveal(target: Locator) {
    await target.waitFor({ state: 'visible' });
    await target.scrollIntoViewIfNeeded().catch(() => {});
  }

  /** Bounding box in CSS px (viewport coordinates of the main frame), clipped to the viewport. */
  async box(target: Locator): Promise<Box | undefined> {
    const b = await target.boundingBox().catch(() => null);
    if (!b) return undefined;
    // A heading or paragraph is often much wider than its words: hug the text instead.
    const text = await target
      .evaluate((el) => {
        if (el.children.length && Array.from(el.children).some((c) => getComputedStyle(c).display !== 'inline')) return null;
        if (!(el.textContent ?? '').trim()) return null;
        const range = document.createRange();
        range.selectNodeContents(el);
        const r = range.getBoundingClientRect();
        return r.width > 0 ? { x: r.x, y: r.y, width: r.width, height: r.height } : null;
      })
      .catch(() => null);
    if (text && text.width < b.width * 0.85) {
      const frameOffset = { x: b.x - (await target.evaluate((el) => el.getBoundingClientRect().x)), y: b.y - (await target.evaluate((el) => el.getBoundingClientRect().y)) };
      return clipBox(round({ x: text.x + frameOffset.x, y: text.y + frameOffset.y, width: text.width, height: text.height }), this.viewport);
    }
    return clipBox(round(b), this.viewport);
  }

  /** Network quiet (ignoring streams), fonts loaded, then a fixed delay. */
  async settle(delay = 500) {
    const until = Date.now() + 4000;
    let quietSince = 0;
    while (Date.now() < until) {
      const now = Date.now();
      let busy = false;
      for (const [, t] of this.inflight) if (now - t < 5000) busy = true;
      if (!busy) {
        if (!quietSince) quietSince = now;
        if (now - quietSince >= 300) break;
      } else quietSince = 0;
      await this.page.waitForTimeout(80);
    }
    await this.page.evaluate(() => document.fonts.ready.then(() => true)).catch(() => {});
    await this.page.waitForTimeout(delay);
  }

  private async capture(): Promise<string> {
    await this.blurPrivate();
    const name = `${String(++this.shotCount).padStart(3, '0')}.png`;
    await this.page.screenshot({ path: join(this.shotsDir, name), scale: 'device', animations: 'allow', caret: 'hide' });
    return name;
  }

  /** Blur any element whose text or value contains a private string (sign-in e-mails). */
  private async blurPrivate() {
    if (!this.cfg.privacy.length) return;
    const script = `(${BLUR_SOURCE})(${JSON.stringify(this.cfg.privacy)})`;
    for (const frame of this.page.frames()) {
      try {
        await frame.evaluate(script);
      } catch (e) {
        const msg = (e as Error).message;
        // a frame that navigated away mid-shot is fine; anything else means the blur did not run
        if (!/detached|navigat|Execution context was destroyed|Target closed/i.test(msg)) {
          throw new Error(`privacy blur failed, not taking a screenshot: ${msg.split('\n')[0]}`);
        }
      }
    }
  }

  /** Writes out/<id>/capture.json (also on failure, with the steps that worked). */
  writeCapture(error?: Capture['error']) {
    const v = VIEWPORTS[this.device];
    const capture: Capture = {
      id: this.def.id,
      slug: this.def.slug,
      module: this.def.module,
      title: this.def.title,
      device: this.device,
      viewport: { width: v.width, height: v.height },
      deviceScaleFactor: v.dsf,
      tip: this.def.tip,
      recordedAt: new Date().toISOString(),
      steps: this.steps,
      ...(error ? { error } : {}),
    };
    mkdirSync(this.dir, { recursive: true });
    writeFileSync(join(this.dir, 'capture.json'), JSON.stringify(capture, null, 2));
    return capture;
  }
}

/** Runs in the page. Plain JavaScript in a string on purpose: tsx would wrap a real function in __name(). */
const BLUR_SOURCE = `function (needles) {
  var low = needles.map(function (n) { return String(n).toLowerCase(); });
  function hit(s) {
    if (!s) return false;
    s = String(s).toLowerCase();
    for (var i = 0; i < low.length; i++) if (s.indexOf(low[i]) >= 0) return true;
    return false;
  }
  function mark(el) {
    if (el && el.style) el.style.setProperty('filter', 'blur(7px)', 'important');
  }
  if (!document.body) return 0;
  var n = 0;
  var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (var t = walker.nextNode(); t; t = walker.nextNode()) if (hit(t.nodeValue)) { mark(t.parentElement); n++; }
  var fields = document.querySelectorAll('input, textarea');
  for (var i = 0; i < fields.length; i++) if (hit(fields[i].value) || hit(fields[i].getAttribute('placeholder'))) { mark(fields[i]); n++; }
  var labelled = document.querySelectorAll('[title], [aria-label], img[alt]');
  for (var j = 0; j < labelled.length; j++) {
    var el = labelled[j];
    if (hit(el.getAttribute('title')) || hit(el.getAttribute('aria-label')) || hit(el.getAttribute('alt'))) { mark(el); n++; }
  }
  return n;
}`;

function isLocator(x: unknown): x is Locator {
  return !!x && typeof x === 'object' && typeof (x as Locator).boundingBox === 'function';
}

function round(b: Box): Box {
  return { x: Math.round(b.x), y: Math.round(b.y), width: Math.round(b.width), height: Math.round(b.height) };
}

function clipBox(b: Box, vp: { width: number; height: number }): Box {
  const x = Math.max(0, b.x);
  const y = Math.max(0, b.y);
  const r = Math.min(vp.width, b.x + b.width);
  const btm = Math.min(vp.height, b.y + b.height);
  return { x, y, width: Math.max(0, r - x), height: Math.max(0, btm - y) };
}

function chunk(s: string, n: number): string[] {
  const chars = Array.from(s);
  const size = Math.ceil(chars.length / n) || 1;
  const out: string[] = [];
  for (let i = 0; i < chars.length; i += size) out.push(chars.slice(i, i + size).join(''));
  return out;
}
