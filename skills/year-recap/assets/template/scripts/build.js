// ledger/*.json + storyboard.json -> src/video.json. Stops on anything the video could not back up.
// Numbers and evidence appear in a storyboard only as ledger ids, never typed in by hand.
import fs from 'node:fs';
import path from 'node:path';
import {cues, frames, hookCues, SIZE, terminalCues, total} from '../src/timing.js';
const board = JSON.parse(fs.readFileSync(process.argv[2] ?? 'storyboard.json', 'utf8')), dir = process.argv[3] ?? 'ledger';
const L = {metrics: {}, items: {}, series: {}, activity: {}, trends: {}, sample: false};
const errors = [], notes = [];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) {
  const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  for (const [id, m] of Object.entries(j.metrics ?? {})) {
    if (L.metrics[id]) errors.push(`${f}: metric "${id}" is defined twice`);
    if (!m.source) errors.push(`${f}: metric "${id}" has no source`);
    if (typeof m.value !== 'number') errors.push(`${f}: metric "${id}" value must be a number`);
    L.metrics[id] = m;
  }
  for (const i of j.items ?? []) { if (!i.url && !i.source) errors.push(`${f}: item "${i.id}" has no url or source`); L.items[i.id] = i; }
  for (const s of j.series ?? []) L.series[s.id] = s;
  for (const [id, t] of Object.entries(j.trends ?? {})) { if (!t.source) errors.push(`${f}: trend "${id}" has no source`); L.trends[id] = t; }
  Object.assign(L.activity, j.activity); L.sample ||= !!j.sample;
}
const pub = board.audience === 'public', ok = new Set(board.publicOk ?? []);
if (!['showcase', 'review', 'social'].includes(board.style)) errors.push('style must be showcase, review or social');
if (!SIZE[board.format]) errors.push(`format must be one of ${Object.keys(SIZE).join(', ')}`);
if (!['private', 'team', 'public'].includes(board.audience)) errors.push('audience must be private, team or public');
const gate = (kind, id, x) => { if (pub && x.visibility !== 'public' && !ok.has(id)) errors.push(`${kind} "${id}" is internal but the audience is public. Drop it, or add it to publicOk once the user has agreed.`); };
const fit = (w, text, max) => { if (text && [...text].length > max) errors.push(`${w}: "${text}" is ${[...text].length} characters, max ${max}`); };
const metric = (w, ref) => {
  const r = typeof ref === 'string' ? {metric: ref} : ref, m = L.metrics[r.metric];
  if (!m) { errors.push(`${w}: metric "${r.metric}" is not in the ledger`); return {value: 0, label: '?'}; }
  gate('metric', r.metric, m);
  const label = r.label ?? m.label; fit(w, label, 24);
  return {value: m.value, label, prefix: m.prefix ?? '', suffix: m.suffix ?? '', decimals: m.decimals ?? 0};
};
const ids = board.series ?? Object.keys(L.series);
if (ids.length > 3) errors.push('At most 3 series: the palettes are checked for 3 colours. Group the rest.');
const series = ids.map((id) => { const s = L.series[id]; if (!s) { errors.push(`series "${id}" is not in the ledger`); return {id, label: id}; } gate('series', id, s); return {id, label: board.seriesLabels?.[id] ?? s.label}; });
const si = (w, id) => { if (id === undefined) return undefined; const i = ids.indexOf(id); if (i < 0) errors.push(`${w}: series "${id}" is not listed`); return Math.max(0, i); };
const wide = board.format === '16:9';
// Free text may quote the ledger as {metric.id}. Any other digit is a claim nothing backs, so it is listed for review.
const text = (w, s) => {
  if (!s) return s;
  const bare = s.replace(/\{[^}]+\}/g, '').replace(/\b(19|20)\d\d\b/g, '');
  if (/\d/.test(bare)) notes.push(`${w}: number typed by hand in "${s}". Use {metric.id}, or confirm it with the user.`);
  return s.replace(/\{([^}]+)\}/g, (_, id) => { const m = metric(w, id); return `${m.prefix}${m.value.toLocaleString(board.lang === 'vi' ? 'vi-VN' : 'en-US', {minimumFractionDigits: m.decimals, maximumFractionDigits: m.decimals})}${m.suffix}`; });
};

