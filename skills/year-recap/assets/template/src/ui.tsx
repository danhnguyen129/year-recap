import type React from 'react';
import {useContext} from 'react';
import {AbsoluteFill, random, staticFile, useCurrentFrame} from './engine';
import {video} from './video';
import {SceneIndex, T, line, num, pop, rise, useBg, useBox} from './theme';
import {frames} from './timing';

export type Stat = {value: number; label: string; prefix?: string; suffix?: string; decimals?: number};
export const show = (s: Stat, p = 1) => `${s.prefix ?? ''}${num(s.value * p, s.decimals)}${s.suffix ?? ''}`;

export const Backdrop: React.FC = () => {
  const f = useCurrentFrame();
  const x = 50 + 22 * Math.sin(f / 420), y = 12 + 10 * Math.cos(f / 360);
  return (
    <AbsoluteFill style={{backgroundColor: T.bg[0]}}>
      {T.glow ? <AbsoluteFill style={{background: `radial-gradient(1200px 800px at ${x}% ${y}%, rgba(217,115,79,0.26), transparent 70%), radial-gradient(1100px 800px at ${100 - x}% 108%, rgba(111,134,232,0.18), transparent 70%)`}} /> : null}
      {T.glow ? <AbsoluteFill style={{backgroundImage: `url(${staticFile('noise.png')})`, opacity: 0.05, mixBlendMode: 'overlay'}} /> : null}
    </AbsoluteFill>
  );
};

/** showcase: push through with blur. review: plain dissolve. social: the next colour slides up. */
type CutProps = {children: React.ReactNode; presentationDirection: 'entering' | 'exiting'; presentationProgress: number; passedProps: {i: number}};
export const Cut: React.FC<CutProps> = ({children, presentationDirection, presentationProgress: p, passedProps: {i}}) => {
  const out = presentationDirection === 'exiting';
  if (video.style === 'social') {
    // Whip, punch-in, slide: a different entrance each time, over within a quarter second.
    const q = 1 - rise(p * 30, 0, 15), move = [{translate: `${q * 100}% 0px`, rotate: `${q * 9}deg`}, {scale: String(1 - q), rotate: `${q * -25}deg`}, {translate: `0px ${q * 100}%`}][i % 3];
    return <AbsoluteFill style={out ? undefined : {...move, borderRadius: q > 0.01 ? 60 : 0, overflow: 'hidden'}}>{children}</AbsoluteFill>;
  }
  const o = out ? Math.max(0, 1 - p * 1.8) : Math.max(0, (p - 0.3) / 0.7);
  if (video.style === 'review') return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
  return <AbsoluteFill style={{opacity: o, scale: String(out ? 1 + 0.08 * p : 0.95 + 0.05 * p), filter: p > 0 && p < 1 ? `blur(${(out ? p : 1 - p) * 10}px)` : undefined}}>{children}</AbsoluteFill>;
};

