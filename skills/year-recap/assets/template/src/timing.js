// Shared by the scenes, the soundtrack and the storyboard check, so picture and sound cannot drift.
// 60 fps at 120 BPM: a beat is 30 frames, a bar 120. Give scenes even seconds and cuts land on bars.
export const FPS = 60;
export const OVERLAP = 30;
export const SIZE = {'16:9': [1920, 1080], '9:16': [1080, 1920], '1:1': [1080, 1080]};
/** @param {{seconds: number}} s */
export const frames = (s) => Math.round(s.seconds * FPS);
/** @param {{seconds: number}[]} scenes @returns {number[]} */
export const starts = (scenes) => { let t = 0; return scenes.map((s) => { const at = t; t += frames(s); return at; }); };
/** @param {{seconds: number}[]} scenes @returns {number} */
export const total = (scenes) => scenes.reduce((a, s) => a + frames(s), 0);

/** Frames, relative to the scene, at which each item appears.
 * @param {any} s @returns {number[]} */
export const cues = (s) => {
  if (s.type === 'receipts') { // one card per beat or more, always on a half beat
    const step = Math.max(45, Math.floor(frames(s) / (s.items.length + 0.6) / 15) * 15);
    return s.items.map((/** @type {any} */ _, /** @type {number} */ i) => i * step);
  }
  if (s.type === 'bill' || s.type === 'aura') return s.items.map((/** @type {any} */ _, /** @type {number} */ i) => 30 + i * (s.type === 'bill' ? 30 : 45));
  if (s.type === 'trend' || s.type === 'cta') return [];
  const list = s.items ?? s.messages ?? s.stats ?? [];
  const first = s.type === 'chat' ? 20 : s.type === 'outro' ? 20 : 60;
  const room = frames(s) - first - 110;
  const step = Math.max(12, Math.min(s.type === 'chat' ? 75 : 45, room / Math.max(1, list.length)));
  return list.map((/** @type {any} */ _, /** @type {number} */ i) => Math.round(first + i * step));
};
/** @param {any} s @returns {{type: number, step: number, submit: number, log: number[], answer: number, end: number}} */
export const terminalCues = (s) => {
  const type = 50, step = 3, submit = type + s.prompt.length * step + 12;
  const log = s.steps.map((/** @type {any} */ _, /** @type {number} */ i) => submit + 18 + i * 32);
  const answer = submit + 18 + s.steps.length * 32 + 30;
  return {type, step, submit, log, answer, end: answer + 130};
};
/** Word timing for a hook: each line owns the screen, a word every quarter second, then a beat to read.
 * @param {{lines: {text: string}[]}} s @returns {{start: number, step: number, end: number}[]} */
export const hookCues = (s) => {
  let t = 4; const step = 15;
  return s.lines.map((l) => { const start = t, n = l.text.split(' ').length; t = Math.ceil((start + n * step + 30) / 15) * 15; return {start, step, end: t}; });
};
