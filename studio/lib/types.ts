// Shared shapes for capture.json, narration.json and the Remotion props. Pure types: safe to import from
// both the Node scripts and the Remotion bundle.

export type Device = 'desktop' | 'phone' | 'tablet' | 'tablet-landscape';

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ScrollInfo {
  region: Box;
  band: { top: number; bottom: number };
  segments: number[];
}

export type StepKind = 'say' | 'click' | 'tap' | 'hover' | 'type' | 'scroll' | 'act';

export interface CaptureStep {
  index: number;
  kind: StepKind;
  /** Narration as written (captions use this; TTS gets it through the pronunciation map). */
  text: string;
  /** Screenshot file names in out/<id>/shots/. say: [shot]; actions: [before, ...frames, after]. */
  shots: string[];
  /** Where the cursor goes (CSS px, viewport coordinates, measured on the before shot). */
  target?: Box;
  /** Yellow outline. `on: 'before'` draws it on the first shot, `'after'` on the last one. */
  highlight?: Box & { on: 'before' | 'after' };
  /** Box to zoom towards (≈1.5×). */
  zoom?: Box;
  /** Things the narration talks about: the cursor glides to each (with a yellow ring) as its phrase is spoken.
   * Measured on the first shot. */
  points?: { box: Box; phrase?: string }[];
  /** Scroll steps: the region that scrolled (viewport or a panel), the fixed bars at its top and bottom that
   * did not move, and the distance of each segment (one shot per segment), in CSS px. */
  scroll?: ScrollInfo;
  /** Click moment as a fraction of the narration (default 0.75). */
  at?: number;
  /** Extra seconds to hold the step after the narration. */
  hold?: number;
  /** Draw a click ripple at the target (click, tap, type, act with target). */
  press?: boolean;
  url?: string;
}

export interface Capture {
  id: string;
  slug: string;
  module: number | string;
  title: string;
  device: Device;
  viewport: { width: number; height: number };
  deviceScaleFactor: number;
  tip?: string;
  recordedAt: string;
  steps: CaptureStep[];
  error?: { step: number; kind: string; text: string; message: string };
}

export interface Sentence {
  text: string;
  start: number;
  end: number;
}

export interface NarrationClip {
  /** Step index, or -1 for the tip in the outro. */
  index: number;
  text: string;
  spoken: string;
  file: string;
  duration: number;
  sentences: Sentence[];
}

export interface Narration {
  id: string;
  voice: string;
  rate: string;
  steps: NarrationClip[];
  tip?: NarrationClip;
}

// ---- Remotion props (all times in frames) ----

export interface Pt {
  x: number;
  y: number;
}

export interface TimelineStep {
  index: number;
  kind: StepKind;
  text: string;
  from: number;
  duration: number;
  /** Frames this step overlaps the next one (crossfade). */
  overlap: number;
  /** Static paths (relative to the public dir) of the shots in play order. */
  shots: string[];
  /** Frame (relative to step start) each shot becomes visible; same length as shots. */
  shotAt: number[];
  /** Crossfade length into each shot (frames), same length as shots. */
  shotFade: number[];
  target?: Box;
  highlight?: Box & { on: 'before' | 'after' };
  highlightAt?: number;
  zoom?: { box: Box; inAt: number; outAt: number };
  scroll?: ScrollInfo & { startAt: number; length: number };
  cursor: {
    from: Pt;
    to: Pt;
    moveStart: number;
    moveEnd: number;
    pressAt?: number;
    visible: boolean;
    appear?: boolean;
    /** Frame the cursor fades in (default moveStart). */
    appearAt?: number;
    /** Glides before the main move, in order (pointing at what the narration names). */
    legs?: { to: Pt; start: number; end: number }[];
  };
  /** Yellow rings on the things pointed at, each from its arrival until the cursor moves on. */
  marks?: { box: Box; from: number; to: number }[];
  audio?: { src: string; at: number; duration: number };
}

export interface TimelineProps {
  fps: number;
  width: number;
  height: number;
  totalFrames: number;
  video: {
    id: string;
    title: string;
    moduleNumber: string;
    moduleName: string;
    device: Device;
    viewport: { width: number; height: number };
  };
  intro: { from: number; duration: number };
  steps: TimelineStep[];
  outro: {
    from: number;
    duration: number;
    tip?: string;
    next?: { id: string; title: string };
    audio?: { src: string; at: number; duration: number };
  };
}
