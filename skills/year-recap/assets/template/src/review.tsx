import type React from 'react';
import {useCurrentFrame} from './engine';
import {video} from './video';
import {T, date, glide, num, rise, useBox} from './theme';
import {cues} from './timing';
import {Page, Rise, type Stat, StatRow, show} from './ui';

const VI = video.lang === 'vi';
export type Trend = {points: [string, number][]; target?: [string, number][]; prefix: string; suffix: string; decimals: number; label: string};
const SOFT = '#B9C7E2', LIGHT = '#8FB4F5';
const Head: React.FC<{children: React.ReactNode; size?: number}> = ({children, size}) => { const {wide} = useBox(); return <Rise at={12} style={{fontSize: size ?? (wide ? 72 : 62), fontWeight: 600, letterSpacing: '-0.03em', lineHeight: 1.15, textWrap: 'balance'}}>{children}</Rise>; };
// Straight segments: a smoothed line would draw values nobody measured.
const curve = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('');

/** Opens on the year's own curve, so the first frame already carries data. */
export const Cover: React.FC<{s: {headline: string; subtitle?: string; stats?: Stat[]; trend?: Trend}}> = ({s}) => {
  const f = useCurrentFrame(), {width: W, height: H, wide} = useBox(), t = s.trend;
  const max = t ? Math.max(...t.points.map((p) => p[1])) : 1, pts = t?.points.map((p, i) => [(i / (t.points.length - 1)) * W, H - 40 - (p[1] / max) * H * 0.55] as [number, number]) ?? [];
  const d = pts.length ? curve(pts) : '', p = glide(f, 6, 110);
  return (
    <Page deep style={{display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
      {d ? <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2F5FB3" stopOpacity={0.55} /><stop offset="1" stopColor="#2F5FB3" stopOpacity={0} /></linearGradient><clipPath id="cover"><rect width={W * p} height={H} /></clipPath></defs>
        <g clipPath="url(#cover)"><path d={`${d}V${H}H0Z`} fill="url(#fade)" /><path d={d} fill="none" stroke={LIGHT} strokeWidth={5} opacity={0.75} /></g>
      </svg> : null}
      <div style={{position: 'relative'}}>
        <Rise at={10} y={50} style={{fontSize: wide ? 148 : 112, fontWeight: 600, letterSpacing: '-0.04em', lineHeight: 1.08, textWrap: 'balance'}}>{s.headline}</Rise>
        {s.subtitle ? <Rise at={26} style={{fontSize: 44, color: SOFT, marginTop: 30, lineHeight: 1.35}}>{s.subtitle}</Rise> : null}
        {s.stats ? <div style={{marginTop: 64}}><StatRow stats={s.stats} at={50} /></div> : null}
      </div>
    </Page>
  );
};

type Goal = {actual: Stat; target: Stat; lower: boolean; met: boolean};
/** Goals set at the start of the year against where they ended, met or not. */
export const Goals: React.FC<{s: {seconds: number; type: string; headline: string; items: Goal[]}}> = ({s}) => {
  const f = useCurrentFrame(), {wide} = useBox(), at = cues(s);
  return (
    <Page style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 54}}>
      <Head>{s.headline}</Head>
      <div style={{display: 'grid', gridTemplateColumns: wide ? '1fr 1fr' : '1fr', gap: 30}}>
        {s.items.map((g, i) => {
          const p = rise(f, at[i], 30), q = rise(f, at[i] + 10, 70), full = Math.max(g.actual.value, g.target.value) * 1.06, over = g.lower && !g.met;
          return (
            <div key={i} style={{opacity: p, translate: `0px ${(1 - p) * 36}px`, backgroundColor: T.panel, borderRadius: 24, padding: '34px 40px 36px'}}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 31, color: T.mid}}>
                <span>{g.actual.label}</span>
                <span style={{display: 'flex', alignItems: 'center', gap: 12, fontWeight: 600, color: T.ink, opacity: rise(f, at[i] + 60)}}>
                  <svg width={34} height={34} viewBox="0 0 36 36"><circle cx={18} cy={18} r={16} fill={g.met ? T.series[0] : 'none'} stroke={g.met ? T.series[0] : T.dim} strokeWidth={3} />{g.met ? <path d="M11 18.5l5 5 9.5-10.5" fill="none" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" /> : <path d="M11 18h14" stroke={T.dim} strokeWidth={3.5} strokeLinecap="round" />}</svg>
                  {g.met ? (VI ? 'Đạt' : 'Met') : (VI ? 'Chưa đạt' : 'Not met')}
                </span>
              </div>
              <div style={{display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 22, margin: '10px 0 24px'}}>
                <span style={{fontSize: 92, fontWeight: 600, letterSpacing: '-0.04em', lineHeight: 1.15, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums'}}>{show(g.actual, q)}</span>
                <span style={{fontSize: 30, color: T.mid, whiteSpace: 'nowrap'}}>{VI ? (g.lower ? 'tối đa' : 'mục tiêu') : (g.lower ? 'limit' : 'goal')} {show(g.target)}{over ? <span style={{color: T.ink, fontWeight: 600}}>{VI ? `, quá ${show({...g.actual, value: g.actual.value - g.target.value})}` : `, ${show({...g.actual, value: g.actual.value - g.target.value})} over`}</span> : null}</span>
              </div>
              <div style={{position: 'relative', height: 18, borderRadius: 5, backgroundColor: T.line}}>
                {/* When less is better, passing the mark is a miss: the part beyond it changes colour so it never reads as a win. */}
                <div style={{height: 18, borderRadius: 5, overflow: 'hidden', width: `${(g.actual.value / full) * 100 * q}%`, backgroundColor: over ? T.series[1] : T.series[0]}}>
                  {over ? <div style={{height: 18, width: `${Math.min(100, (g.target.value / (g.actual.value * Math.max(q, 0.001))) * 100)}%`, backgroundColor: T.series[0]}} /> : null}
                </div>
                <div style={{position: 'absolute', left: `${(g.target.value / full) * 100}%`, top: -9, width: 5, height: 36, borderRadius: 2, backgroundColor: T.ink}} />
              </div>
            </div>
          );
        })}
      </div>
    </Page>
  );
};

export const TrendScene: React.FC<{s: {seconds: number; headline: string; trend: Trend; notes?: {at: string; text: string}[]; note: string}}> = ({s}) => {
  const f = useCurrentFrame(), {w, wide, tall} = useBox(), t = s.trend, H = tall ? 720 : wide ? 560 : 520, L = 90, R = wide ? 300 : 230, B = 60, top = 70;
  const max = Math.max(...t.points.map((p) => p[1]), ...(t.target ?? []).map((p) => p[1])) * 1.12;
  const n = t.points.length, X = (i: number) => L + (i / (n - 1)) * (w - L - R), Y = (v: number) => H - B - (v / max) * (H - B - top);
  const raw = max / 4, mag = 10 ** Math.floor(Math.log10(raw)), tick = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((k) => k >= raw) ?? raw;
  const pts = t.points.map((p, i) => [X(i), Y(p[1])] as [number, number]), d = curve(pts), p = glide(f, 34, 150), end = t.points[n - 1][1], lastT = t.target?.[t.target.length - 1]?.[1];
  const fmt = (v: number) => `${t.prefix}${num(v, t.decimals)}${t.suffix}`;
  const gap = lastT === undefined ? 99 : Math.abs(Y(end) - Y(lastT)), shift = gap < 90 ? (90 - gap) / 2 : 0, dir = lastT !== undefined && Y(end) < Y(lastT) ? 1 : -1;
  return (
    <Page style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 36}}>
      <Head>{s.headline}</Head>
      <svg width={w} height={H} style={{overflow: 'visible'}} fontFamily={T.sans}>
        <defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={T.series[0]} stopOpacity={0.22} /><stop offset="1" stopColor={T.series[0]} stopOpacity={0} /></linearGradient><clipPath id="draw"><rect x={0} y={-60} width={L + (w - L - R) * p + 1} height={H + 60} /></clipPath></defs>
        {Array.from({length: Math.floor(max / tick) + 1}, (_, i) => i * tick).map((v) => <g key={v} opacity={rise(f, 20)}><line x1={L} x2={w - R} y1={Y(v)} y2={Y(v)} stroke={T.line} strokeWidth={2} /><text x={L - 18} y={Y(v) + 9} textAnchor="end" fill={T.dim} fontSize={28}>{num(v, tick < 1 ? 1 : 0)}</text></g>)}
        {t.points.map(([m], i) => (i % (wide ? 1 : 2) ? null : <text key={m} x={X(i)} y={H - 14} textAnchor="middle" fill={T.dim} fontSize={28} opacity={rise(f, 20 + i * 2)}>{VI ? `T${Number(m.slice(5, 7))}` : date(Date.parse(`${m}-01`), {month: 'short'})}</text>))}
        {t.target ? <g opacity={rise(f, 28)}><path d={curve(t.target.map((q, i) => [X(i), Y(q[1])]))} fill="none" stroke={T.dim} strokeWidth={3} /></g> : null}
        <g clipPath="url(#draw)"><path d={`${d}V${H - B}H${L}Z`} fill="url(#area)" /><path d={d} fill="none" stroke={T.series[0]} strokeWidth={6} strokeLinejoin="round" /></g>
        {(s.notes ?? []).map((q) => { const i = t.points.findIndex((x) => x[0] === q.at), [x, y] = pts[Math.max(0, i)], a = rise(f, 34 + 150 * (i / (n - 1)) + 8); return <g key={q.at} opacity={a}><line x1={x} x2={x} y1={y - 16} y2={y - 62} stroke={T.ink} strokeWidth={2} /><circle cx={x} cy={y} r={10} fill={T.series[0]} stroke="#fff" strokeWidth={4} /><text x={x} y={y - 78} textAnchor={i < 2 ? 'start' : 'middle'} fill={T.ink} fontSize={30} fontWeight={600} stroke="#fff" strokeWidth={10} paintOrder="stroke">{q.text}</text></g>; })}
        <g opacity={rise(f, 180)}>
          <circle cx={X(n - 1)} cy={Y(end)} r={12} fill={T.series[0]} stroke="#fff" strokeWidth={4} />
          <text x={X(n - 1) + 28} y={Y(end) + 6 - shift * dir} fill={T.ink} fontSize={46} fontWeight={600}>{fmt(end)}</text>
          <text x={X(n - 1) + 28} y={Y(end) + 38 - shift * dir} fill={T.mid} fontSize={28}>{VI ? 'thực tế' : 'actual'}</text>
          {lastT === undefined ? null : <text x={X(n - 1) + 28} y={Y(lastT) + 10 + shift * dir} fill={T.mid} fontSize={30}>{fmt(lastT)} {VI ? 'mục tiêu' : 'goal'}</text>}
        </g>
      </svg>
      <Rise at={40} style={{fontSize: 28, color: T.mid}}>{s.note}</Rise>
    </Page>
  );
};

