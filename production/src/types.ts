export type FontSpec = {family: string; file: string; weight: string; style: string};

export type Theme = {
  template: 'words' | 'maps' | 'business' | 'history' | 'horror';
  colors: Record<string, string>;
  display: string;
  text: string;
  mono: string;
  fonts: FontSpec[];
};

export type Scene = {
  type: 'title' | 'word' | 'route' | 'number' | 'date' | 'card' | 'tape' | 'map';
  args: string[];
  kv: Record<string, string>;
  text: string;
  start: number;
  end: number;
  firstWord: number;
  lastWord: number;
};

export type Word = {text: string; start: number; end: number; scene: number};

export type ShortProps = {
  channel: string;
  title: string;
  fps: number;
  durationInFrames: number;
  theme: Theme;
  series: {name: string; episode: number; of?: number} | null;
  fiction: boolean;
  preview: boolean;
  audio: string | null;
  scenes: Scene[];
  words: Word[];
};
