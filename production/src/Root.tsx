import {CalculateMetadataFunction, Composition} from 'remotion';
import {Short} from './Short';
import {ShortProps} from './types';
import sample from './sample.json';

const calculateMetadata: CalculateMetadataFunction<ShortProps> = ({props}) => ({
  durationInFrames: Math.max(30, props.durationInFrames),
  fps: props.fps,
});

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Short"
      component={Short}
      durationInFrames={300}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={sample as ShortProps}
      calculateMetadata={calculateMetadata}
    />
  );
};
