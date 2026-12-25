import type React from 'react';
import {useContext} from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from './engine';
import {video} from './video';
import {SceneIndex, T, line, pop, rise, useBg, useBox} from './theme';
import {cues, hookCues} from './timing';
import {type Stat, show} from './ui';

const VI = video.lang === 'vi', INK = '#1B1530', YELLOW = '#FFE14D';
/** Scenes are laid out on a 900 px stage, then scaled so text clears the apps' buttons (120 to 888 px across, 780 low down). */
const STAGE = 900;
/** 1 on the beat, falling to 0. Scenes start on bars, so a scene's own frame is enough. */
const beat = (f: number) => Math.exp(-(f % 30) / 7);

/** Rotating sunburst or drifting halftone, alternating per scene, breathing with the kick. */
export const Pop: React.FC<{children: React.ReactNode; still?: boolean; narrow?: boolean; under?: React.ReactNode}> = ({children, still, narrow, under}) => {
  const f = useCurrentFrame(), bg = useBg(), i = useContext(SceneIndex), zoom = narrow ? 0.765 : 0.853;
  return (
    <AbsoluteFill style={{backgroundColor: bg, color: INK, fontFamily: T.display, overflow: 'hidden'}}>
      {i % 2 === 0
        ? <AbsoluteFill style={{inset: -900, width: undefined, height: undefined, background: 'repeating-conic-gradient(rgba(255,255,255,0.38) 0deg 10deg, transparent 10deg 20deg)', rotate: `${f * 0.22}deg`, scale: String(1 + 0.05 * beat(f))}} />
        : <AbsoluteFill style={{backgroundImage: 'radial-gradient(circle, rgba(27,21,48,0.13) 0 11px, transparent 12px)', backgroundSize: '54px 54px', backgroundPosition: `${f * 0.7}px ${f * 0.7}px`}} />}
      {under}
      <div style={{position: 'absolute', left: 120, top: 288, width: STAGE, height: 1125, transformOrigin: '0 0', display: 'flex', flexDirection: 'column', justifyContent: 'center', scale: String(zoom * (still ? 1 : 1 + 0.012 * beat(f)))}}>{children}</div>
    </AbsoluteFill>
  );
};

const outline = (w: number): React.CSSProperties => ({color: '#FFFFFF', WebkitTextStroke: `${w}px ${INK}`, paintOrder: 'stroke fill'});
export const Sticker: React.FC<{children: React.ReactNode; size: number; at: number; tilt?: number; style?: React.CSSProperties}> = ({children, size, at, tilt = -10, style}) => {
  const f = useCurrentFrame(), p = pop(f, at, 18);
  return <div style={{fontSize: size, lineHeight: 1, opacity: f >= at ? 1 : 0, scale: String(p * (1 + 0.08 * beat(f))), rotate: `${tilt + 4 * Math.sin(f / 9)}deg`, filter: 'drop-shadow(0 10px 0 rgba(27,21,48,0.22))', ...style}}>{children}</div>;
};

/** One line at a time fills the screen, word by word. *word* gets a highlight. */
export const Hook: React.FC<{s: {lines: {text: string; emoji?: string}[]}}> = ({s}) => {
  const f = useCurrentFrame(), w = STAGE, c = hookCues(s), n = c.findIndex((l, i) => f < (c[i + 1]?.start ?? Infinity)), l = c[Math.max(0, n)];
  const words = s.lines[Math.max(0, n)].text.split(' '), longest = Math.max(...words.map((x) => x.replace(/\*/g, '').length));
  const size = Math.min(words.length <= 4 ? 210 : words.length <= 7 ? 168 : 138, (w * 0.98) / (longest * 0.66));
  return (
    <Pop>
      <div key={n} style={{display: 'flex', flexWrap: 'wrap', columnGap: size * 0.26, rowGap: 6, fontSize: size, fontWeight: 900, lineHeight: 1.22, letterSpacing: '-0.03em'}}>
        {words.map((x, i) => {
          const at = l.start + i * l.step, p = pop(f, at, 12), hot = x.includes('*'), t = x.replace(/\*/g, '');
          return <span key={i} style={{display: 'inline-block', opacity: f >= at ? 1 : 0, scale: String(1.5 - 0.5 * p), rotate: `${(1 - p) * (i % 2 ? 8 : -8)}deg`, ...(hot ? {backgroundColor: INK, color: YELLOW, borderRadius: 26, padding: '0 26px', rotate: '-3deg'} : outline(size * 0.1))}}>{t}</span>;
        })}
      </div>
      {s.lines[Math.max(0, n)].emoji ? <Sticker key={`e${n}`} at={l.start + words.length * l.step} size={270} style={{marginTop: 50, alignSelf: 'flex-end'}}>{s.lines[Math.max(0, n)].emoji}</Sticker> : null}
    </Pop>
  );
};

