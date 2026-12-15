import {Easing, interpolate} from 'remotion';

export const ease = Easing.bezier(0.16, 1, 0.3, 1);
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** 0 -> 1 over `dur` frames starting at `from`. */
export const progress = (frame: number, from: number, dur: number, easing = ease) =>
  interpolate(frame, [from, from + dur], [0, 1], {...clamp, easing});

/** Fit a single line of text to a width: rough average glyph width per font size. */
export const fitSize = (text: string, maxWidth: number, max: number, glyph = 0.56) =>
  Math.min(max, Math.floor(maxWidth / Math.max(1, text.length * glyph)));

/** Split "2.17M km²" into prefix, number, suffix so the number can count up. */
export const splitNumber = (s: string) => {
  const m = s.match(/^(.*?)(\d[\d,]*(?:\.\d+)?)(.*)$/);
  if (!m) return null;
  const raw = m[2].replace(/,/g, '');
  return {prefix: m[1], value: parseFloat(raw), decimals: (raw.split('.')[1] ?? '').length, suffix: m[3], comma: m[2].includes(',')};
};

export const formatNumber = (v: number, decimals: number, comma: boolean) => {
  const s = v.toFixed(decimals);
  if (!comma) return s;
  const [i, d] = s.split('.');
  return i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (d ? '.' + d : '');
};
