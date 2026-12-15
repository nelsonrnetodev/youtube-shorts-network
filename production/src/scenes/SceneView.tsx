import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Scene, Theme} from '../types';
import {clamp, ease, fitSize, formatNumber, progress, splitNumber} from '../util';
import {MapScene} from './MapScene';
import {Corridor} from './Corridor';

export type SceneProps = {scene: Scene; prev: Scene | null; index: number; theme: Theme};

/** The stage: the part of the frame above the captions (Shorts UI covers the bottom). */
const Stage: React.FC<{children: React.ReactNode; top?: number; height?: number}> = ({children, top = 260, height = 860}) => (
  <div style={{position: 'absolute', left: 80, right: 80, top, height, display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center', textAlign: 'center'}}>
    {children}
  </div>
);

/** Fade the whole scene out over its last frames (cuts stay crisp on fast templates). */
const useExit = (scene: Scene, frames: number) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const dur = Math.round((scene.end - scene.start) * fps);
  return interpolate(frame, [dur - frames, dur], [1, 0], clamp);
};

// ---------------------------------------------------------------- title
const Title: React.FC<SceneProps> = ({scene, theme}) => {
  const frame = useCurrentFrame();
  const c = theme.colors;
  const [main, sub] = scene.args;
  const p = progress(frame, 0, 14);
  const size = fitSize(main ?? '', 920 * 2, theme.template === 'maps' ? 112 : 104, 0.52);
  const horror = theme.template === 'horror';
  return (
    <Stage>
      <div style={{fontFamily: theme.display, fontWeight: horror ? 500 : theme.template === 'maps' ? 900 : 700,
        fontStyle: horror ? 'italic' : 'normal', fontSize: size, lineHeight: 1.05, color: c.fg,
        opacity: horror ? interpolate(frame, [0, 30], [0, 1], clamp) : p, translate: `0px ${(1 - p) * 40}px`,
        textTransform: theme.template === 'maps' ? 'uppercase' : 'none', letterSpacing: horror ? 2 : 0}}>
        {main}
      </div>
      {sub ? (
        <div style={{marginTop: 36, fontFamily: theme.mono, fontSize: 44, letterSpacing: 3, color: c.accent,
          opacity: progress(frame, 10, 14), textTransform: 'uppercase'}}>{sub}</div>
      ) : null}
    </Stage>
  );
};

// ---------------------------------------------------------------- word (Words channel: letters morph)
const WordScene: React.FC<SceneProps> = ({scene, prev, theme}) => {
  const frame = useCurrentFrame();
  const c = theme.colors;
  const [word = '', gloss] = scene.args;
  const before = prev?.type === 'word' ? prev.args[0] ?? '' : '';
  let common = 0;
  while (common < Math.min(word.length, before.length) && word[common].toLowerCase() === before[common].toLowerCase()) common++;
  const size = fitSize(word, 900, 250, 0.72);
  return (
    <Stage>
      <div style={{fontFamily: theme.display, fontWeight: 900, fontSize: size, lineHeight: 1, letterSpacing: -2, display: 'flex'}}>
        {word.split('').map((ch, i) => {
          const fresh = i >= common;
          const d = fresh ? (i - common) * 3 : 0;
          const p = fresh ? progress(frame, d, 12) : 1;
          return (
            <span key={i} style={{display: 'inline-block', color: fresh && common > 0 ? c.accent : c.fg, opacity: p,
              translate: `0px ${(1 - p) * 60}px`}}>{ch}</span>
          );
        })}
      </div>
      {gloss ? (
        <div style={{marginTop: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: progress(frame, 12, 12)}}>
          <div style={{fontFamily: theme.mono, fontSize: 46, color: c.muted, letterSpacing: 1}}>{gloss}</div>
          <div style={{height: 5, marginTop: 14, background: c.accent, width: `${progress(frame, 16, 18) * 260}px`}} />
        </div>
      ) : null}
    </Stage>
  );
};

// ---------------------------------------------------------------- route (stops joined by a drawn line)
const Route: React.FC<SceneProps> = ({scene, theme}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const c = theme.colors;
  const stops = (scene.args[0] ?? '').split('>').map((s) => s.trim()).filter(Boolean);
  const dur = (scene.end - scene.start) * fps;
  const per = Math.max(8, (dur * 0.7) / stops.length);
  const gap = 190;
  const top0 = 430 - ((stops.length - 1) * gap) / 2 + 220;
  return (
    <AbsoluteFill>
      <svg width="1080" height="1920" style={{position: 'absolute'}}>
        {stops.slice(1).map((_, i) => {
          const y1 = top0 + i * gap + 34;
          const y2 = top0 + (i + 1) * gap - 34;
          const p = progress(frame, i * per + per * 0.4, per * 0.6);
          return <line key={i} x1="540" x2="540" y1={y1} y2={y1 + (y2 - y1) * p} stroke={c.accent} strokeWidth="5" strokeDasharray="2 14" strokeLinecap="round" />;
        })}
      </svg>
      {stops.map((s, i) => {
        const p = progress(frame, i * per, 12);
        const last = i === stops.length - 1;
        return (
          <div key={i} style={{position: 'absolute', left: 80, right: 80, top: top0 + i * gap - 50, textAlign: 'center',
            fontFamily: theme.display, fontWeight: last ? 900 : 600, fontStyle: last ? 'normal' : 'italic', fontSize: last ? 96 : 76,
            color: last ? c.accent : c.fg, opacity: p, translate: `0px ${(1 - p) * 24}px`}}>{s}</div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- number (counts up)
const NumberScene: React.FC<SceneProps> = ({scene, theme}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const c = theme.colors;
  const [raw = '', label] = scene.args;
  const n = splitNumber(raw);
  const p = progress(frame, 0, Math.round(0.9 * fps));
  const shown = n ? `${n.prefix}${formatNumber(n.value * p, n.decimals, n.comma)}${n.suffix}` : raw;
  const size = fitSize(raw, 920, 230, 0.58);
  const color = theme.template === 'business' || theme.template === 'history' ? c.accent : theme.template === 'maps' ? c.accent : c.fg;
  return (
    <Stage>
      <div style={{fontFamily: theme.display, fontWeight: 900, fontSize: size, lineHeight: 1, color, fontVariantNumeric: 'tabular-nums',
        opacity: progress(frame, 0, 6)}}>{shown}</div>
      {label ? (
        <div style={{marginTop: 34, fontFamily: theme.template === 'history' ? theme.mono : theme.text, fontWeight: 600, fontSize: 52,
          color: c.fg, opacity: progress(frame, 8, 12), textTransform: theme.template === 'maps' ? 'uppercase' : 'none',
          letterSpacing: theme.template === 'maps' ? 3 : 0}}>{label}</div>
      ) : null}
    </Stage>
  );
};

// ---------------------------------------------------------------- date (stamp)
const DateScene: React.FC<SceneProps> = ({scene, theme}) => {
  const frame = useCurrentFrame();
  const c = theme.colors;
  const [date = '', place] = scene.args;
  const p = progress(frame, 0, 10);
  if (theme.template === 'history') {
    const stamp = interpolate(frame, [0, 7], [1.6, 1], {...clamp, easing: ease});
    return (
      <Stage>
        <div style={{border: `6px solid ${c.accent}`, padding: '28px 40px', rotate: '-4deg', scale: `${stamp}`, opacity: p,
          color: c.accent, fontFamily: theme.mono, fontSize: fitSize(date, 820, 92, 0.6), letterSpacing: 2, textTransform: 'uppercase',
          boxShadow: `inset 0 0 0 3px ${c.bg}, inset 0 0 0 6px ${c.accent}`}}>{date}</div>
        {place ? <div style={{marginTop: 46, fontFamily: theme.display, fontStyle: 'italic', fontSize: 58, color: c.fg, opacity: progress(frame, 8, 12)}}>{place}</div> : null}
      </Stage>
    );
  }
  return (
    <Stage>
      <div style={{fontFamily: theme.mono, fontSize: 40, letterSpacing: 6, color: c.accent, opacity: p, textTransform: 'uppercase'}}>{place}</div>
      <div style={{marginTop: 22, fontFamily: theme.display, fontWeight: 700, fontSize: fitSize(date, 920, 150, 0.55), lineHeight: 1.02,
        color: c.fg, opacity: p, translate: `0px ${(1 - p) * 30}px`}}>{date}</div>
      <div style={{marginTop: 30, height: 3, background: c.accent, width: `${progress(frame, 6, 16) * 520}px`}} />
    </Stage>
  );
};

// ---------------------------------------------------------------- card (text card)
const Card: React.FC<SceneProps> = ({scene, theme}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const c = theme.colors;
  const [head = '', sub] = scene.args;
  if (theme.template === 'horror') {
    // typed in, letter by letter, with a flicker on arrival
    const chars = Math.floor(interpolate(frame, [4, 4 + head.length * 1.6], [0, head.length], clamp));
    const flick = frame % 23 === 0 || frame % 37 === 0 ? 0.55 : 1;
    const isRule = /^RULE\b/.test(head);
    return (
      <Stage>
        {sub ? <div style={{fontFamily: theme.mono, fontSize: 56, letterSpacing: 6, color: c.accent, marginBottom: 30, opacity: flick}}>{head}</div> : null}
        <div style={{fontFamily: theme.display, fontStyle: isRule ? 'normal' : 'italic', fontWeight: 500, fontSize: sub ? 78 : 92,
          lineHeight: 1.12, color: c.fg, opacity: flick, maxWidth: 900}}>
          {sub ? sub.slice(0, Math.floor(interpolate(frame, [10, 10 + sub.length * 1.2], [0, sub.length], clamp))) : head.slice(0, chars)}
        </div>
      </Stage>
    );
  }
  if (theme.template === 'business') {
    const p = progress(frame, 0, 12);
    return (
      <Stage>
        <div style={{background: c.fg, color: c.bg, padding: '56px 56px 60px', width: 860, opacity: p, translate: `0px ${(1 - p) * 50}px`,
          boxShadow: '0 30px 60px rgba(0,0,0,0.5)'}}>
          <div style={{fontFamily: theme.display, fontWeight: 900, fontSize: fitSize(head, 1500, 96, 0.5), lineHeight: 1.05}}>{head}</div>
          <div style={{height: 3, background: c.accent, margin: '30px auto', width: `${progress(frame, 8, 14) * 300}px`}} />
          {sub ? <div style={{fontFamily: theme.display, fontStyle: 'italic', fontSize: 50, lineHeight: 1.2}}>{sub}</div> : null}
        </div>
      </Stage>
    );
  }
  if (theme.template === 'history') {
    const chars = Math.floor(interpolate(frame, [0, Math.max(1, sub ? 0.5 * fps : head.length * 1.2)], [0, head.length], clamp));
    return (
      <Stage>
        <div style={{border: `2px solid ${c.fg}`, outline: `1px solid ${c.fg}`, outlineOffset: 10, padding: '50px 44px', width: 860,
          background: 'rgba(255,250,235,0.35)', opacity: progress(frame, 0, 8)}}>
          <div style={{fontFamily: sub ? theme.display : theme.mono, fontWeight: 700, fontSize: fitSize(head, 1500, sub ? 70 : 64, 0.52),
            lineHeight: 1.15, color: sub ? c.fg : c.fg}}>{sub ? head : head.slice(0, chars)}</div>
          {sub ? (
            <>
              <div style={{height: 3, background: c.accent, margin: '26px auto', width: `${progress(frame, 6, 14) * 240}px`}} />
              <div style={{fontFamily: theme.mono, fontSize: 46, lineHeight: 1.25, color: c.fg}}>
                {sub.slice(0, Math.floor(interpolate(frame, [8, 8 + sub.length * 1.1], [0, sub.length], clamp)))}
              </div>
            </>
          ) : null}
        </div>
      </Stage>
    );
  }
  const p = progress(frame, 0, 12);
  return (
    <Stage>
      <div style={{fontFamily: theme.display, fontWeight: 900, fontSize: fitSize(head, 1700, 110, 0.5), lineHeight: 1.05, color: c.fg,
        opacity: p, translate: `0px ${(1 - p) * 30}px`}}>{head}</div>
      {sub ? <div style={{marginTop: 30, fontFamily: theme.mono, fontSize: 48, color: c.accent, opacity: progress(frame, 8, 12)}}>{sub}</div> : null}
    </Stage>
  );
};

// ---------------------------------------------------------------- tape (horror: VHS overlay over an original drawing)
const Tape: React.FC<SceneProps> = ({scene, theme, index}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const c = theme.colors;
  const parts = scene.args;
  const time = parts.find((p) => /^\d{2}:\d{2}$/.test(p)) ?? '00:00';
  const labels = parts.filter((p) => p !== time);
  const [hh, mm] = time.split(':').map(Number);
  const secs = Math.floor(frame / fps);
  const tc = `${String(hh).padStart(2, '0')}:${String(mm + Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
  const blink = Math.floor(frame / 15) % 2 === 0;
  const jitter = frame % 41 < 2 ? 8 : 0;
  return (
    <AbsoluteFill>
      <Corridor theme={theme} variant={index} />
      <AbsoluteFill style={{translate: `${jitter}px 0px`}}>
        <div style={{position: 'absolute', top: 250, left: 90, fontFamily: theme.mono, fontSize: 64, color: c.fg, opacity: 0.92}}>
          {blink ? '● ' : '  '}REC
        </div>
        <div style={{position: 'absolute', top: 250, right: 90, fontFamily: theme.mono, fontSize: 64, color: c.fg, opacity: 0.92}}>{tc}</div>
        <div style={{position: 'absolute', top: 960, left: 90, right: 90, fontFamily: theme.mono, fontSize: 54, color: c.accent,
          letterSpacing: 4, lineHeight: 1.2}}>{labels.join('  ·  ')}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const SceneView: React.FC<SceneProps> = (props) => {
  const fadeFrames = props.theme.template === 'horror' ? 8 : 5;
  const exit = useExit(props.scene, fadeFrames);
  let body: React.ReactNode;
  switch (props.scene.type) {
    case 'word': body = <WordScene {...props} />; break;
    case 'route': body = <Route {...props} />; break;
    case 'number': body = <NumberScene {...props} />; break;
    case 'date': body = <DateScene {...props} />; break;
    case 'card': body = <Card {...props} />; break;
    case 'tape': body = <Tape {...props} />; break;
    case 'map': body = <MapScene {...props} />; break;
    default: body = <Title {...props} />;
  }
  return <AbsoluteFill style={{opacity: exit}}>{body}</AbsoluteFill>;
};
