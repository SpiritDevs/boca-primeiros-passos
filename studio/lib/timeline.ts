// Turns capture.json + narration.json into frame-exact Remotion props. Every timing decision lives here, so
// the composition only draws.
import type { Box, Capture, Narration, NarrationClip, Pt, TimelineProps, TimelineStep } from './types';

export const FPS = 30;
const S = (sec: number) => Math.round(sec * FPS);

export const TIMING = {
  intro: 3.2,
  /** Narration starts this long after a step begins (the crossfade finishes first). */
  lead: 0.3,
  /** Silence after each narration. */
  pad: 0.45,
  minAction: 1.8,
  minSay: 1.5,
  /** Step-to-step crossfade, frames. */
  xfade: 8,
  /** Before → after crossfade, frames. */
  shotFade: 8,
  outroMin: 4,
};

export interface BuildInput {
  capture: Capture;
  narration?: Narration;
  moduleNumber: string;
  moduleName: string;
  next?: { id: string; title: string };
}

/** Rough speech length when there is no narration yet (silent preview renders). */
const estimate = (text: string) => Math.max(1.2, text.length / 14.5);

export function buildTimeline({ capture, narration, moduleNumber, moduleName, next }: BuildInput): TimelineProps {
  const vp = capture.viewport;
  const touch = capture.device !== 'desktop';
  const steps: TimelineStep[] = [];
  // the cursor stays hidden until the first step that points at something, then fades in on its way there
  let cursor: Pt = { x: vp.width * 0.55, y: vp.height * 0.78 };
  let shown = false;
  let t = S(TIMING.intro);

  for (const cs of capture.steps) {
    const clip = narration?.steps.find((c) => c.index === cs.index);
    const narr = clip?.duration ?? estimate(cs.text);
    const lead = TIMING.lead;
    const isAction = cs.kind !== 'say';
    let dur = Math.max(isAction ? TIMING.minAction : TIMING.minSay, lead + narr + TIMING.pad + (cs.hold ?? 0));
    const shots = cs.shots.map((f) => `shots/${f}`);
    const shotAt = shots.map(() => 0);
    const shotFade = shots.map(() => 0);
    const step: TimelineStep = {
      index: cs.index,
      kind: cs.kind,
      text: cs.text,
      from: t,
      duration: 0,
      overlap: TIMING.xfade,
      shots,
      shotAt,
      shotFade,
      cursor: { from: cursor, to: cursor, moveStart: 0, moveEnd: 0, visible: !touch && shown },
    };
    if (clip) step.audio = { src: clip.file, at: S(lead), duration: S(clip.duration) };

    const target = cs.target ? { x: cs.target.x + cs.target.width / 2, y: cs.target.y + cs.target.height / 2 } : undefined;
    const glide = (from: Pt, to: Pt) => Math.min(1.0, Math.max(0.5, Math.hypot(to.x - from.x, to.y - from.y) / 1400 + 0.4));

    if (cs.kind === 'type') {
      const frames = shots.length - 2;
      const pressAt = lead + Math.min(Math.max(narr * (cs.at ?? 0.3), 0.8), narr);
      const typeStart = pressAt + 0.3;
      const per = 0.24;
      const finalAt = typeStart + frames * per + 0.15;
      dur = Math.max(dur, finalAt + 0.9);
      for (let k = 1; k <= frames; k++) {
        shotAt[k] = S(typeStart + (k - 1) * per);
        shotFade[k] = 2;
      }
      shotAt[shots.length - 1] = S(finalAt);
      shotFade[shots.length - 1] = 4;
      if (target) setMove(step, cursor, target, pressAt, glide(cursor, target), touch, true);
    } else if (cs.kind === 'scroll' && cs.scroll) {
      const total = cs.scroll.segments.reduce((n, d) => n + Math.abs(d), 0);
      const startAt = lead + 0.25;
      const length = Math.min(1.8, Math.max(0.6, total / 1400 + 0.45));
      dur = Math.max(dur, startAt + length + 0.8);
      step.scroll = { ...cs.scroll, startAt: S(startAt), length: S(length) };
      // the scroll view draws the shots while it moves; afterwards the last shot stays
      for (let k = 1; k < shots.length; k++) shotAt[k] = S(startAt + length);
    } else if (isAction) {
      const pressAt = lead + Math.min(Math.max(narr * (cs.at ?? 0.75), 0.9), narr);
      const afterAt = Math.min(pressAt + 0.15, dur - 0.5);
      dur = Math.max(dur, afterAt + 0.7);
      if (target) setMove(step, cursor, target, pressAt, glide(cursor, target), touch, cs.press !== false && cs.kind !== 'hover');
      if (cs.kind === 'hover' && target) {
        shotAt[1] = step.cursor.moveEnd + S(0.1);
      } else {
        shotAt[1] = S(afterAt);
      }
      shotFade[1] = TIMING.shotFade;
    }

    // Point at what the narration names: glide to each thing as its phrase is spoken, ring it, then move on.
    const explicit = cs.kind !== 'scroll' && cs.points?.length ? cs.points : undefined;
    const auto: { box: Box; phrase?: string }[] | undefined = !explicit && cs.kind === 'say' && cs.highlight && cs.highlight.width > 0 ? [{ box: cs.highlight }] : undefined;
    const pts = explicit ?? auto;
    if (pts) {
      const startPos = cursor;
      const mainStart = cs.kind === 'say' ? undefined : step.cursor.moveStart;
      // latest arrival: before the main move to the click target, or near the end of the narration
      const limit = mainStart !== undefined ? mainStart / FPS - 0.25 : lead + narr;
      const arrivals = pointTimes(pts, cs.text, clip, narr, lead, limit, !!auto);
      const legs: { to: Pt; start: number; end: number }[] = [];
      const marks: { box: Box; from: number; to: number }[] = [];
      let at = startPos;
      let prevEnd = S(0.1);
      pts.forEach((pt, i) => {
        const to = { x: pt.box.x + pt.box.width / 2, y: pt.box.y + pt.box.height / 2 };
        const end = Math.max(S(arrivals[i]), prevEnd + S(0.35));
        const start = Math.max(prevEnd + 2, end - S(glide(at, to)));
        legs.push({ to, start, end });
        at = to;
        prevEnd = end;
      });
      if (explicit) {
        legs.forEach((leg, i) => {
          const next = legs[i + 1]?.start ?? (mainStart !== undefined ? mainStart : undefined);
          marks.push({ box: pts[i].box, from: leg.end - 3, to: next !== undefined ? next + 4 : -1 });
        });
      }
      if (cs.kind === 'say') {
        // hold the step until the last ring has been seen
        dur = Math.max(dur, prevEnd / FPS + 0.9);
        step.cursor = { from: startPos, to: at, moveStart: 0, moveEnd: 0, legs, visible: !touch };
      } else {
        step.cursor.legs = legs;
        step.cursor.from = touch ? step.cursor.to : at;
        if (step.cursor.moveEnd > step.cursor.moveStart || step.cursor.pressAt !== undefined) {
          step.cursor.moveStart = Math.min(Math.max(step.cursor.moveStart, prevEnd + 3), Math.max(step.cursor.moveEnd - 6, prevEnd + 1));
        }
      }
      if (!touch && !shown) {
        step.cursor.appear = true;
        step.cursor.appearAt = legs[0].start;
        shown = true;
      }
      if (marks.length) step.marks = marks;
    }

    if (cs.highlight) {
      step.highlight = cs.highlight;
      step.highlightAt = cs.highlight.on === 'after' ? shotAt[shots.length - 1] + S(0.25) : S(0.35);
    }
    step.duration = S(dur);
    if (step.marks) for (const m of step.marks) if (m.to < 0) m.to = step.duration - S(0.3);
    if (cs.zoom && cs.zoom.width > 0) {
      const inAt = cs.kind === 'say' ? S(0.35) : S(0.15);
      const outAt = Math.max(inAt + S(1.2), step.duration - S(0.75));
      step.zoom = { box: cs.zoom, inAt, outAt };
    }
    if (cs.target && !touch && !shown) {
      step.cursor.appear = true;
      shown = true;
    }
    if (shown && !touch) step.cursor.visible = true;
    if (step.cursor.to) cursor = step.cursor.to;
    steps.push(step);
    t += step.duration;
  }

  const tip = narration?.tip;
  const outroDur = Math.max(TIMING.outroMin, tip ? TIMING.lead + 0.4 + tip.duration + 1.0 : 0);
  const outro: TimelineProps['outro'] = {
    from: t,
    duration: S(outroDur),
    tip: capture.tip,
    next,
  };
  if (tip) outro.audio = { src: tip.file, at: S(TIMING.lead + 0.4), duration: S(tip.duration) };
  if (steps.length) steps[steps.length - 1].overlap = 12;

  return {
    fps: FPS,
    width: 1920,
    height: 1080,
    totalFrames: t + outro.duration,
    video: {
      id: capture.id,
      title: capture.title,
      moduleNumber,
      moduleName,
      device: capture.device,
      viewport: vp,
    },
    intro: { from: 0, duration: S(TIMING.intro) },
    steps,
    outro,
  };
}

