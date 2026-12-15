import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Scene, Theme, Word} from './types';
import {progress} from './util';

type Page = {words: number[]; start: number; end: number};

export const paginate = (words: Word[], maxChars = 22, maxWords = 4): Page[] => {
  const pages: Page[] = [];
  let cur: number[] = [];
  let chars = 0;
  const flush = () => {
    if (cur.length) pages.push({words: cur, start: words[cur[0]].start, end: words[cur[cur.length - 1]].end});
    cur = [];
    chars = 0;
  };
  words.forEach((w, i) => {
    const sceneChange = cur.length > 0 && words[cur[cur.length - 1]].scene !== w.scene;
    if (sceneChange || (cur.length && (chars + w.text.length + 1 > maxChars || cur.length >= maxWords))) flush();
    cur.push(i);
    chars += w.text.length + 1;
    if (/[.!?]["']?$/.test(w.text)) flush();
  });
  flush();
  return pages;
};

const STYLE: Record<Theme['template'], {size: number; weight: number; font: 'text' | 'display' | 'mono'; upper?: boolean; chip?: boolean}> = {
  words: {size: 72, weight: 600, font: 'text'},
  maps: {size: 66, weight: 600, font: 'text', chip: true},
  business: {size: 62, weight: 700, font: 'text'},
  history: {size: 66, weight: 600, font: 'text'},
  horror: {size: 74, weight: 700, font: 'text'},
};

export const Captions: React.FC<{words: Word[]; scenes: Scene[]; theme: Theme}> = ({words, scenes, theme}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const pages = paginate(words);
  const idx = pages.findIndex((p, i) => t >= p.start - 0.06 && t < (pages[i + 1]?.start ?? p.end + 0.8) - 0.06);
  if (idx < 0) return null;
  const page = pages[idx];
  // Horror cards already show the line on screen: don't print it twice.
  const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
  const scene = scenes[words[page.words[0]].scene];
  if (theme.template === 'horror' && scene?.type === 'card') {
    const onCard = norm(scene.args.join(' '));
    if (onCard.includes(norm(page.words.map((i) => words[i].text).join(' ')))) return null;
  }
  const st = STYLE[theme.template];
  const c = theme.colors;
  const font = st.font === 'display' ? theme.display : st.font === 'mono' ? theme.mono : theme.text;
  const enter = progress(frame, Math.round((page.start - 0.06) * fps), 5);
  return (
    <div
      style={{
        position: 'absolute', left: 80, right: 80, top: 1190, display: 'flex', justifyContent: 'center',
        opacity: enter, scale: `${0.94 + 0.06 * enter}`,
      }}
    >
      <div
        style={{
          fontFamily: font, fontSize: st.size, fontWeight: st.weight, lineHeight: 1.15, textAlign: 'center',
          padding: st.chip ? '14px 30px 18px' : 0, borderRadius: 18,
          background: st.chip ? 'rgba(255,255,255,0.92)' : 'transparent',
          boxShadow: st.chip ? '0 6px 24px rgba(29,53,87,0.18)' : 'none',
          textShadow: theme.template === 'horror' || theme.template === 'business' ? '0 2px 12px rgba(0,0,0,0.9)' : 'none',
        }}
      >
        {page.words.map((wi) => {
          const w = words[wi];
          const active = t >= w.start - 0.02;
          const current = active && t < w.end + 0.02;
          let color = c.fg;
          if (theme.template === 'horror' || theme.template === 'words') color = active ? c.fg : c.muted;
          else if (theme.template === 'maps') color = current ? c.accent : c.fg;
          else if (theme.template === 'history') color = current ? c.accent : c.fg;
          else color = current ? c.accent : c.fg;
          return (
            <span key={wi} style={{color, opacity: active || (theme.template !== 'horror' && theme.template !== 'words') ? 1 : 0.5}}>
              {w.text}{' '}
            </span>
          );
        })}
      </div>
    </div>
  );
};