/** "I did nothing this year" receipts: one month card slammed on the pile per beat. */
export const Receipts: React.FC<{s: {seconds: number; type: string; items: {title: string; month: string; emoji?: string}[]}}> = ({s}) => {
  const f = useCurrentFrame(), at = cues(s), w = STAGE, fills = ['#FFFFFF', YELLOW, '#FF8FB8', '#8FE3FF', '#C4F59A'];
  const now = at.filter((a) => f >= a).length;
  return (
    <Pop still>
      <div data-layout-allow-occlusion="" data-layout-allow-overlap="" style={{position: 'relative', height: 1000}}>
        {s.items.map((it, i) => {
          if (f < at[i]) return null;
          const p = pop(f, at[i], 14), depth = now - 1 - i, tilt = (random(`t${i}`) - 0.5) * 13;
          return (
            <div key={i} style={{position: 'absolute', inset: 0, opacity: depth > 4 ? 0 : 1, translate: `${(random(`x${i}`) - 0.5) * 50}px ${(1 - p) * 700 - depth * 22}px`, scale: String((1.25 - 0.25 * p) * (1 - depth * 0.025)), rotate: `${depth === 0 ? tilt * 0.35 : tilt}deg`, backgroundColor: fills[i % fills.length], border: `9px solid ${INK}`, borderRadius: 56, boxShadow: `0 18px 0 ${INK}`, padding: '54px 60px', display: 'flex', flexDirection: 'column'}}>
              <div style={{alignSelf: 'flex-start', backgroundColor: INK, color: '#FFFFFF', borderRadius: 24, padding: '6px 34px', fontSize: 70, fontWeight: 900}}>{it.month}</div>
              <div style={{flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 320, lineHeight: 1}}><span style={{rotate: `${6 * Math.sin(f / 7)}deg`, scale: String(0.5 + 0.5 * pop(f, at[i] + 4, 16))}}>{it.emoji}</span></div>
              <div style={{fontSize: Math.min(98, (w * 1.55) / Math.max(12, it.title.length) + 28), fontWeight: 900, lineHeight: 1.16, letterSpacing: '-0.03em', textWrap: 'balance'}}>{it.title}</div>
            </div>
          );
        })}
      </div>
    </Pop>
  );
};

/** A shop receipt that unrolls from the top, so the total lands last. */
export const Bill: React.FC<{s: {seconds: number; type: string; headline: string; items: Stat[]; total: string; foot?: string}}> = ({s}) => {
  const f = useCurrentFrame(), at = cues(s), end = at[at.length - 1] + 26, slot = 200, row = Math.min(104, 460 / s.items.length);
  const H = slot + s.items.length * row + 440, printed = interpolate(f, [0, 14, ...at.map((a) => a + 12), end + 10, end + 26], [0, slot, ...at.map((_, i) => slot + (i + 1) * row), slot + s.items.length * row + 160, H], {extrapolateRight: 'clamp', extrapolateLeft: 'clamp'});
  const zig = Array.from({length: 27}, (_, i) => `${(i / 26) * 100}% ${i % 2 ? '100%' : 'calc(100% - 22px)'}`).reverse().join(', ');
  return (
    <Pop still narrow>
      <div style={{height: 26, borderRadius: 13, backgroundColor: INK, margin: '0 -20px', zIndex: 1}} />
      <div style={{height: H, marginTop: -13, rotate: `${0.6 * Math.sin(f / 16)}deg`, transformOrigin: '50% 0'}}>
        <div style={{height: printed, overflow: 'hidden', backgroundColor: '#FFFFFF', clipPath: `polygon(0 0, 100% 0, ${zig})`, padding: '64px 56px 0', fontSize: 50, fontWeight: 600}}>
          <div style={{textAlign: 'center', fontSize: 76, fontWeight: 900, letterSpacing: '-0.03em', height: slot - 64}}>{s.headline}</div>
          {s.items.map((b) => <div key={b.label} style={{height: row, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: `4px dotted ${INK}55`}}><span>{b.label}</span><span style={{fontWeight: 900, fontVariantNumeric: 'tabular-nums'}}>{show(b)}</span></div>)}
          <div style={{borderTop: `7px solid ${INK}`, paddingTop: 26, minHeight: 170, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 30, fontWeight: 900}}><span style={{fontSize: 50, whiteSpace: 'nowrap'}}>{VI ? 'Tổng' : 'Total'}</span><span style={{fontSize: 62, lineHeight: 1.15, textAlign: 'right', color: '#C92C63'}}>{s.total}</span></div>
          <svg width="100%" height={110} viewBox="0 0 600 110" preserveAspectRatio="none">{Array.from({length: 74}, (_, i) => <rect key={i} x={i * 8.1} y={0} width={2 + random(`b${i}`) * 4.5} height={110} fill={INK} />)}</svg>
          <div style={{textAlign: 'center', fontSize: 38, marginTop: 16}}>{s.foot}</div>
        </div>
      </div>
    </Pop>
  );
};

