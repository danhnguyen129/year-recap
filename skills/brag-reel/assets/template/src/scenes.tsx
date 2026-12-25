import type React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {evolvePath} from '@remotion/paths';
import {video} from './video';
import {T, date, glide, line, num, pop, rise, useBox} from './theme';
import {cues, frames, terminalCues} from './timing';
import {Compare, Cover, Goals, Lesson, TrendScene, Voice} from './review';
import {Aura, Bill, Card, Cta, Hook, Receipts} from './social';
import {Confetti, Page, Rise, Split, type Stat, StatRow, Window, show} from './ui';

const VI = video.lang === 'vi', REVIEW = video.style === 'review';
type Item = {title: string; meta: string; plan?: boolean};
type Base = {type: string; seconds: number; headline?: string; series?: number; stats?: Stat[]};

const Title: React.FC<{s: Base & {subtitle?: string}}> = ({s}) => {
  const {wide} = useBox();
  return (
    <Page style={{display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
      <Rise at={14} y={60} style={{fontSize: wide ? 136 : 118, fontWeight: 600, letterSpacing: `${T.tracking}em`, lineHeight: 1.08, textWrap: 'balance'}}>{s.headline}</Rise>
      {s.subtitle ? <Rise at={34} style={{fontSize: 46, color: T.mid, marginTop: 36, lineHeight: 1.35, textWrap: 'balance'}}>{s.subtitle}</Rise> : null}
      {s.stats ? <div style={{marginTop: 60}}><StatRow stats={s.stats} at={60} /></div> : null}
    </Page>
  );
};

type Step = {cmd: string; series?: number; out: (string | Stat)[]};
const SPIN = ['·', '✢', '✳', '✶', '✻', '✶', '✳', '✢'];
const Terminal: React.FC<{s: Base & {prompt: string; busy: string; steps: Step[]; answer: Stat & {text: string}; window?: string}}> = ({s}) => {
  const f = useCurrentFrame(), {wide} = useBox(), c = terminalCues(s);
  const inn = rise(f, 0, 70), push = glide(f, c.answer + 10, 110), typing = f < c.submit;
  const typed = s.prompt.slice(0, Math.max(0, Math.floor((f - c.type) / c.step) + 1));
  const caret = f < c.type ? Math.floor(f / 24) % 2 === 0 : typing;
  // The window opens around the prompt and grows as output arrives.
  const height = 196 + 80 * rise(f, c.submit, 30) + c.log.reduce((a, at) => a + 107 * rise(f, at - 18, 24), 0) + 60 * rise(f, c.answer, 30);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', perspective: 1800}}>
      <div style={{opacity: Math.min(1, inn * 1.6), transformOrigin: '30% 80%', transform: `translateY(${(1 - inn) * 160}px) rotateX(${(1 - inn) * 24}deg) scale(${0.92 + 0.08 * inn + (wide ? 0.16 : 0.04) * push})`}}>
        <Window title={s.window ?? '~/2026'} style={{width: wide ? 1440 : 940, height}}>
          <div style={{padding: '34px 44px', fontSize: 31, lineHeight: 1.5}}>
            <div style={{display: 'flex', gap: 18, padding: '14px 24px', margin: '0 -24px 26px', borderRadius: 12, border: `1px solid ${typing ? T.dim : 'transparent'}`, backgroundColor: typing ? 'transparent' : T.line}}>
              <span style={{color: T.accent}}>›</span>
              <span>{typed}<span style={{display: 'inline-block', width: 16, height: 34, marginLeft: 3, verticalAlign: -6, backgroundColor: caret ? T.ink : 'transparent'}} /></span>
            </div>
            {s.steps.map((x, i) => {
              const p = rise(f, c.log[i], 20), done = f >= c.log[i] + 18;
              return f < c.log[i] ? null : (
                <div key={i} style={{opacity: p, translate: `0px ${(1 - p) * 10}px`, marginBottom: 14, whiteSpace: 'nowrap'}}>
                  <div style={{display: 'flex', alignItems: 'center', gap: 18}}><div style={{width: 14, height: 14, borderRadius: 7, backgroundColor: done ? (x.series === undefined ? T.ink : T.series[x.series]) : T.dim}} />{x.cmd}</div>
                  <div style={{color: T.mid, paddingLeft: 32, opacity: done ? 1 : 0}}>└ {x.out.map((o) => (typeof o === 'string' ? o : show(o))).join('')}</div>
                </div>
              );
            })}
            {f >= c.submit && f < c.answer ? <div style={{color: T.accent, marginTop: 22}}>{SPIN[Math.floor((f - c.submit) / 6) % SPIN.length]} {s.busy}</div> : null}
            {f >= c.answer ? <div style={{marginTop: 18, opacity: rise(f, c.answer, 20), fontSize: wide ? 50 : 42, fontWeight: 500, whiteSpace: 'nowrap'}}><span style={{color: T.accent}}>{show(s.answer, rise(f, c.answer, 70))}</span> {s.answer.text}</div> : null}
          </div>
        </Window>
      </div>
    </AbsoluteFill>
  );
};

const Chat: React.FC<{s: Base & {messages: {from: 'me' | 'them'; text: string}[]}}> = ({s}) => {
  const f = useCurrentFrame(), at = cues(s);
  return (
    <Page style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 28}}>
      {s.messages.map((m, i) => {
        const p = pop(f, at[i], 26), me = m.from === 'me';
        return (
          <div key={i} style={{alignSelf: me ? 'flex-end' : 'flex-start', maxWidth: '82%', opacity: rise(f, at[i], 10), scale: String(0.6 + 0.4 * p), transformOrigin: me ? '100% 100%' : '0% 100%', backgroundColor: me ? T.accent : T.panel, color: me ? '#FFFFFF' : T.ink, fontSize: 54, fontWeight: 500, lineHeight: 1.25, padding: '26px 40px', borderRadius: 48, borderBottomRightRadius: me ? 12 : 48, borderBottomLeftRadius: me ? 48 : 12}}>{m.text}</div>
        );
      })}
    </Page>
  );
};

