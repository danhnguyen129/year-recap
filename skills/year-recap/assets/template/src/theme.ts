import {createContext, useContext} from 'react';
import {loadFont as geist} from '@remotion/google-fonts/Geist';
import {loadFont as geistMono} from '@remotion/google-fonts/GeistMono';
import {loadFont as beVietnam} from '@remotion/google-fonts/BeVietnamPro';
import {loadFont as baloo} from '@remotion/google-fonts/Baloo2';
import {Easing, interpolate, useVideoConfig} from 'remotion';
import {video} from './video';

const o = {weights: ['400', '500', '600'] as ('400' | '500' | '600')[], subsets: ['latin', 'latin-ext', 'vietnamese'] as ('latin' | 'latin-ext' | 'vietnamese')[]};
const out = Easing.bezier(0.16, 1, 0.3, 1), bounce = Easing.bezier(0.34, 1.5, 0.64, 1);

// Series colours pass a colour-blind separation check on their surface. If you change one, re-check all three.
const THEMES = {
  showcase: () => ({
    bg: ['#141312'], ink: '#F4EFE8', mid: '#B5ADA2', dim: '#8A8278', line: '#34302C', panel: '#1C1A18', accent: '#D9734F',
    series: ['#D9734F', '#6F86E8', '#2FA37C'], ramp: ['#24211E', '#5A3427', '#8C4A34', '#B96042', '#EE8660'],
    sans: geist('normal', o).fontFamily, mono: geistMono('normal', {weights: ['400', '500'], subsets: o.subsets}).fontFamily,
    display: geist('normal', o).fontFamily, ease: out, glow: true, card: false, tracking: -0.04, confetti: false,
  }),
  review: () => ({
    bg: ['#FFFFFF'], ink: '#131A26', mid: '#4C5668', dim: '#6B7588', line: '#DCE1E9', panel: '#F5F7FA', accent: '#2563C9',
    series: ['#2563C9', '#D9622B', '#0E8F78'], ramp: ['#EDF0F5', '#BFD3F2', '#86ABE6', '#4C82D8', '#1C4E9F'],
    sans: beVietnam('normal', o).fontFamily, mono: beVietnam('normal', o).fontFamily,
    display: beVietnam('normal', o).fontFamily, ease: out, glow: false, card: false, tracking: -0.03, confetti: false,
  }),
  social: () => ({
    bg: ['#FFD23F', '#9BE1FF', '#FFB3CF', '#B9F0A8'], ink: '#1B1530', mid: '#443C5C', dim: '#5C5474', line: '#E4E0EE', panel: '#FFFFFF', accent: '#E0457B',
    series: ['#E0457B', '#2F6FE0', '#C98500'], ramp: ['#F1EEF6', '#FBC4D6', '#F48FB1', '#E0457B', '#A3265A'],
    sans: baloo('normal', {weights: ['500', '600', '700'], subsets: o.subsets}).fontFamily, mono: baloo('normal', {weights: ['500'], subsets: o.subsets}).fontFamily,
    display: beVietnam('normal', {weights: ['600', '700', '900'], subsets: o.subsets}).fontFamily, ease: bounce, glow: false, card: true, tracking: -0.02, confetti: true,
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

/** Content box. Vertical video keeps clear of the caption and buttons that apps draw over it. */
export const useBox = () => {
  const {width, height} = useVideoConfig();
  const tall = height > width, square = height === width;
  const pad = tall ? {x: 90, top: 210, bottom: 370} : square ? {x: 80, top: 80, bottom: 80} : {x: 120, top: 90, bottom: 90};
  return {width, height, wide: width > height, tall, square, pad, w: width - 2 * pad.x, h: height - pad.top - pad.bottom};
};
