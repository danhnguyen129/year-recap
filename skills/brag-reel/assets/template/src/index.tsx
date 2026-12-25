import type React from 'react';
import {AbsoluteFill, Composition, registerRoot, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {video} from './video';
import {FPS, OVERLAP, SIZE, frames, total} from './timing';
import {SCENES} from './scenes';
import {SceneIndex, T} from './theme';
import {Backdrop, Cut} from './ui';

const Video: React.FC = () => (
  <AbsoluteFill>
    <Backdrop />
    <Audio src={staticFile('soundtrack.wav')} />
    <TransitionSeries>
      {video.scenes.flatMap((s, i) => {
        const Scene = SCENES[s.type], last = i === video.scenes.length - 1;
        return [
          <TransitionSeries.Sequence key={i} name={`${i + 1} ${s.type}`} durationInFrames={frames(s) + (last ? 0 : OVERLAP)}><SceneIndex.Provider value={i}><Scene s={s} /></SceneIndex.Provider></TransitionSeries.Sequence>,
          ...(last ? [] : [<TransitionSeries.Transition key={`t${i}`} presentation={{component: Cut, props: {i}}} timing={linearTiming({durationInFrames: OVERLAP})} />]),
        ];
      })}
    </TransitionSeries>
    {video.sample ? <div style={{position: 'absolute', right: 40, top: 30, fontFamily: T.sans, fontSize: 26, color: '#FFFFFF', backgroundColor: 'rgba(20,20,30,0.55)', borderRadius: 8, padding: '4px 14px'}}>Sample data</div> : null}
  </AbsoluteFill>
);
const [width, height] = SIZE[video.format];
const Root: React.FC = () => <Composition id="Video" component={Video} durationInFrames={total(video.scenes)} fps={FPS} width={width} height={height} />;
registerRoot(Root);