const DAY = 86400e3;
const Activity: React.FC<{s: Base & {label: string; days: [string, number[]][]; note?: string}}> = ({s}) => {
  const f = useCurrentFrame(), {w: W, wide, tall} = useBox();
  const cardPad = T.card ? 44 : 0, w = W - 2 * cardPad, names = wide ? 340 : 0;
  const t = Date.parse(s.days[0][0]), t0 = t - new Date(t).getUTCDay() * DAY, days = Math.round((Date.parse(s.days[s.days.length - 1][0]) - t0) / DAY) + 1, weeks = Math.ceil(days / 7);
  const map = new Map(s.days), n = video.series.length;
  const cells = Array.from({length: days}, (_, i) => map.get(new Date(t0 + i * DAY).toISOString().slice(0, 10)) ?? Array(n).fill(0));
  const tot = cells.map((c) => c.reduce((a, b) => a + b, 0)), max = Math.max(...tot), P = Math.min(wide ? 44 : 60, (w - names) / weeks), G = P * 0.82, off = w - weeks * P;
  const level = (v: number) => (v === 0 ? 0 : Math.min(4, 1 + Math.floor((Math.sqrt(v) / Math.sqrt(max)) * 3.99)));
  const week = Array.from({length: weeks}, (_, k) => Array.from({length: n}, (_, r) => cells.slice(k * 7, k * 7 + 7).reduce((a, c) => a + c[r], 0))), wMax = Math.max(...week.flat());
  const sweep = frames(s) - 150, head = line(f, 40, sweep) * (days + 10), at = Math.min(days - 1, Math.floor(head)), pos = Math.min(weeks, head / 7);
  const count = head === 0 ? 0 : tot.slice(0, at + 1).reduce((a, b) => a + b, 0), peak = tot.indexOf(max), dm = (i: number) => date(t0 + i * DAY, {day: 'numeric', month: 'long'});
  const months: {x: number; label: string}[] = [];
  for (let d = new Date(t0); d.getTime() <= t0 + (days - 1) * DAY; d = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1))) months.push({x: Math.max(0, Math.floor((d.getTime() - t0) / DAY / 7)), label: VI ? `T${d.getUTCMonth() + 1}` : date(d.getTime(), {month: 'short'})});
  const shown = months.filter((m, i) => i === 0 ? (months[1]?.x ?? 9) * P > 60 : true).filter((_, i) => wide || i % 2 === 0);
  const ROW = wide ? 100 : 130, by = 7 * P + 80, bh = wide ? 70 : 74, H = by + n * ROW + 40;
  const chart = (
    <svg width={w} height={H} style={{display: 'block', overflow: 'visible'}} fontFamily={T.sans}>
      {tot.map((v, i) => {
        const lit = head > i, k = lit ? Math.max(0, 1 - (head - i) / 9) : 0, g = G + (v ? k * P * 0.22 : 0);
        return <rect key={i} x={off + Math.floor(i / 7) * P + G / 2 - g / 2} y={(i % 7) * P + G / 2 - g / 2} width={g} height={g} rx={P * 0.19} opacity={rise(f, 6 + Math.floor(i / 7) * 0.7, 24)} fill={T.ramp[lit ? level(v) : 0]} />;
      })}
      {shown.map((m) => <text key={m.x} x={off + m.x * P} y={7 * P + 32} fill={T.dim} fontSize={26} opacity={rise(f, 20)}>{m.label}</text>)}
      {video.series.map((x, r) => {
        const base = by + r * ROW + bh;
        return (
          <g key={x.id} opacity={rise(f, 26 + r * 6)}>
            <rect x={0} y={wide ? base - 38 : base - bh - 18} width={18} height={18} rx={5} fill={T.series[r]} />
            <text x={30} y={wide ? base - 21 : base - bh - 1} fill={T.ink} fontSize={26} fontFamily={T.mono}>{x.label}</text>
            <line x1={off} x2={w} y1={base} y2={base} stroke={T.line} strokeWidth={2} />
            {week.map((v, i) => { const h = (v[r] / wMax) * (wide ? bh : bh - 16) * line(pos, i, 1.4), bw = P * 0.62, q = Math.min(4, h); return h > 0.5 ? <path key={i} d={`M${off + i * P + P * 0.1} ${base}v${-(h - q)}q0 ${-q} ${q} ${-q}h${bw - 2 * q}q${q} 0 ${q} ${q}v${h - q}z`} fill={T.series[r]} /> : null; })}
          </g>
        );
      })}
      <text x={wide ? off : 0} y={H - 4} fill={T.dim} fontSize={26} opacity={rise(f, 50)}>{s.note ?? (VI ? 'Ô: theo ngày. Cột: theo tuần, cùng một thang đo' : 'Squares: per day. Bars: per week, same scale')}</text>
      <line x1={off + pos * P} x2={off + pos * P} y1={-12} y2={by + (n - 1) * ROW + bh} stroke={T.ink} strokeWidth={2} opacity={0.6 * rise(f, 30) * (1 - rise(f, 40 + sweep - 4))} />
    </svg>
  );
  return (
    <Page style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: tall ? 60 : 44}}>
      <div style={{display: 'flex', flexDirection: wide ? 'row' : 'column', justifyContent: 'space-between', alignItems: wide ? 'flex-end' : 'flex-start', gap: 14}}>
        <Rise at={14} style={{display: 'flex', alignItems: 'baseline', gap: 26}}>
          <div style={{fontSize: 150, fontWeight: 600, letterSpacing: '-0.045em', lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>{num(count)}</div><div style={{fontSize: 44, color: T.mid}}>{s.label}</div>
        </Rise>
        <Rise at={20} style={{textAlign: wide ? 'right' : 'left', fontSize: 32, color: T.mid, lineHeight: 1.4}}>
          <div style={{fontSize: 42, color: T.ink, fontVariantNumeric: 'tabular-nums'}}>{dm(at)}</div>
          <div style={{opacity: rise(f, 40 + sweep)}}>{VI ? `${s.days.length} ngày có hoạt động. Cao nhất: ${dm(peak)}, ${max}` : `${s.days.length} active days. Busiest: ${dm(peak)}, ${max}`}</div>
        </Rise>
      </div>
      {T.card ? <div style={{backgroundColor: T.panel, borderRadius: 44, padding: cardPad}}>{chart}</div> : chart}
    </Page>
  );
};

