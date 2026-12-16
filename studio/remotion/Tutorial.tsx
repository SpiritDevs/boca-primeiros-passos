import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import type { Box, TimelineProps, TimelineStep } from '../lib/types';
import { C, FONT, loadFont } from './brand';

loadFont();

const ease = Easing.bezier(0.33, 0, 0.2, 1);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const INTRO_FADE = 12;

// ------------------------------------------------------------------ layout

interface Layout {
  split: boolean;
  /** Screen rectangle in video px. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** CSS px → video px. */
  s: number;
  radius: number;
  bezel: number;
}

function layoutFor(p: TimelineProps): Layout {
  const { width: vw, height: vh } = p.video.viewport;
  const d = p.video.device;
  if (d === 'phone' || d === 'tablet') {
    const h = d === 'phone' ? 900 : 940;
    const s = h / vh;
    const w = vw * s;
    return { split: true, x: 500 - w / 2, y: (1080 - h) / 2, w, h, s, radius: d === 'phone' ? 46 : 24, bezel: d === 'phone' ? 16 : 18 };
  }
  const s = Math.min(1920 / vw, 1080 / vh);
  const w = vw * s;
  const h = vh * s;
  return { split: false, x: (1920 - w) / 2, y: (1080 - h) / 2, w, h, s, radius: 0, bezel: 0 };
}

// ------------------------------------------------------------------ root

