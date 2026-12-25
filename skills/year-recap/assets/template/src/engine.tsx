// Drawing primitives for the scenes. HyperFrames owns the clock; everything here depends on the frame alone.
import {createContext, useContext} from 'react';
import type React from 'react';
export const Frame = createContext(0);
export const Size = createContext({width: 1920, height: 1080, fps: 60});
export const useCurrentFrame = () => useContext(Frame);
export const useVideoConfig = () => useContext(Size);
export const AbsoluteFill: React.FC<{style?: React.CSSProperties; children?: React.ReactNode}> = ({style, children}) => <div style={{position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'flex', flexDirection: 'column', ...style}}>{children}</div>;
export const staticFile = (f: string) => `assets/${f}`;
export const Easing = {bezier: (a: number, b: number, c: number, d: number) => (x: number) => {
  if (x <= 0) return 0; if (x >= 1) return 1;
  let lo = 0, hi = 1, t = x;
  for (let i = 0; i < 26; i++) { const u = 1 - t, X = 3 * u * u * t * a + 3 * u * t * t * c + t ** 3; if (X < x) lo = t; else hi = t; t = (lo + hi) / 2; }
  const u = 1 - t; return 3 * u * u * t * b + 3 * u * t * t * d + t ** 3;
}};
export const interpolate = (x: number, xs: readonly number[], ys: readonly number[], o: {extrapolateLeft?: string; extrapolateRight?: string; easing?: (t: number) => number} = {}) => {
  const n = xs.length - 1;
  if (x < xs[0] && o.extrapolateLeft === 'clamp') return ys[0];
  if (x > xs[n] && o.extrapolateRight === 'clamp') return ys[n];
  let i = 1; while (i < n && x > xs[i]) i++;
  const t = (x - xs[i - 1]) / (xs[i] - xs[i - 1]);
  return ys[i - 1] + (ys[i] - ys[i - 1]) * (o.easing ? o.easing(t) : t);
};
/** Same seed, same number, on every frame and every machine. */
export const random = (seed: string) => { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = Math.imul(h ^ (h >>> 15), h | 1); h ^= h + Math.imul(h ^ (h >>> 7), h | 61); return ((h ^ (h >>> 14)) >>> 0) / 4294967296; };
/** Dash values that draw the first `p` of an SVG path. */
const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path'), known = new Map<string, number>();
export const evolvePath = (p: number, d: string) => { let l = known.get(d); if (l === undefined) { probe.setAttribute('d', d); known.set(d, (l = probe.getTotalLength())); } return {strokeDasharray: `${l} ${l}`, strokeDashoffset: l * (1 - p)}; };