/** When (seconds from the step's start) the cursor should arrive at each point: just before its phrase is spoken
 * (from the sentence timings), else spread evenly through the narration. Never after `limit`. */
function pointTimes(pts: { phrase?: string }[], text: string, clip: NarrationClip | undefined, narr: number, lead: number, limit: number, auto: boolean): number[] {
  const n = pts.length;
  if (auto) return [lead + Math.min(0.6, narr * 0.2)];
  const lower = text.toLowerCase();
  const span = Math.max(0.6, limit - lead);
  const out = pts.map((pt, i) => {
    const even = lead + span * ((i + 0.5) / n) * 0.9;
    if (!pt.phrase) return even;
    const idx = lower.indexOf(pt.phrase.toLowerCase());
    if (idx < 0) return even;
    let spoken: number | undefined;
    if (clip?.sentences?.length) {
      let from = 0;
      for (const sen of clip.sentences) {
        const o = lower.indexOf(sen.text.toLowerCase(), from);
        if (o < 0) continue;
        from = o + sen.text.length;
        if (idx >= o && idx < o + sen.text.length) {
          spoken = sen.start + (sen.end - sen.start) * ((idx - o) / Math.max(1, sen.text.length));
          break;
        }
      }
    }
    if (spoken === undefined) spoken = narr * (idx / Math.max(1, text.length));
    return lead + Math.max(0.15, spoken - 0.2);
  });
  return out.map((t) => Math.min(t, limit));
}

