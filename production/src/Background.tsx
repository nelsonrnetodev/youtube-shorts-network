import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Theme} from './types';
import {clamp} from './util';

/** Film grain: a turbulence field whose seed changes every 2 frames (deterministic). */
export const Grain: React.FC<{opacity: number; scale?: number}> = ({opacity, scale = 0.9}) => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 2) % 12;
  return (
    <AbsoluteFill style={{opacity, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
      <svg width="100%" height="100%">
        <filter id={`grain${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency={scale} numOctaves={2} seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

const Paper: React.FC<{tone: string; lines?: string}> = ({tone, lines}) => (
  <AbsoluteFill>
    <svg width="100%" height="100%">
      <filter id="paper">
        <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves={3} seed={7} />
        <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.06 0" />
      </filter>
      <rect width="100%" height="100%" fill={tone} />
      <rect width="100%" height="100%" filter="url(#paper)" />
      {lines
        ? Array.from({length: 26}, (_, i) => (
            <line key={i} x1="0" x2="1080" y1={120 + i * 72} y2={120 + i * 72} stroke={lines} strokeWidth="1.2" opacity="0.18" />
          ))
        : null}
    </svg>
  </AbsoluteFill>
);

const Vignette: React.FC<{strength: number; color?: string}> = ({strength, color = '0,0,0'}) => (
  <AbsoluteFill
    style={{background: `radial-gradient(ellipse at 50% 45%, rgba(${color},0) 45%, rgba(${color},${strength}) 100%)`}}
  />
);

const Ledger: React.FC<{color: string}> = ({color}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill>
      <svg width="100%" height="100%">
        {[1580, 1612, 1644].map((y, i) => (
          <line
            key={y}
            x1="80"
            y1={y}
            y2={y}
            x2={interpolate(frame, [i * 6, i * 6 + 1.2 * fps], [80, 1000], clamp)}
            stroke={color}
            strokeWidth={i === 0 ? 2 : 1}
            opacity={i === 0 ? 0.55 : 0.25}
          />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

const Scanlines: React.FC = () => (
  <AbsoluteFill
    style={{backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.28) 0px, rgba(0,0,0,0.28) 2px, transparent 2px, transparent 5px)'}}
  />
);

export const Background: React.FC<{theme: Theme}> = ({theme}) => {
  const c = theme.colors;
  switch (theme.template) {
    case 'words':
      return <Paper tone={c.bg} lines={c.muted} />;
    case 'maps':
      return <Paper tone={c.bg} />;
    case 'business':
      return (
        <>
          <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 30%, ${c.panel} 0%, ${c.bg} 70%)`}} />
          <Ledger color={c.accent} />
          <Grain opacity={0.08} />
        </>
      );
    case 'history':
      return (
        <>
          <Paper tone={c.bg} />
          <Vignette strength={0.38} color="46,36,24" />
          <Grain opacity={0.12} scale={0.7} />
        </>
      );
    case 'horror':
      return (
        <>
          <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, ${c.panel} 0%, ${c.bg} 75%)`}} />
          <Grain opacity={0.22} />
          <Scanlines />
          <Vignette strength={0.85} />
        </>
      );
  }
};
