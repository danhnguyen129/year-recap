// Synthesises public/soundtrack.wav from src/video.json. Original music, so there is nothing to license.
import fs from 'node:fs';
import {FPS, cues, hookCues, starts, terminalCues, total} from '../src/timing.js';
const video = JSON.parse(fs.readFileSync('src/video.json', 'utf8')), S = video.scenes, begin = starts(S);
const MOOD = {
  showcase: {chords: [[57, 60, 64, 67, 71], [53, 57, 60, 64, 67], [48, 55, 60, 64, 71], [55, 59, 62, 64, 69]], arp: 8, pluck: 0.055, kick: 0.3, hat: 0.035, clap: 0, swell: 1, cue: 1, rms: 0.16},
  review: {chords: [[48, 55, 60, 64, 67], [53, 57, 60, 65, 69], [57, 60, 64, 69, 72], [55, 59, 62, 67, 71]], arp: 2, pluck: 0.045, kick: 0, hat: 0, clap: 0, swell: 0, cue: 0.5, rms: 0.075},
  social: {chords: [[48, 55, 60, 64, 67], [55, 59, 62, 67, 71], [57, 60, 64, 69, 72], [53, 57, 60, 65, 69]], arp: 8, pluck: 0.05, kick: 0.42, hat: 0.06, clap: 0.2, bass: 0.17, swell: 0.7, cue: 1.3, rms: 0.17},
}[video.style];
const SR = 48000, N = Math.round((total(S) / FPS) * SR), L = new Float32Array(N), R = new Float32Array(N);
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const hz = (m) => 440 * 2 ** ((m - 69) / 12), sin = (f, t) => Math.sin(2 * Math.PI * f * t), sec = (f) => f / FPS;
const voice = (t0, dur, pan, fn) => { const s = Math.max(0, Math.round(t0 * SR)), a = Math.cos(((pan + 1) * Math.PI) / 4), b = Math.sin(((pan + 1) * Math.PI) / 4); for (let i = 0; i < dur * SR && s + i < N; i++) { const v = fn(i / SR); L[s + i] += v * a; R[s + i] += v * b; } };
const pluck = (t0, m, g, pan = 0) => { const f = hz(m); for (const [d, k] of [[0, 1], [0.375, 0.32], [0.75, 0.12]]) voice(t0 + d, 1.2, d ? -pan : pan, (t) => g * k * Math.min(1, t * 300) * Math.exp(-t * 5) * (sin(f, t) + 0.35 * sin(2 * f, t) * Math.exp(-t * 9) + 0.12 * sin(4 * f, t) * Math.exp(-t * 20))); };
const click = (t0, g) => { let lp = 0; voice(t0, 0.04, rnd() * 0.3, (t) => { lp += 0.35 * (rnd() - lp); return g * (lp * Math.exp(-t * 220) + 0.4 * sin(190, t) * Math.exp(-t * 130)); }); };
const kick = (t0, g) => voice(t0, 0.35, 0, (t) => g * Math.min(1, t * 900) * Math.sin(2 * Math.PI * (48 * t + 3.2 * (1 - Math.exp(-t * 32)))) * Math.exp(-t * 11));
const noise = (t0, g, decay, pan) => { let p = 0; voice(t0, 0.2, pan, (t) => { const x = rnd(), y = x - p; p = x; return g * y * Math.exp(-t * decay); }); };
const swell = (t1, g) => { let lp = 0; voice(t1 - 0.8, 1.1, 0, (t) => { const e = t < 0.8 ? (t / 0.8) ** 3 : Math.exp(-(t - 0.8) * 14); lp += (0.02 + 0.2 * e) * (rnd() - lp); return 0.16 * g * e * lp; }); };
const bars = Math.ceil(total(S) / 120), firstBar = Math.round((begin[1] ?? 0) / 120), lastBar = Math.round(begin[S.length - 1] / 120);
for (let b = 0; b < bars; b++) {
  const c = MOOD.chords[b % 4], t0 = b * 2, on = b >= firstBar && b < lastBar;
  c.forEach((m, i) => [-0.08, 0.08].forEach((d) => voice(t0, 3, (i - 2) * 0.3, (t) => 0.022 * Math.min(1, t / 0.6) * Math.min(1, 3 - t) * (sin(hz(m + d), t) + 0.25 * sin(2 * hz(m + d), t)))));
  voice(t0, 2.05, 0, (t) => (on ? 0.13 : 0.07) * Math.min(1, t * 30) * Math.min(1, (2.05 - t) * 12) * sin(hz(c[0] - (c[0] < 50 ? 12 : 24)), t));
  if (b >= firstBar) for (let i = 0; i < MOOD.arp; i++) pluck(t0 + (i * 2) / MOOD.arp, c[[0, 2, 4, 1, 3, 2, 4, 3][i]] + 12, MOOD.pluck * (on ? 1 : 0.65), i % 2 ? 0.5 : -0.5);
  // Bouncy off-beat bass, with a push into the next bar.
  if (on && MOOD.bass) for (const [k, up] of [[0.25, 0], [0.75, 12], [1.25, 0], [1.5, 7], [1.75, 12]]) { const h = hz(c[0] - (c[0] < 50 ? 12 : 24) + up); voice(t0 + k, 0.24, 0, (t) => MOOD.bass * Math.min(1, t * 200) * Math.exp(-t * 9) * Math.tanh(2.2 * (sin(h, t) + 0.5 * sin(2 * h, t) + 0.25 * sin(3 * h, t)))); }
  if (on) for (let i = 0; i < 4; i++) { if (MOOD.kick) kick(t0 + i * 0.5, MOOD.kick); if (MOOD.hat) noise(t0 + i * 0.5 + 0.25, MOOD.hat, 90, 0.25); if (MOOD.clap && i % 2) noise(t0 + i * 0.5, MOOD.clap, 28, 0); }
}
const UP = [72, 74, 76, 79, 81, 84, 86, 88];
S.forEach((s, n) => {
  if (n && MOOD.swell) swell(sec(begin[n]) + 0.2, MOOD.swell);
  if (s.type === 'terminal') { const c = terminalCues(s); [...s.prompt].forEach((_, i) => click(sec(begin[n] + c.type + i * c.step), 0.35 + 0.1 * rnd())); click(sec(begin[n] + c.submit), 0.6); c.log.forEach((f, i) => pluck(sec(begin[n] + f + 18), UP[i % 8], 0.06 * MOOD.cue)); [76, 79, 84].forEach((m) => pluck(sec(begin[n] + c.answer), m, 0.06 * MOOD.cue)); }
  else if (s.type === 'hook') hookCues(s).forEach((l, i) => s.lines[i].text.split(' ').forEach((_, k) => { const t = sec(begin[n] + l.start + k * l.step); click(t, 0.7); pluck(t, UP[(k + i * 2) % 8] - 12, 0.05 * MOOD.cue); }));
  else if (s.type === 'aura') cues(s).forEach((f, i) => (s.items[i].points > 0 ? [0, 0.07, 0.14] : [0.14, 0.07, 0]).forEach((d, k) => pluck(sec(begin[n] + f) + k * 0.07, s.items[i].points > 0 ? UP[k * 2] : 64 - k * 3, 0.07 * MOOD.cue)));
  else if (s.type === 'receipts') cues(s).forEach((f) => { noise(sec(begin[n] + f), 0.16, 34, 0); kick(sec(begin[n] + f), 0.2); });
  else if (s.type === 'card') [72, 76, 79, 84, 88].forEach((m, i) => pluck(sec(begin[n] + 30) + i * 0.06, m, 0.06 * MOOD.cue));
  else if (s.type === 'impact') [72, 76, 79, 84].forEach((m) => pluck(sec(begin[n] + 60), m, 0.05 * MOOD.cue));
  else if (s.type !== 'title') cues(s).forEach((f, i) => pluck(sec(begin[n] + f), UP[i % 8], 0.05 * MOOD.cue, 0.3));
});
let pk = 0; const fade = (i) => Math.max(0, Math.min(1, i / (0.3 * SR), (N - i) / (1.6 * SR)));
for (let i = 0; i < N; i++) { L[i] = Math.tanh(L[i] * fade(i) * 1.4); R[i] = Math.tanh(R[i] * fade(i) * 1.4); pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); }
// Set loudness by style, not by peak: a review should sit under conversation, a social clip should not.
let sq = 0; for (let i = 0; i < N; i++) sq += (L[i] ** 2 + R[i] ** 2) / 2;
const g = Math.min(0.84 / pk, MOOD.rms / Math.sqrt(sq / N)) * 32767, w = Buffer.alloc(44 + N * 4);
w.write('RIFF', 0); w.writeUInt32LE(36 + N * 4, 4); w.write('WAVEfmt ', 8); w.writeUInt32LE(16, 16); w.writeUInt16LE(1, 20); w.writeUInt16LE(2, 22); w.writeUInt32LE(SR, 24); w.writeUInt32LE(SR * 4, 28); w.writeUInt16LE(4, 32); w.writeUInt16LE(16, 34); w.write('data', 36); w.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { w.writeInt16LE(Math.round(L[i] * g), 44 + i * 4); w.writeInt16LE(Math.round(R[i] * g), 46 + i * 4); }
fs.writeFileSync('public/soundtrack.wav', w); console.log(`soundtrack ${N / SR}s (${video.style})`);
