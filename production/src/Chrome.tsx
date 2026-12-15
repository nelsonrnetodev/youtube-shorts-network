import {AbsoluteFill} from 'remotion';
import {ShortProps} from './types';

/** Fixed overlays: series badge and the PREVIEW stamp (silent previews can never pass as finished). */
export const Chrome: React.FC<ShortProps> = ({series, preview, theme}) => {
  const c = theme.colors;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {series ? (
        <div style={{position: 'absolute', top: 150, left: 80, right: 80, textAlign: 'center', fontFamily: theme.mono,
          fontSize: theme.template === 'horror' ? 40 : 30, letterSpacing: theme.template === 'horror' ? 4 : 2,
          color: theme.template === 'horror' ? c.accent : c.muted ?? c.fg, textTransform: 'uppercase'}}>
          {series.name} · Ep. {series.episode}{series.of ? ` / ${series.of}` : ''}
        </div>
      ) : null}
      {preview ? (
        <div style={{position: 'absolute', top: 70, left: 80, fontFamily: 'monospace', fontSize: 24, letterSpacing: 2,
          padding: '6px 12px', border: `2px solid ${c.accent}`, color: c.accent, background: 'rgba(0,0,0,0.04)'}}>
          PREVIEW · SILENT · NOT FOR UPLOAD
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
