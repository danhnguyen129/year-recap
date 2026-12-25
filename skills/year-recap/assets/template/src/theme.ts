import {createContext, useContext} from 'react';
import {Easing, interpolate, useVideoConfig} from './engine';
import {video} from './video';

// Font files are bundled per style by scripts/compose.js. All include Vietnamese.
const GEIST = '"Geist", sans-serif', GEIST_MONO = '"Geist Mono", monospace', BE_VIETNAM = '"Be Vietnam Pro", sans-serif', BALOO = '"Baloo 2", sans-serif';
const out = Easing.bezier(0.16, 1, 0.3, 1), bounce = Easing.bezier(0.34, 1.5, 0.64, 1);

// Series colours pass a colour-blind separation check on their surface. If you change one, re-check all three.
const THEMES = {
  showcase: () => ({
    bg: ['#141312'], ink: '#F4EFE8', mid: '#B5ADA2', dim: '#8A8278', line: '#34302C', panel: '#1C1A18', accent: '#D9734F',
    series: ['#D9734F', '#6F86E8', '#2FA37C'], ramp: ['#24211E', '#5A3427', '#8C4A34', '#B96042', '#EE8660'],
    sans: GEIST, mono: GEIST_MONO,
    display: GEIST, ease: out, glow: true, card: false, tracking: -0.04, confetti: false,
  }),
  review: () => ({
    bg: ['#FFFFFF'], ink: '#131A26', mid: '#4C5668', dim: '#6B7588', line: '#DCE1E9', panel: '#F5F7FA', accent: '#2563C9',
    series: ['#2563C9', '#D9622B', '#0E8F78'], ramp: ['#EDF0F5', '#BFD3F2', '#86ABE6', '#4C82D8', '#1C4E9F'],
    sans: BE_VIETNAM, mono: BE_VIETNAM,
    display: BE_VIETNAM, ease: out, glow: false, card: false, tracking: -0.03, confetti: false,
  }),
  social: () => ({
    bg: ['#FFD23F', '#9BE1FF', '#FFB3CF', '#B9F0A8'], ink: '#1B1530', mid: '#443C5C', dim: '#5C5474', line: '#E4E0EE', panel: '#FFFFFF', accent: '#E0457B',
    series: ['#E0457B', '#2F6FE0', '#C98500'], ramp: ['#F1EEF6', '#FBC4D6', '#F48FB1', '#E0457B', '#A3265A'],
    sans: BALOO, mono: BALOO,
    display: BE_VIETNAM, ease: bounce, glow: false, card: true, tracking: -0.02, confetti: true,
  }),
};
export const T = THEMES[video.style]();
export const SceneIndex = createContext(0);
export const useBg = () => T.bg[useContext(SceneIndex) % T.bg.length];

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
/** 0 to 1 with a soft landing. Never overshoots: use for opacity, widths and counters. */
export const rise = (f: number, at: number, dur = 36) => interpolate(f, [at, at + dur], [0, 1], {...clamp, easing: out});
/** Like rise, but bounces in the social style: use for position and scale. */
export const pop = (f: number, at: number, dur = 36) => interpolate(f, [at, at + dur], [0, 1], {...clamp, easing: T.ease});
export const glide = (f: number, at: number, dur: number) => interpolate(f, [at, at + dur], [0, 1], {...clamp, easing: Easing.bezier(0.65, 0, 0.35, 1)});
export const line = (f: number, at: number, dur: number) => interpolate(f, [at, at + dur], [0, 1], clamp);

const LOCALE = video.lang === 'vi' ? 'vi-VN' : 'en-US';
export const num = (n: number, decimals = 0) => n.toLocaleString(LOCALE, {minimumFractionDigits: decimals, maximumFractionDigits: decimals});
export const date = (ms: number, opts: Intl.DateTimeFormatOptions) => new Date(ms).toLocaleDateString(video.lang === 'vi' ? 'vi-VN' : 'en-GB', {...opts, timeZone: 'UTC'});

/** Content box. Vertical video stays inside the area TikTok, Reels and Shorts all leave clear. */
export const useBox = () => {
  const {width, height} = useVideoConfig();
  const tall = height > width, square = height === width;
  const pad = tall ? {left: 120, right: 192, top: 288, bottom: 672} : square ? {left: 80, right: 80, top: 80, bottom: 80} : {left: 120, right: 120, top: 90, bottom: 90};
  return {width, height, wide: width > height, tall, square, pad, w: width - pad.left - pad.right, h: height - pad.top - pad.bottom};
};
