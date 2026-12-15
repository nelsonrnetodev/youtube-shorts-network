import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Theme} from '../types';

/** Original one-point-perspective motel corridor, drawn in a few lines; slow push-in and a failing ceiling light. */
export const Corridor: React.FC<{theme: Theme; variant: number}> = ({theme, variant}) => {
  const frame = useCurrentFrame();
  const c = theme.colors;
  const zoom = interpolate(frame, [0, 300], [1, 1.12]);
  const vx = 540 + ((variant % 3) - 1) * 60;
  const vy = 640;
  const light = frame % 53 < 3 || frame % 97 < 2 ? 0.35 : 1;
  const doors = [0.18, 0.34, 0.5, 0.64];
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const L = (t: number) => ({x: lerp(0, vx - 90, t), yTop: lerp(0, vy - 120, t), yBot: lerp(1900, vy + 150, t)});
  const R = (t: number) => ({x: lerp(1080, vx + 90, t), yTop: lerp(0, vy - 120, t), yBot: lerp(1900, vy + 150, t)});
  return (
    <AbsoluteFill style={{scale: `${zoom}`, transformOrigin: `${vx}px ${vy}px`, opacity: 0.9}}>
      <svg width="1080" height="1920">
        <defs>
          <radialGradient id="lamp" cx="50%" cy="0%" r="70%">
            <stop offset="0%" stopColor={c.fg} stopOpacity={0.16 * light} />
            <stop offset="100%" stopColor={c.fg} stopOpacity={0} />
          </radialGradient>
        </defs>
        <polygon points={`0,0 1080,0 ${vx + 90},${vy - 120} ${vx - 90},${vy - 120}`} fill={c.panel} opacity="0.5" />
        <polygon points={`0,1900 1080,1900 ${vx + 90},${vy + 150} ${vx - 90},${vy + 150}`} fill={c.panel} opacity="0.8" />
        <rect x={vx - 90} y={vy - 120} width="180" height="270" fill={c.bg} stroke={c.muted} strokeWidth="2" />
        <text x={vx} y={vy - 30} textAnchor="middle" fill={c.muted} fontFamily={theme.mono} fontSize="40" opacity="0.7">6</text>
        {[0, 1].map((side) =>
          doors.map((t, i) => {
            const a = side ? R(t) : L(t);
            const b = side ? R(t + 0.08) : L(t + 0.08);
            const h0 = (a.yBot - a.yTop) * 0.62;
            const h1 = (b.yBot - b.yTop) * 0.62;
            return (
              <polygon key={`${side}-${i}`} fill="none" stroke={c.muted} strokeWidth="2" opacity={0.55 - t * 0.4}
                points={`${a.x},${a.yBot} ${a.x},${a.yBot - h0} ${b.x},${b.yBot - h1} ${b.x},${b.yBot}`} />
            );
          }),
        )}
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={i % 2 ? 1080 : 0} y1={i < 2 ? 0 : 1900} x2={i % 2 ? vx + 90 : vx - 90} y2={i < 2 ? vy - 120 : vy + 150}
            stroke={c.muted} strokeWidth="2" opacity="0.6" />
        ))}
        <rect x="0" y="0" width="1080" height="1000" fill="url(#lamp)" />
        <rect x={vx - 40} y={vy - 190} width="80" height="8" fill={c.fg} opacity={0.5 * light} />
      </svg>
    </AbsoluteFill>
  );
};