/** Before and after as two columns on one baseline, with the change named. */
export const Compare: React.FC<{s: {headline: string; main: Stat; before: Stat; note?: string; beforeLabel?: string; afterLabel?: string}}> = ({s}) => {
  const f = useCurrentFrame(), {wide} = useBox(), max = Math.max(s.main.value, s.before.value), H = wide ? 560 : 470;
  const col = (x: Stat, at: number, color: string, label: string, ink: string) => {
    const p = rise(f, at, 70);
    return (
      <div style={{width: wide ? 230 : 220}}>
        <div style={{height: H, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end'}}>
          <div style={{fontSize: 58, fontWeight: 600, letterSpacing: '-0.03em', color: ink, opacity: rise(f, at), marginBottom: 12, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums'}}>{show(x, p)}</div>
          <div style={{height: (x.value / max) * (H - 100) * p, backgroundColor: color, borderRadius: '10px 10px 0 0'}} />
        </div>
        <div style={{borderTop: `3px solid ${T.ink}`, paddingTop: 16, fontSize: 30, color: T.mid}}>{label}</div>
      </div>
    );
  };
  return (
    <Page style={{display: 'flex', flexDirection: wide ? 'row' : 'column', alignItems: wide ? 'center' : 'flex-start', justifyContent: wide ? 'space-between' : 'center', gap: 60}}>
      <div style={{width: wide ? 880 : undefined}}>
        <Head size={wide ? 88 : 66}>{s.headline}</Head>
        <Rise at={40} style={{fontSize: 42, color: T.mid, marginTop: 34}}>{s.main.label}</Rise>
        {s.note ? <Rise at={90} style={{fontSize: 34, color: T.mid, marginTop: 34, lineHeight: 1.45, borderTop: `2px solid ${T.line}`, paddingTop: 30, textWrap: 'balance'}}>{s.note}</Rise> : null}
      </div>
      <div style={{display: 'flex', gap: 44, paddingRight: wide ? 60 : 0}}>
        {col(s.before, 34, '#C3CBD9', s.beforeLabel ?? (VI ? 'Trước' : 'Before'), T.mid)}
        {col(s.main, 64, T.series[0], s.afterLabel ?? (VI ? 'Sau' : 'After'), T.ink)}
      </div>
    </Page>
  );
};

/** What went wrong and what changed because of it. */
export const Lesson: React.FC<{s: {seconds: number; type: string; headline: string; items: {was: string; now: string}[]}}> = ({s}) => {
  const f = useCurrentFrame(), {wide} = useBox(), at = cues(s);
  return (
    <Page style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 56}}>
      <Head>{s.headline}</Head>
      <div>
        <Rise at={30} style={{display: wide ? 'flex' : 'none', fontSize: 30, color: T.dim, gap: 70, paddingBottom: 20}}><span style={{flex: 1}}>{VI ? 'Chưa tốt' : 'What went wrong'}</span><span style={{width: 60}} /><span style={{flex: 1}}>{VI ? 'Đã thay đổi' : 'What changed'}</span></Rise>
        {s.items.map((x, i) => {
          const a = rise(f, at[i]), b = rise(f, at[i] + 26);
          return (
            <div key={i} style={{display: 'flex', flexDirection: wide ? 'row' : 'column', alignItems: wide ? 'center' : 'flex-start', gap: wide ? 70 : 14, borderTop: `2px solid ${T.line}`, padding: '40px 0', fontSize: 42, lineHeight: 1.35, opacity: a}}>
              <span style={{flex: 1, color: T.mid}}>{x.was}</span>
              <svg width={60} height={30} style={{flexShrink: 0, rotate: wide ? undefined : '90deg', display: wide ? 'block' : 'none'}}><path d="M2 15h50M40 4l13 11-13 11" fill="none" stroke={T.series[0]} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={90} strokeDashoffset={90 * (1 - b)} /></svg>
              <span style={{flex: 1, fontWeight: 600, opacity: b, translate: `${(1 - b) * 24}px 0px`}}>{x.now}</span>
            </div>
          );
        })}
      </div>
    </Page>
  );
};

export const Voice: React.FC<{s: {text: string; who: string}}> = ({s}) => {
  const f = useCurrentFrame(), {wide} = useBox(), words = s.text.split(' ');
  return (
    <Page deep style={{display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
      <div style={{fontSize: wide ? 92 : 72, fontWeight: 500, lineHeight: 1.28, letterSpacing: '-0.025em', textWrap: 'balance'}}>{words.map((x, i) => <span key={i} style={{opacity: 0.2 + 0.8 * rise(f, 16 + i * 5, 24)}}>{x} </span>)}</div>
      <Rise at={30 + words.length * 5} style={{fontSize: 38, color: SOFT, marginTop: 50}}>{s.who}</Rise>
    </Page>
  );
};