export const Tutorial: React.FC<TimelineProps> = (props) => {
  const L = layoutFor(props);
  return (
    <AbsoluteFill style={{ background: C.band, fontFamily: FONT }}>
      <Sequence from={props.intro.from} durationInFrames={props.intro.duration + INTRO_FADE} name="Intro">
        <Intro {...props} />
      </Sequence>
      {props.steps.map((step, i) => (
        <Sequence
          key={step.index}
          from={step.from}
          durationInFrames={step.duration + step.overlap}
          premountFor={20}
          name={`${step.index + 1} ${step.kind}: ${step.text.slice(0, 40)}`}
        >
          <StepView step={step} L={L} props={props} fadeIn={i === 0 ? INTRO_FADE : 8} />
          {step.audio ? (
            <Sequence from={step.audio.at} durationInFrames={step.audio.duration + 2} name="voz">
              <Audio src={staticFile(step.audio.src)} />
            </Sequence>
          ) : null}
        </Sequence>
      ))}
      <Sequence from={props.outro.from} durationInFrames={props.outro.duration} name="Outro">
        <Outro {...props} />
        {props.outro.audio ? (
          <Sequence from={props.outro.audio.at} durationInFrames={props.outro.audio.duration + 2} name="dica">
            <Audio src={staticFile(props.outro.audio.src)} />
          </Sequence>
        ) : null}
      </Sequence>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ intro / outro

const Eyebrow: React.FC<{ children: React.ReactNode; color?: string; line?: string; size?: number }> = ({
  children,
  color = C.yellow,
  line = C.yellow,
  size = 26,
}) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 18, color, fontSize: size, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
    <span style={{ width: 44, height: 4, background: line, borderRadius: 2 }} />
    {children}
  </div>
);

const Brand: React.FC<{ dark?: boolean }> = ({ dark = true }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
    <Img src={staticFile('_shared/logo.webp')} style={{ height: 76, width: 'auto' }} />
    <div style={{ color: dark ? C.white : C.ink, fontSize: 32, fontWeight: 780, lineHeight: 1, letterSpacing: '-0.01em' }}>
      Boca dos
      <br />
      Parafusos
    </div>
  </div>
);

const Intro: React.FC<TimelineProps> = (p) => {
  const f = useCurrentFrame();
  const rise = (delay: number) => ({
    opacity: interpolate(f, [delay, delay + 14], [0, 1], clamp),
    transform: `translateY(${interpolate(f, [delay, delay + 18], [28, 0], { ...clamp, easing: ease })}px)`,
  });
  const panelX = interpolate(f, [0, 22], [420, 0], { ...clamp, easing: ease });
  const titleSize = p.video.title.length > 46 ? 88 : p.video.title.length > 30 ? 100 : 116;
  return (
    <AbsoluteFill style={{ background: C.band, overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          right: -120,
          top: 150,
          width: 640,
          height: 780,
          borderRadius: 40,
          background: C.yellow,
          transform: `translateX(${panelX}px)`,
          display: 'flex',
          alignItems: 'flex-end',
          padding: '0 0 70px 70px',
        }}
      >
        <div style={{ color: C.ink, fontSize: p.video.id.length <= 4 ? 230 : 120, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 0.9 }}>
          {p.video.id}
        </div>
      </div>
      <div style={{ position: 'absolute', left: 130, top: 96, ...rise(0) }}>
        <Brand />
      </div>
      <div style={{ position: 'absolute', left: 130, top: 360, width: 1080 }}>
        <div style={rise(6)}>
          <Eyebrow>
            Módulo {p.video.moduleNumber} · {p.video.moduleName}
          </Eyebrow>
        </div>
        <div
          style={{
            ...rise(10),
            marginTop: 34,
            color: C.white,
            fontSize: titleSize,
            fontWeight: 780,
            lineHeight: 1.02,
            letterSpacing: '-0.025em',
          }}
        >
          {p.video.title}
        </div>
      </div>
      <div style={{ position: 'absolute', left: 130, bottom: 96, color: C.mutedOnDark, fontSize: 30, fontWeight: 500, ...rise(16) }}>
        Primeiros passos no novo site da Boca
      </div>
    </AbsoluteFill>
  );
};

const Outro: React.FC<TimelineProps> = (p) => {
  const f = useCurrentFrame();
  const o = p.outro;
  const fade = interpolate(f, [0, 12], [0, 1], clamp);
  const rise = (delay: number) => ({
    opacity: interpolate(f, [delay, delay + 14], [0, 1], clamp),
    transform: `translateY(${interpolate(f, [delay, delay + 18], [24, 0], { ...clamp, easing: ease })}px)`,
  });
  const tipSize = (o.tip?.length ?? 0) > 150 ? 46 : (o.tip?.length ?? 0) > 90 ? 54 : 62;
  return (
    <AbsoluteFill style={{ background: C.band, opacity: fade }}>
      <div style={{ position: 'absolute', left: 130, top: 96, ...rise(4) }}>
        <Brand />
      </div>
      <div style={{ position: 'absolute', left: 130, right: 130, top: 200, bottom: 80, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        {o.tip ? (
          <div style={{ ...rise(8), background: C.yellow, borderRadius: 16, padding: '54px 64px 60px', color: C.ink }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 28, fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
              <Bulb />
              Dica
            </div>
            <div style={{ marginTop: 22, fontSize: tipSize, fontWeight: 720, lineHeight: 1.16, letterSpacing: '-0.015em' }}>{o.tip}</div>
          </div>
        ) : (
          <div style={{ ...rise(8), color: C.white, fontSize: 104, fontWeight: 780, letterSpacing: '-0.025em' }}>Pronto!</div>
        )}
        {o.next ? (
          <div style={{ ...rise(18), marginTop: 56, display: 'flex', alignItems: 'center', gap: 28 }}>
            <div
              style={{
                width: 76,
                height: 76,
                borderRadius: 38,
                border: `3px solid ${C.yellow}`,
                display: 'grid',
                placeItems: 'center',
                flex: 'none',
              }}
            >
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke={C.yellow} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M13 5l7 7-7 7" />
              </svg>
            </div>
            <div>
              <div style={{ color: C.mutedOnDark, fontSize: 26, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                Próximo vídeo
              </div>
              <div style={{ color: C.white, fontSize: 44, fontWeight: 740, marginTop: 6, letterSpacing: '-0.01em' }}>
                {o.next.id} · {o.next.title}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

const Bulb = () => (
  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1.1 1.3 1.1 2.2h5c0-.9.5-1.7 1.1-2.2A6 6 0 0 0 12 3z" />
  </svg>
);

// ------------------------------------------------------------------ steps

const StepView: React.FC<{ step: TimelineStep; L: Layout; props: TimelineProps; fadeIn: number }> = ({ step, L, props, fadeIn }) => {
  const f = useCurrentFrame();
  const opacity = interpolate(f, [0, fadeIn], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity, background: L.split ? C.surface : C.band }}>
      {L.split ? <SplitText step={step} props={props} L={L} /> : null}
      {L.split ? (
        <div
          style={{
            position: 'absolute',
            left: L.x - L.bezel,
            top: L.y - L.bezel,
            width: L.w + L.bezel * 2,
            height: L.h + L.bezel * 2,
            borderRadius: L.radius + L.bezel,
            background: C.ink,
            boxShadow: '0 30px 80px rgba(24,26,30,.28), 0 6px 18px rgba(24,26,30,.18)',
          }}
        />
      ) : null}
      <div
        style={{
          position: 'absolute',
          left: L.x,
          top: L.y,
          width: L.w,
          height: L.h,
          overflow: 'hidden',
          borderRadius: L.radius,
          background: C.white,
        }}
      >
        <Screen step={step} L={L} />
      </div>
    </AbsoluteFill>
  );
};

const SplitText: React.FC<{ step: TimelineStep; props: TimelineProps; L: Layout }> = ({ step, props, L }) => {
  const left = L.x + L.w + L.bezel + 110;
  const size = step.text.length > 170 ? 44 : step.text.length > 110 ? 50 : 58;
  return (
    <div style={{ position: 'absolute', left, right: 110, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <Eyebrow color={C.ink} line={C.yellow} size={22}>
        Módulo {props.video.moduleNumber} · {props.video.moduleName}
      </Eyebrow>
      <div style={{ marginTop: 14, color: C.muted, fontSize: 30, fontWeight: 600 }}>{props.video.title}</div>
      <div style={{ marginTop: 44, color: C.ink, fontSize: size, fontWeight: 720, lineHeight: 1.18, letterSpacing: '-0.015em' }}>{step.text}</div>
    </div>
  );
};

/** The screenshots with zoom, scroll, highlight and cursor, in video px inside the screen rectangle. */
const Screen: React.FC<{ step: TimelineStep; L: Layout }> = ({ step, L }) => {
  const f = useCurrentFrame();
  const { s, w: W, h: H } = L;

  // zoom
  let transform = 'none';
  if (step.zoom) {
    const z0 = step.zoom;
    const b = z0.box;
    const Z = Math.max(1, Math.min(1.5, (0.9 * W) / (b.width * s), (0.9 * H) / (b.height * s)));
    const p =
      interpolate(f, [z0.inAt, z0.inAt + 20], [0, 1], { ...clamp, easing: ease }) -
      interpolate(f, [z0.outAt, z0.outAt + 20], [0, 1], { ...clamp, easing: ease });
    const z = 1 + (Z - 1) * p;
    const cx = (b.x + b.width / 2) * s;
    const cy = (b.y + b.height / 2) * s;
    const tx = Math.min(0, Math.max(W - W * z, W / 2 - cx * z));
    const ty = Math.min(0, Math.max(H - H * z, H / 2 - cy * z));
    transform = `translate(${tx}px, ${ty}px) scale(${z})`;
  }

  const scrolling = step.scroll && f >= step.scroll.startAt && f < step.scroll.startAt + step.scroll.length;

  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transform, transformOrigin: '0 0' }}>
      {scrolling ? <ScrollView step={step} L={L} /> : <Shots step={step} W={W} H={H} />}
      <Highlight step={step} s={s} />
      <Marks step={step} s={s} />
      <Pointer step={step} s={s} touch={L.split || step.cursor.visible === false} />
    </div>
  );
};

const full = (W: number, H: number): React.CSSProperties => ({ position: 'absolute', left: 0, top: 0, width: W, height: H });

const Shots: React.FC<{ step: TimelineStep; W: number; H: number }> = ({ step, W, H }) => {
  const f = useCurrentFrame();
  // newest shot that has started, and the newest one that is fully in (everything under it can go)
  let top = 0;
  for (let k = 0; k < step.shots.length; k++) if (f >= step.shotAt[k]) top = k;
  let base = 0;
  for (let k = 0; k <= top; k++) if (f >= step.shotAt[k] + step.shotFade[k]) base = k;
  const layers = [];
  for (let k = base; k <= top; k++) {
    const o = k === base ? 1 : interpolate(f, [step.shotAt[k], step.shotAt[k] + Math.max(1, step.shotFade[k])], [0, 1], clamp);
    layers.push(<Img key={k} src={staticFile(step.shots[k])} style={{ ...full(W, H), opacity: o }} />);
  }
  return <>{layers}</>;
};

/** Scroll between consecutive shots: content inside the band slides, fixed bars crossfade. */
const ScrollView: React.FC<{ step: TimelineStep; L: Layout }> = ({ step, L }) => {
  const f = useCurrentFrame();
  const sc = step.scroll!;
  const { s, w: W, h: H } = L;
  const P = interpolate(f, [sc.startAt, sc.startAt + sc.length], [0, 1], { ...clamp, easing: Easing.bezier(0.45, 0, 0.25, 1) });
  const total = sc.segments.reduce((n, d) => n + Math.abs(d), 0) || 1;
  let D = P * total;
  let k = 0;
  while (k < sc.segments.length - 1 && D > Math.abs(sc.segments[k])) {
    D -= Math.abs(sc.segments[k]);
    k++;
  }
  const dy = sc.segments[k] ?? 0;
  const p = dy === 0 ? 1 : Math.min(1, D / Math.abs(dy));
  const A = staticFile(step.shots[k]);
  const B = staticFile(step.shots[Math.min(k + 1, step.shots.length - 1)]);
  const bx = sc.region.x * s;
  const by = (sc.region.y + sc.band.top) * s;
  const bw = sc.region.width * s;
  const bh = Math.max(0, (sc.region.height - sc.band.top - sc.band.bottom) * s);
  const img = (src: string): React.ReactNode => <Img src={src} style={{ position: 'absolute', left: -bx, top: -by, width: W, height: H }} />;
  return (
    <>
      <Img src={A} style={full(W, H)} />
      <Img src={B} style={{ ...full(W, H), opacity: p }} />
      <div style={{ position: 'absolute', left: bx, top: by, width: bw, height: bh, overflow: 'hidden', background: C.white }}>
        <div style={{ position: 'absolute', left: 0, top: -p * dy * s, width: bw, height: bh, overflow: 'hidden' }}>{img(A)}</div>
        <div style={{ position: 'absolute', left: 0, top: (1 - p) * dy * s, width: bw, height: bh, overflow: 'hidden' }}>{img(B)}</div>
      </div>
    </>
  );
};

const Highlight: React.FC<{ step: TimelineStep; s: number }> = ({ step, s }) => {
  const f = useCurrentFrame();
  const hl = step.highlight;
  if (!hl || step.highlightAt === undefined || hl.width <= 0) return null;
  let o = interpolate(f, [step.highlightAt, step.highlightAt + 8], [0, 1], clamp);
  if (hl.on === 'before' && step.shots.length > 1) {
    const gone = step.shotAt[step.shots.length - 1];
    o *= interpolate(f, [gone - 2, gone + 4], [1, 0], clamp);
  }
  if (o <= 0) return null;
  const pad = 7;
  const sc = interpolate(f, [step.highlightAt, step.highlightAt + 10], [1.06, 1], { ...clamp, easing: ease });
  const b: Box = { x: hl.x * s - pad, y: hl.y * s - pad, width: hl.width * s + pad * 2, height: hl.height * s + pad * 2 };
  return (
    <div
      style={{
        position: 'absolute',
        left: b.x,
        top: b.y,
        width: b.width,
        height: b.height,
        borderRadius: 12,
        border: `5px solid ${C.yellow}`,
        boxShadow: '0 0 0 3px rgba(24,26,30,.55), 0 10px 30px rgba(24,26,30,.25)',
        opacity: o,
        transform: `scale(${sc})`,
      }}
    />
  );
};

/** Rings on the things the narration points at, each while the cursor is on it. */
const Marks: React.FC<{ step: TimelineStep; s: number }> = ({ step, s }) => {
  const f = useCurrentFrame();
  if (!step.marks?.length) return null;
  return (
    <>
      {step.marks.map((m, i) => {
        if (m.box.width <= 0 || f < m.from || f > m.to + 8) return null;
        const o = interpolate(f, [m.from, m.from + 6, m.to, m.to + 8], [0, 1, 1, 0], clamp);
        const sc = interpolate(f, [m.from, m.from + 10], [1.08, 1], { ...clamp, easing: ease });
        const pad = 7;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: m.box.x * s - pad,
              top: m.box.y * s - pad,
              width: m.box.width * s + pad * 2,
              height: m.box.height * s + pad * 2,
              borderRadius: 12,
              border: `5px solid ${C.yellow}`,
              boxShadow: '0 0 0 3px rgba(24,26,30,.55), 0 10px 30px rgba(24,26,30,.25)',
              opacity: o,
              transform: `scale(${sc})`,
            }}
          />
        );
      })}
    </>
  );
};

const Pointer: React.FC<{ step: TimelineStep; s: number; touch: boolean }> = ({ step, s, touch }) => {
  const f = useCurrentFrame();
  const c = step.cursor;
  // glide through the pointing legs first, then the main move to the click target
  let p = c.from;
  const legs = c.legs ?? [];
  for (const leg of legs) {
    if (f <= leg.start) break;
    const k = interpolate(f, [leg.start, leg.end], [0, 1], { ...clamp, easing: ease });
    p = { x: p.x + (leg.to.x - p.x) * k, y: p.y + (leg.to.y - p.y) * k };
    if (k < 1) break;
  }
  if (c.moveEnd > c.moveStart) {
    const k = interpolate(f, [c.moveStart, c.moveEnd], [0, 1], { ...clamp, easing: ease });
    p = { x: p.x + (c.to.x - p.x) * k, y: p.y + (c.to.y - p.y) * k };
  } else if (!legs.length) p = c.to;
  const x = p.x * s;
  const y = p.y * s;
  const press = c.pressAt;
  const ripple =
    press !== undefined && f >= press && f < press + 18 ? (
      <div
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width: 0,
          height: 0,
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: -interpolate(f, [press, press + 16], [10, 50], clamp),
            top: -interpolate(f, [press, press + 16], [10, 50], clamp),
            width: interpolate(f, [press, press + 16], [20, 100], clamp),
            height: interpolate(f, [press, press + 16], [20, 100], clamp),
            borderRadius: '50%',
            border: `5px solid ${C.yellow}`,
            boxShadow: '0 0 0 2px rgba(24,26,30,.35)',
            background: 'rgba(255,191,9,.18)',
            opacity: interpolate(f, [press, press + 16], [1, 0], clamp),
          }}
        />
      </div>
    ) : null;
  const pressScale =
    press !== undefined ? interpolate(f, [press - 3, press, press + 5], [1, 0.82, 1], clamp) : 1;

  if (touch) {
    if (press === undefined && c.moveEnd === 0 && !legs.length) return null;
    const start = legs.length ? legs[0].start : c.moveStart;
    const lastLeg = legs.length ? legs[legs.length - 1].end : 0;
    const end = (press ?? (c.moveEnd > c.moveStart ? c.moveEnd : lastLeg + 36)) + 16;
    const o = interpolate(f, [start, start + 6, end - 6, end], [0, 1, 1, 0], clamp);
    if (o <= 0 && !ripple) return null;
    const land = interpolate(f, [start, start + 8], [1.25, 1], { ...clamp, easing: ease });
    return (
      <>
        {ripple}
        <div
          style={{
            position: 'absolute',
            left: x - 30,
            top: y - 30,
            width: 60,
            height: 60,
            borderRadius: '50%',
            background: 'rgba(24,26,30,.30)',
            border: '4px solid rgba(255,255,255,.95)',
            boxShadow: '0 6px 18px rgba(24,26,30,.35)',
            opacity: o,
            transform: `scale(${land * pressScale})`,
          }}
        />
      </>
    );
  }
  if (!c.visible) return null;
  const appearFrom = c.appearAt ?? c.moveStart;
  const appear = c.appear ? interpolate(f, [appearFrom, appearFrom + 8], [0, 1], clamp) : 1;
  return (
    <>
      {ripple}
      <svg
        width={30}
        height={42}
        viewBox="0 0 20 28"
        style={{
          position: 'absolute',
          left: x - 2.2,
          top: y - 2.2,
          transform: `scale(${pressScale})`,
          transformOrigin: '2px 2px',
          filter: 'drop-shadow(0 3px 4px rgba(0,0,0,.35))',
          overflow: 'visible',
          opacity: appear,
        }}
      >
        <path d="M1.5 1.5 L1.5 21.8 L6.4 17.1 L9.7 25 L13.2 23.5 L9.9 15.8 L16.6 15.8 Z" fill="#111" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    </>
  );
};