/** Joke points for joke deeds. The running total is the punchline. */
export const Aura: React.FC<{s: {seconds: number; type: string; headline: string; unit?: string; items: {text: string; points: number}[]}}> = ({s}) => {
  const f = useCurrentFrame(), w = STAGE, at = cues(s), unit = s.unit ?? 'aura';
  const total = s.items.reduce((a, x, i) => a + x.points * rise(f, at[i] + 6, 16), 0), last = at.filter((a) => f >= a).pop() ?? 0;
  const sign = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(Math.round(n)).toLocaleString(VI ? 'vi-VN' : 'en-US')}`;
  // Sized for the widest total on the way, so it never jumps or runs off the edge.
  let run = 0; const longest = Math.max(...s.items.map((x) => sign((run += x.points)).length)), size = Math.min(210, w / (longest * 0.6 + unit.length * 0.27 + 0.2));
  const minus = s.items[at.filter((a) => f >= a).length - 1]?.points < 0, shake = minus ? 16 * Math.exp(-(f - last) / 6) * Math.sin((f - last) * 2) : 0;
  return (
    <Pop still narrow>
      <div style={{fontSize: 74, fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1.15}}>{s.headline}</div>
      <div style={{fontSize: size, fontWeight: 900, letterSpacing: '-0.05em', lineHeight: 1.2, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', translate: `${shake}px 0px`, scale: String(1 + 0.1 * Math.exp(-(f - last) / 8)), transformOrigin: '0 50%', ...outline(20)}}>{sign(total)} <span style={{fontSize: size * 0.42}}>{unit}</span></div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 26, marginTop: 30}}>
        {s.items.map((x, i) => {
          const p = pop(f, at[i], 16), good = x.points > 0;
          return (
            <div key={i} style={{opacity: f >= at[i] ? 1 : 0, translate: `${(1 - p) * (i % 2 ? 500 : -500)}px 0px`, rotate: `${i % 2 ? 1.2 : -1.2}deg`, backgroundColor: '#FFFFFF', border: `7px solid ${INK}`, borderRadius: 34, boxShadow: `0 11px 0 ${INK}`, padding: '24px 34px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 26, fontSize: 50, fontWeight: 700, lineHeight: 1.2, textWrap: 'balance'}}>
              <span>{x.text}</span><span style={{fontWeight: 900, fontSize: 58, whiteSpace: 'nowrap', color: good ? '#14733F' : '#C92C63'}}>{sign(x.points)}</span>
            </div>
          );
        })}
      </div>
    </Pop>
  );
};

/** Collectible card with a foil sweep: the shareable moment. */
export const Card: React.FC<{s: {headline: string; kicker?: string; emoji: string; stats: Stat[]; rarity: string}}> = ({s}) => {
  const f = useCurrentFrame(), p = pop(f, 14, 40), ry = (1 - p) * 540 + 11 * Math.sin(f / 22), rx = 6 * Math.cos(f / 27), sheen = 50 + 60 * Math.sin(f / 22);
  return (
    <Pop still>
      {s.kicker ? <div style={{fontSize: 66, fontWeight: 900, textAlign: 'center', marginBottom: 34, letterSpacing: '-0.02em', opacity: rise(f, 4, 10)}}>{s.kicker}</div> : null}
      <div data-layout-allow-occlusion="" style={{perspective: 1700, display: 'flex', justifyContent: 'center'}}>
        <div data-layout-allow-occlusion="" style={{width: 760, height: 980, position: 'relative', transform: `scale(${0.3 + 0.7 * p}) rotateX(${rx}deg) rotateY(${ry}deg)`, borderRadius: 60, border: `10px solid ${INK}`, boxShadow: `0 30px 0 rgba(27,21,48,0.25)`, background: 'linear-gradient(150deg, #FFE14D, #FF8FB8 45%, #8FE3FF)', padding: 34, display: 'flex', flexDirection: 'column', overflow: 'hidden', backfaceVisibility: 'visible'}}>
          <div style={{flex: 1, borderRadius: 34, border: `7px solid ${INK}`, backgroundColor: '#FFFFFF', backgroundImage: 'repeating-conic-gradient(rgba(224,69,123,0.13) 0deg 12deg, transparent 12deg 24deg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 330, lineHeight: 1}}><span style={{scale: String(1 + 0.09 * beat(f))}}>{s.emoji}</span></div>
          <div style={{fontSize: 74, fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1.14, textAlign: 'center', margin: '26px 0 22px', textWrap: 'balance'}}>{s.headline}</div>
          <div style={{display: 'flex', gap: 16}}>
            {s.stats.map((x, i) => <div key={x.label} style={{flex: 1, backgroundColor: '#FFFFFF', border: `6px solid ${INK}`, borderRadius: 26, padding: '12px 4px 14px', textAlign: 'center'}}><div style={{fontSize: 62, fontWeight: 900, lineHeight: 1.12, fontVariantNumeric: 'tabular-nums'}}>{show(x, rise(f, 50 + i * 10, 40))}</div><div style={{fontSize: 33, fontWeight: 600, lineHeight: 1.2, whiteSpace: 'nowrap', letterSpacing: '-0.02em'}}>{x.label}</div></div>)}
          </div>
          <div style={{position: 'absolute', right: 56, top: 58, backgroundColor: INK, color: YELLOW, borderRadius: 18, padding: '6px 24px', fontSize: 34, fontWeight: 900, rotate: '4deg'}}>{s.rarity}</div>
          <div data-layout-allow-occlusion="" style={{position: 'absolute', inset: 0, background: `linear-gradient(115deg, transparent ${sheen - 22}%, rgba(255,255,255,0.75) ${sheen}%, transparent ${sheen + 22}%)`, mixBlendMode: 'soft-light'}} />
          {Math.cos((ry * Math.PI) / 180) < 0 ? <div style={{position: 'absolute', inset: 0, backgroundColor: INK, backgroundImage: 'repeating-conic-gradient(rgba(255,225,77,0.2) 0deg 12deg, transparent 12deg 24deg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: YELLOW, fontSize: 420}}><span style={{scale: '-1 1'}}>?</span></div> : null}
        </div>
      </div>
    </Pop>
  );
};

/** Ends on a question, so people answer it. */
export const Cta: React.FC<{s: {seconds: number; headline: string; emoji?: string}}> = ({s}) => {
  const f = useCurrentFrame(), {width, height} = useBox(), words = s.headline.split(' ');
  return (
    <Pop under={Array.from({length: 26}, (_, i) => {
        const r = (k: string) => random(`${k}${i}`), y = ((r('y') + (f / 60) * (0.22 + 0.25 * r('v'))) % 1.2) * height - 200;
        return <div key={i} data-layout-allow-safe-zone="" data-layout-allow-overflow="" data-layout-allow-overlap="" style={{position: 'absolute', left: r('x') * width - 50, top: y, fontSize: 70 + 80 * r('s'), rotate: `${r('a') * 60 - 30 + 14 * Math.sin(f / 14 + i)}deg`, opacity: 0.95 * line(f, 6, 14)}}>{s.emoji ?? '🎉'}</div>;
      })}>
      <div style={{position: 'relative', fontSize: 180, fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 1.18}}>
        {words.map((x, i) => <span key={i} style={{display: 'inline-block', marginRight: 46, opacity: f >= 6 + i * 8 ? 1 : 0, scale: String(1.6 - 0.6 * pop(f, 6 + i * 8, 14)), ...outline(20)}}>{x}</span>)}
      </div>
      {video.handle ? <div style={{position: 'relative', alignSelf: 'flex-start', marginTop: 60, backgroundColor: INK, color: '#FFFFFF', fontSize: 56, fontWeight: 700, borderRadius: 40, padding: '16px 44px', opacity: rise(f, 40, 12), translate: `0px ${(1 - pop(f, 40, 18)) * 60}px`}}>{video.handle}</div> : null}
    </Pop>
  );
};
