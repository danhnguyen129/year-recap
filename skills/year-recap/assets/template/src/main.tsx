import type React from 'react';
import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';
import {video} from './video';
import {OVERLAP, SIZE, frames, starts} from './timing';
import {SCENES} from './scenes';
import {SceneIndex, T} from './theme';
import {Backdrop, Cut} from './ui';
import {AbsoluteFill, Frame, Size} from './engine';

const [width, height] = SIZE[video.format], begin = starts(video.scenes), last = video.scenes.length - 1;
const Film: React.FC<{f: number}> = ({f}) => (
  <Size.Provider value={{width, height, fps: 60}}>
    <Frame.Provider value={f}><Backdrop /></Frame.Provider>
    {video.scenes.map((s, i) => {
      const t = f - begin[i], len = frames(s), Scene = SCENES[s.type];
      if (t < 0 || t >= len + (i < last ? OVERLAP : 0)) return null;
      const scene = <Frame.Provider value={t}><SceneIndex.Provider value={i}><Scene s={s} /></SceneIndex.Provider></Frame.Provider>;
      const leaving = t >= len, p = leaving ? (t - len) / OVERLAP : i ? Math.min(1, t / OVERLAP) : 1;
      return <AbsoluteFill key={i}><Cut presentationDirection={leaving ? 'exiting' : 'entering'} presentationProgress={p} passedProps={{i: leaving ? i : i - 1}}>{scene}</Cut></AbsoluteFill>;
    })}
    {video.sample ? <div data-layout-allow-safe-zone="" style={{position: 'absolute', right: 40, top: 30, fontFamily: T.sans, fontSize: 28, color: '#FFFFFF', backgroundColor: 'rgba(20,20,30,0.6)', borderRadius: 8, padding: '4px 14px'}}>Sample data</div> : null}
  </Size.Provider>
);
const root = createRoot(document.getElementById('film')!);
const draw = (t: number) => flushSync(() => root.render(<Film f={Math.min(t * 60, begin[last] + frames(video.scenes[last]) - 1)} />));
window.addEventListener('hf-seek', (e) => draw((e as CustomEvent<{time: number}>).detail.time));
draw(0);