const Timeline: React.FC<{s: Base & {items: Item[]}}> = ({s}) => {
  const f = useCurrentFrame(), {square} = useBox(), at = cues(s), n = s.items.length;
  const step = square ? 104 : Math.min(150, 840 / n), H = n * step, color = T.series[s.series ?? 0], half = step * 0.42;
  return (
    <Split headline={s.headline} series={s.series} stats={s.stats}>
      <svg width="100%" height={H} style={{display: 'block', overflow: 'visible'}} fontFamily={T.sans}>
        <line x1={4} x2={4} y1={0} y2={H * rise(f, 30, at[n - 1] + 30)} stroke={T.dim} strokeWidth={4} strokeLinecap="round" />
        {s.items.map((it, i) => {
          const y = step * (i + 0.5), p = rise(f, at[i], 40), q = rise(f, at[i] + 12), k = pop(f, at[i] + 12), bx = 64;
          const d = `M4 ${y - half}C4 ${y - half * 0.45} ${bx} ${y - half * 0.6} ${bx} ${y}C${bx} ${y + half * 0.6} 4 ${y + half * 0.45} 4 ${y + half}`, e = evolvePath(p, d);
          return (
            <g key={i}>
              <path d={d} fill="none" stroke={color} strokeWidth={4} strokeDasharray={e.strokeDasharray} strokeDashoffset={e.strokeDashoffset} opacity={p > 0 ? 1 : 0} />
              <circle cx={bx} cy={y} r={32 * q} fill={color} opacity={0.35 * (1 - q)} /><circle cx={bx} cy={y} r={Math.max(0, 11 * k)} fill={color} />
              <g opacity={q} transform={`translate(${(1 - k) * 30} 0)`}>
                <text x={bx + 44} y={it.meta ? y + 2 : y + 14} fill={T.ink} fontSize={40} fontWeight={500}>{it.title}</text>
                <text x={bx + 44} y={y + 40} fill={T.mid} fontSize={27}>{it.meta}</text>
              </g>
            </g>
          );
        })}
      </svg>
    </Split>
  );
};