export const Rise: React.FC<{at: number; y?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({at, y = 30, style, children}) => {
  const f = useCurrentFrame();
  return <div style={{opacity: rise(f, at, 24), translate: `0px ${(1 - pop(f, at)) * y}px`, ...style}}>{children}</div>;
};

/** Who and when on top, position in the story below: quiet, but it tells a review panel where they are. */
const Frame: React.FC<{deep?: boolean}> = ({deep}) => {
  const f = useCurrentFrame(), i = useContext(SceneIndex), {pad} = useBox(), ink = deep ? '#B9C7E2' : T.dim;
  return (
    <>
      <div style={{position: 'absolute', left: pad.left, right: pad.right, top: 52, fontSize: 28, color: ink}}>{video.name}</div>
      <div style={{position: 'absolute', left: pad.left, right: pad.right, bottom: 48, display: 'flex', gap: 10}}>
        {video.scenes.map((s, k) => <div key={k} style={{flex: s.seconds, height: 6, borderRadius: 3, backgroundColor: deep ? 'rgba(255,255,255,0.18)' : T.line}}><div style={{height: 6, borderRadius: 3, width: `${100 * (k < i ? 1 : k > i ? 0 : line(f, 0, frames(s)))}%`, backgroundColor: deep ? '#8FB4F5' : T.accent}} /></div>)}
      </div>
    </>
  );
};

/** Full scene surface. Social paints its own colour; the other styles sit on the shared backdrop. */
export const Page: React.FC<{deep?: boolean; style?: React.CSSProperties; children: React.ReactNode}> = ({deep, style, children}) => {
  const {pad} = useBox(), bg = useBg();
  return <AbsoluteFill style={{fontFamily: T.sans, color: T.ink, backgroundColor: deep ? '#0F1F3D' : T.card ? bg : undefined, padding: `${pad.top}px ${pad.right}px ${pad.bottom}px ${pad.left}px`, ...(deep ? {color: '#FFFFFF'} : null), ...style}}>{children}{video.style === 'review' ? <Frame deep={deep} /> : null}</AbsoluteFill>;
};

export const Dot: React.FC<{series: number}> = ({series}) => <div style={{width: 20, height: 20, borderRadius: 6, flexShrink: 0, backgroundColor: T.series[series]}} />;

export const StatRow: React.FC<{stats: Stat[]; at: number}> = ({stats, at}) => {
  const f = useCurrentFrame(), {wide} = useBox();
  return (
    <div style={{display: 'flex', gap: wide ? 52 : 60, flexWrap: 'wrap'}}>
      {stats.map((s, i) => {
        const p = rise(f, at + i * 8, 60);
        return (
          <div key={s.label} style={{opacity: Math.min(1, p * 2)}}>
            <div style={{fontSize: 66, fontWeight: 600, letterSpacing: '-0.03em', lineHeight: 1.1, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'}}>{show(s, p)}</div>
            <div style={{fontSize: 29, opacity: 0.75}}>{s.label}</div>
          </div>
        );
      })}
    </div>
  );
};

/** Headline block and visual: side by side when wide, stacked otherwise. */
export const Split: React.FC<{headline?: string; series?: number; stats?: Stat[]; children: React.ReactNode}> = ({headline, series, stats, children}) => {
  const {wide, square} = useBox();
  return (
    <Page style={{display: 'flex', flexDirection: wide ? 'row' : 'column', justifyContent: 'center', alignItems: wide ? 'center' : 'stretch', gap: wide ? 110 : square ? 40 : 70}}>
      <div style={{width: wide ? 670 : undefined, flexShrink: 0}}>
        {series === undefined ? null : <Rise at={16} style={{display: 'flex', alignItems: 'center', gap: 16, fontFamily: T.mono, fontSize: 32, color: T.mid, marginBottom: 26}}><Dot series={series} />{video.series[series].label}</Rise>}
        <Rise at={22} y={44} style={{fontSize: square ? 68 : 84, fontWeight: 600, letterSpacing: `${T.tracking}em`, lineHeight: 1.12, textWrap: 'balance'}}>{headline}</Rise>
        {stats?.length && !square ? <div style={{marginTop: 50}}><StatRow stats={stats} at={44} /></div> : null}
      </div>
      <div style={{flex: wide ? 1 : undefined, minWidth: 0}}>
        {T.card ? <div style={{backgroundColor: T.panel, borderRadius: 44, padding: '46px 48px'}}>{children}</div> : children}
      </div>
    </Page>
  );
};

export const Window: React.FC<{title: string; style?: React.CSSProperties; children: React.ReactNode}> = ({title, style, children}) => (
  <div style={{backgroundColor: T.panel, border: `1px solid ${T.line}`, borderRadius: 22, boxShadow: T.glow ? '0 60px 140px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.06)' : undefined, overflow: 'hidden', fontFamily: T.mono, color: T.ink, ...style}}>
    <div style={{height: 60, display: 'flex', alignItems: 'center', padding: '0 26px', gap: 11, borderBottom: `1px solid ${T.line}`}}>
      {[0, 1, 2].map((i) => <div key={i} style={{width: 14, height: 14, borderRadius: 7, backgroundColor: T.dim, opacity: 0.5}} />)}
      <div style={{flex: 1, textAlign: 'center', fontSize: 28, color: T.dim, marginRight: 64}}>{title}</div>
    </div>
    {children}
  </div>
);

export const Confetti: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame() - at, {width, height} = useBox();
  if (!T.confetti || f < 0) return null;
  return (
    <AbsoluteFill>
      {Array.from({length: 70}, (_, i) => {
        const r = (k: string) => random(`${k}${i}`), t = f / 60;
        const x = width / 2 + (r('x') - 0.5) * width * 1.5 * Math.min(1, t * 1.6), y = height * 0.45 - (500 + 900 * r('v')) * t + 900 * t * t;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: 18 + 14 * r('w'), height: 12 + 10 * r('h'), borderRadius: r('s') > 0.6 ? 20 : 3, backgroundColor: ['#E0457B', '#2F6FE0', '#FFFFFF', '#1B1530'][i % 4], rotate: `${r('a') * 360 + f * (r('b') * 12 - 6)}deg`}} />;
      })}
    </AbsoluteFill>
  );
};