function setMove(step: TimelineStep, from: Pt, to: Pt, pressAtSec: number, glideSec: number, touch: boolean, press: boolean) {
  const moveEnd = S(pressAtSec) - S(0.12);
  const moveStart = Math.max(S(0.1), moveEnd - S(glideSec));
  step.cursor = {
    from: touch ? to : from,
    to,
    moveStart,
    moveEnd,
    pressAt: press ? S(pressAtSec) : undefined,
    visible: true,
  };
}

/** WebVTT from the step timings (written text, sentence by sentence; long sentences split at commas). */
export function buildVtt(props: TimelineProps, narration: Narration): string {
  const cues: { start: number; end: number; text: string }[] = [];
  const add = (offsetSec: number, sentences: { text: string; start: number; end: number }[]) => {
    for (const s of sentences) {
      for (const piece of splitLong(s)) cues.push({ start: offsetSec + piece.start, end: offsetSec + piece.end, text: piece.text });
    }
  };
  for (const step of props.steps) {
    const clip = narration.steps.find((c) => c.index === step.index);
    if (clip && step.audio) add((step.from + step.audio.at) / FPS, clip.sentences);
  }
  if (narration.tip && props.outro.audio) add((props.outro.from + props.outro.audio.at) / FPS, narration.tip.sentences);
  // keep cues from overlapping and give each one a moment on screen
  for (let i = 0; i < cues.length; i++) {
    const nextStart = cues[i + 1]?.start ?? Infinity;
    cues[i].end = Math.min(Math.max(cues[i].end + 0.25, cues[i].start + 1.0), nextStart - 0.01);
  }
  const ts = (sec: number) => {
    const ms = Math.max(0, Math.round(sec * 1000));
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    const r = ms % 1000;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(r).padStart(3, '0')}`;
  };
  return (
    'WEBVTT\n\n' +
    cues.map((c, i) => `${i + 1}\n${ts(c.start)} --> ${ts(c.end)}\n${wrap(c.text)}\n`).join('\n')
  );
}

function splitLong(s: { text: string; start: number; end: number }) {
  if (s.text.length <= 84) return [s];
  const parts: string[] = [];
  let cur = '';
  for (const clause of s.text.split(/(?<=[,;:])\s+/)) {
    if (cur && (cur + ' ' + clause).length > 70) {
      parts.push(cur);
      cur = clause;
    } else cur = cur ? `${cur} ${clause}` : clause;
  }
  if (cur) parts.push(cur);
  const total = parts.reduce((n, p) => n + p.length, 0);
  let t = s.start;
  return parts.map((text) => {
    const len = ((s.end - s.start) * text.length) / total;
    const piece = { text, start: t, end: t + len };
    t += len;
    return piece;
  });
}

/** At most two lines of ~42 characters. */
function wrap(text: string) {
  if (text.length <= 42) return text;
  const words = text.split(' ');
  let best = text;
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' ');
    const b = words.slice(i).join(' ');
    const diff = Math.abs(a.length - b.length);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = `${a}\n${b}`;
    }
  }
  return best;
}
