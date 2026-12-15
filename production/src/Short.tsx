import {useState} from 'react';
import {AbsoluteFill, Sequence, staticFile, useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';
import {loadFont} from '@remotion/fonts';
import {ShortProps} from './types';
import {Background} from './Background';
import {Captions} from './Captions';
import {SceneView} from './scenes/SceneView';
import {Chrome} from './Chrome';

export const Short: React.FC<ShortProps> = (props) => {
  const {fps} = useVideoConfig();
  const {theme} = props;
  useState(() => {
    for (const f of theme.fonts) {
      loadFont({family: f.family, url: staticFile(`fonts/${f.file}`), weight: f.weight, style: f.style});
    }
    return true;
  });
  return (
    <AbsoluteFill style={{backgroundColor: theme.colors.bg, color: theme.colors.fg, fontFamily: theme.text}}>
      <Background theme={theme} />
      {props.scenes.map((s, i) => {
        const from = Math.round(s.start * fps);
        const to = Math.round(s.end * fps);
        return (
          <Sequence key={i} name={`${i + 1} ${s.type}: ${s.args[0] ?? ''}`} from={from} durationInFrames={Math.max(1, to - from)}>
            <SceneView scene={s} prev={props.scenes[i - 1] ?? null} index={i} theme={theme} />
          </Sequence>
        );
      })}
      <Captions words={props.words} scenes={props.scenes} theme={theme} />
      <Chrome {...props} />
      {props.audio ? <Audio src={staticFile(props.audio)} /> : null}
    </AbsoluteFill>
  );
};