const Bars: React.FC<{s: Base & {items: Stat[]; note: string}}> = ({s}) => {
  const f = useCurrentFrame(), at = cues(s), {square} = useBox(), max = Math.max(...s.items.map((i) => i.value)), color = T.series[s.series ?? 0];
  return (
    <Split headline={s.headline} series={s.series} stats={s.stats}>
      <div style={{display: 'flex', flexDirection: 'column', gap: square ? 22 : 38}}>
        {s.items.map((b, i) => {
          const p = rise(f, at[i], 70);
          return (
            <div key={b.label} style={{opacity: Math.min(1, p * 3)}}>
              <div style={{fontSize: 32, marginBottom: 10}}>{b.label}</div>
              <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
                <div style={{width: `${(b.value / max) * 74 * p}%`, height: 34, borderRadius: '0 6px 6px 0', backgroundColor: color}} />
                <div style={{fontSize: 40, fontWeight: 600, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'}}>{show(b, p)}</div>
              </div>
            </div>
          );
        })}
        <Rise at={at[at.length - 1] + 20} style={{fontSize: 28, color: T.mid}}>{s.note}</Rise>
      </div>
    </Split>
  );
};

const Checklist: React.FC<{s: Base & {items: Item[]; window?: string; done?: string}}> = ({s}) => {
  const f = useCurrentFrame(), at = cues(s), color = T.series[s.series ?? 0], n = s.items.length, done = at.filter((a) => f >= a).length;
  return (
    <Split headline={s.headline} series={s.series} stats={s.stats}>
      <div style={T.card ? undefined : {backgroundColor: T.panel, border: `1px solid ${T.line}`, borderRadius: 22, padding: '34px 42px', boxShadow: T.glow ? '0 60px 140px rgba(0,0,0,0.5)' : undefined}}>
        {s.items.map((it, i) => {
          const d = rise(f, at[i], 24), active = done === i && f > 40;
          return (
            it.plan ? <Rise key={i} at={at[i]} style={{display: 'flex', alignItems: 'baseline', gap: 28, padding: '14px 0', fontSize: 38, lineHeight: 1.35}}><span style={{color, fontWeight: 600, fontVariantNumeric: 'tabular-nums'}}>{i + 1}</span>{it.title}</Rise> :
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 24, minHeight: 76, fontSize: 36, color: d > 0 || active ? T.ink : T.dim}}>
              <svg width={40} height={40} viewBox="0 0 36 36" style={{flexShrink: 0, scale: String(d > 0 ? 0.7 + 0.3 * pop(f, at[i], 24) : 1)}}>
                <circle cx={18} cy={18} r={15} fill="none" stroke={active ? color : T.dim} strokeOpacity={active ? 1 : 0.6} strokeWidth={3} strokeDasharray={active ? '60 40' : undefined} transform={active ? `rotate(${f * 7} 18 18)` : undefined} />
                <circle cx={18} cy={18} r={17 * d} fill={color} /><path d="M11 18.5l5 5 9.5-10.5" fill="none" stroke="#FFFFFF" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={24} strokeDashoffset={24 * (1 - rise(f, at[i] + 5, 20))} opacity={d} />
              </svg>
              <div>{it.title}</div>
            </div>
          );
        })}
        {s.items[0].plan ? null : <div style={{height: 10, borderRadius: 5, backgroundColor: T.line, marginTop: 22}}><div style={{height: 10, borderRadius: 5, backgroundColor: color, width: `${(at.reduce((a, c) => a + rise(f, c, 30), 0) / n) * 100}%`}} /></div>}
        {s.done ? <Rise at={at[n - 1] + 34} y={14} style={{marginTop: 22, fontSize: 32, color: T.mid}}>{s.done}</Rise> : null}
      </div>
    </Split>
  );
};