const scenes = board.scenes.map((s, n) => {
  const w = `scene ${n + 1} (${s.type})`, o = {...s};
  if (!(s.seconds >= 3)) errors.push(`${w}: needs at least 3 seconds`);
  if (s.seconds % 2) notes.push(`${w}: odd length, so later cuts miss the bar`);
  for (const k of ['headline', 'subtitle', 'note', 'done', 'prompt', 'kicker', 'total', 'foot']) if (s[k]) o[k] = text(w, s[k]);
  fit(w, o.headline, 44);
  if (s.stats) { o.stats = s.stats.map((m) => metric(w, m)); if (s.stats.length > 3) errors.push(`${w}: at most 3 stats`); }
  if (s.series !== undefined) o.series = si(w, s.series);
  const trend = (id) => { const t = L.trends[id]; if (!t) { errors.push(`${w}: trend "${id}" is not in the ledger`); return undefined; } gate('trend', id, t); if (t.points.length < 3) errors.push(`${w}: a trend needs at least 3 points`); return {points: t.points, target: t.target, label: t.label, prefix: t.prefix ?? '', suffix: t.suffix ?? '', decimals: t.decimals ?? 0}; };
  if (s.trend) o.trend = trend(s.trend);
  if (s.type === 'trend') { if (!s.note) errors.push(`${w}: add a note saying what the line measures`); (s.notes ?? []).forEach((q) => { fit(w, q.text, 28); if (!o.trend?.points.some((p) => p[0] === q.at)) errors.push(`${w}: note at ${q.at} is outside the trend`); }); }
  if (s.type === 'goals') { o.items = s.items.map((g) => { const actual = metric(w, g.metric), target = metric(w, g.target); return {actual, target, lower: !!g.lower, met: g.lower ? actual.value <= target.value : actual.value >= target.value}; }); if (o.items.length > 4) errors.push(`${w}: at most 4 goals`); }
  if (s.type === 'compare') { o.main = metric(w, s.metric); o.before = metric(w, s.before); fit(w, o.note, 110); }
  if (s.type === 'lesson') { s.items.forEach((x) => { fit(w, x.was, 70); fit(w, x.now, 70); }); if (s.items.length > 3) errors.push(`${w}: at most 3 lessons`); }
  if (s.type === 'hook') { o.lines = s.lines.map((l) => ({...l, text: text(w, l.text)})); o.lines.forEach((l) => fit(w, l.text, 48)); const need = hookCues(o).at(-1).end / 60; if (s.seconds < need) errors.push(`${w}: needs ${need.toFixed(1)} seconds for its words`); }
  if (s.type === 'bill') { o.items = s.items.map((m) => metric(w, m)); if (o.items.length > 6) errors.push(`${w}: at most 6 lines`); fit(w, o.headline, 20); fit(w, o.total, 28); fit(w, o.foot, 38); }
  if (s.type === 'aura') { s.items.forEach((x) => fit(w, x.text, 34)); if (s.items.length > 5) errors.push(`${w}: at most 5 lines`); const need = (cues(s).at(-1) + 75) / 60; if (s.seconds < need) errors.push(`${w}: needs ${need.toFixed(1)} seconds`); }
  if (s.type === 'card') { fit(w, o.headline, 26); fit(w, s.rarity, 14); }
  if (['hook', 'receipts', 'bill', 'aura', 'card', 'cta'].includes(s.type) && board.style !== 'social') errors.push(`${w}: only for the social style`);
  if (['hook', 'receipts', 'bill', 'aura', 'card', 'cta'].includes(s.type) && board.format !== '9:16') errors.push(`${w}: only for 9:16`);
  if (['goals', 'trend', 'compare', 'lesson'].includes(s.type) && board.style !== 'review') errors.push(`${w}: only for the review style`);
  if (s.type === 'timeline' || s.type === 'checklist' || s.type === 'receipts') {
    o.items = s.items.map((i) => {
      if (!i.ref && !i.plan) { errors.push(`${w}: item "${i.title}" needs a ref to a ledger item (or "plan": true for future goals)`); return i; }
      const e = i.ref ? L.items[i.ref] : null;
      if (i.ref && !e) errors.push(`${w}: item "${i.ref}" is not in the ledger`);
      if (e) gate('item', i.ref, e);
      const title = i.title ?? e?.title; fit(w, title, wide ? 36 : 30); fit(w, i.meta, 34);
      const month = e?.date ? (board.lang === 'vi' ? `Tháng ${Number(e.date.slice(5, 7))}` : new Date(e.date).toLocaleDateString('en-GB', {month: 'long', timeZone: 'UTC'})) : '';
      return {title, emoji: i.emoji, month, plan: !!i.plan, meta: i.meta ?? (e?.date ? new Date(e.date).toLocaleDateString(board.lang === 'vi' ? 'vi-VN' : 'en-GB', {day: 'numeric', month: board.lang === 'vi' ? 'numeric' : 'short', timeZone: 'UTC'}) : '')};
    });
    if (new Set(s.items.map((i) => !!i.plan)).size > 1) errors.push(`${w}: keep finished work and plans in separate scenes`);
    if (s.type === 'receipts') { const need = (cues(o)[1] ?? 45) * o.items.length / 60; if (s.seconds < need) errors.push(`${w}: needs ${need.toFixed(1)} seconds, so each card stays readable`); }
    if (o.items.length > (s.type === 'receipts' ? 9 : 7)) errors.push(`${w}: at most 7 items`);
  }
  if (s.type === 'bars') { o.items = s.items.map((m) => metric(w, m)); if (o.items.length > 6) errors.push(`${w}: at most 6 bars`); if (!s.note) errors.push(`${w}: add a note saying what the bars measure`); }
  if (s.type === 'impact') { o.main = metric(w, s.metric); if (s.before) o.before = metric(w, s.before); fit(w, o.note, 90); }
  if (s.type === 'activity') {
    const a = L.activity[s.metric];
    if (!a) errors.push(`${w}: no daily activity for "${s.metric}"`);
    else { gate('metric', s.metric, L.metrics[s.metric]); o.label = s.label ?? L.metrics[s.metric].label; o.days = Object.entries(a).sort(([x], [y]) => x.localeCompare(y)).map(([d, v]) => [d, ids.map((id) => v[id] ?? 0)]); }
  }
  if (s.type === 'terminal') {
    o.answer = {...metric(w, s.answer), text: s.answer.text}; o.steps = s.steps.map((x) => ({cmd: x.cmd, series: si(w, x.series), out: x.out.map((p) => (typeof p === 'string' ? p : metric(w, p)))}));
    fit(w, s.prompt, wide ? 48 : 30); s.steps.forEach((x) => fit(w, x.cmd, wide ? 60 : 32));
    const need = terminalCues(o).end / 60; if (s.seconds < need) errors.push(`${w}: needs ${need.toFixed(1)} seconds for its text`);
  }
  if (s.type === 'quote') { const e = L.items[s.ref]; if (!e) errors.push(`${w}: a quote needs a ref to a ledger item`); else { gate('item', s.ref, e); if (!e.consent) errors.push(`${w}: "${s.ref}" has no consent from the person quoted`); o.text = e.title; o.who = s.who ?? e.who; fit(w, o.text, 160); } }
  if (s.type === 'chat') o.messages = s.messages.map((m) => { const t = text(w, m.text); fit(w, t, 80); return {...m, text: t}; });
  return o;
});
const len = total(scenes) / 60, [lo, hi] = {showcase: [20, 60], review: [40, 120], social: [10, 35]}[board.style] ?? [0, 999];
if (len < lo || len > hi) notes.push(`${len}s is outside the usual ${lo} to ${hi}s for ${board.style}`);
if (!board.confirmed) notes.push('The user has not confirmed the numbers and claims yet: final render is locked.');
if (L.sample) notes.push('Sample data: the video carries a "Sample data" mark.');
notes.forEach((x) => console.log(`! ${x}`));
if (errors.length) { console.error(`\n${errors.length} problem(s):\n- ${errors.join('\n- ')}`); process.exit(1); }
fs.writeFileSync('src/video.json', JSON.stringify({style: board.style, format: board.format, lang: board.lang ?? 'en', handle: board.handle ?? '', name: board.name ?? '', confirmed: !!board.confirmed, sample: L.sample, series, scenes}));
console.log(`ok: ${scenes.length} scenes, ${len}s, ${board.style} ${board.format}`);