const Impact: React.FC<{s: Base & {main: Stat; before?: Stat; note?: string}}> = ({s}) => {
  const f = useCurrentFrame(), {w, wide} = useBox();
  const text = show(s.main), size = Math.min(wide ? 330 : 280, (w * 0.98) / (text.length * 0.6)), b = s.before;
  const v = b ? b.value + (s.main.value - b.value) * rise(f, 60, 80) : s.main.value * rise(f, 30, 80);
  return (
    <Page style={{display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
      <Rise at={12} style={{fontSize: wide ? 64 : 60, fontWeight: 600, lineHeight: 1.2, letterSpacing: `${T.tracking / 2}em`, textWrap: 'balance'}}>{s.headline}</Rise>
      <Rise at={26} y={70} style={{fontSize: size, fontWeight: 600, letterSpacing: '-0.045em', lineHeight: T.card ? 0.95 : 1.12, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', color: T.card ? T.ink : T.accent}}>{show({...s.main, value: v})}</Rise>
      <Rise at={50} style={{fontSize: 46, color: T.mid}}>{s.main.label}{b ? (VI ? `, trước đó ${show(b)}` : `, was ${show(b)}`) : ''}</Rise>
      {s.note ? <Rise at={76} style={{fontSize: 36, color: T.mid, marginTop: 40, lineHeight: 1.4, textWrap: 'balance'}}>{s.note}</Rise> : null}
      <Confetti at={64} />
    </Page>
  );
};

const Quote: React.FC<{s: Base & {text: string; who: string}}> = ({s}) => {
  const f = useCurrentFrame(), {wide} = useBox(), words = s.text.split(' ');
  return (
    <Page style={{display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
      <div style={{fontSize: wide ? 82 : 72, fontWeight: 500, lineHeight: 1.3, textWrap: 'balance', letterSpacing: `${T.tracking / 2}em`}}>{words.map((x, i) => <span key={i} style={{opacity: 0.12 + 0.88 * rise(f, 16 + i * 5, 24)}}>{x} </span>)}</div>
      <Rise at={30 + words.length * 5} style={{fontSize: 38, color: T.mid, marginTop: 46}}>{s.who}</Rise>
    </Page>
  );
};

const Outro: React.FC<{s: Base & {stats: Stat[]; split?: number[]}}> = ({s}) => {
  const f = useCurrentFrame(), {wide, tall} = useBox(), at = cues(s), D = frames(s);
  const size = wide ? Math.min(180, 1500 / (s.stats.reduce((a, x) => a + show(x).length, 0) * 0.62 + 1)) : tall ? 170 : 130;
  return (
    <Page style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', opacity: T.card ? 1 : 1 - glide(f, D - 35, 33)}}>
      {s.headline ? <Rise at={8} style={{fontSize: wide ? 64 : 60, fontWeight: 600, letterSpacing: `${T.tracking}em`, marginBottom: 50, lineHeight: 1.15}}>{s.headline}</Rise> : null}
      <div style={{display: 'flex', flexDirection: wide ? 'row' : 'column', justifyContent: 'space-between', gap: wide ? 60 : 24}}>
        {s.stats.map((x, i) => (
          <Rise key={x.label} at={at[i]} y={50}>
            <div style={{fontSize: size, fontWeight: 600, letterSpacing: '-0.045em', lineHeight: T.card ? 0.95 : 1.08, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums'}}>{show(x, rise(f, at[i], 60))}</div>
            <div style={{fontSize: 42, color: T.mid, marginTop: 6}}>{x.label}</div>
          </Rise>
        ))}
      </div>
      {video.handle ? <Rise at={at[at.length - 1] + 70} style={{marginTop: 80, fontFamily: T.mono, fontSize: 40, display: 'flex', alignItems: 'center', gap: 18}}>{T.glow ? <span style={{color: T.accent}}>›</span> : null}{video.handle}</Rise> : null}
      <Confetti at={at[at.length - 1] + 20} />
    </Page>
  );
};

export const SCENES: Record<string, React.FC<{s: any}>> = {
  hook: Hook, receipts: Receipts, bill: Bill, aura: Aura, card: Card, cta: Cta,
  goals: Goals, trend: TrendScene, compare: Compare, lesson: Lesson,
  title: REVIEW ? Cover : Title, terminal: Terminal, chat: Chat, activity: Activity, timeline: Timeline, bars: Bars, checklist: Checklist, impact: Impact, quote: REVIEW ? Voice : Quote, outro: Outro,
};
