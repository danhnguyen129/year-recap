// node scripts/render.js stills [seconds...] | check | preview | draft | final
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import {FPS, cues, frames, hookCues, starts, terminalCues} from '../src/timing.js';
const [mode = 'stills', ...rest] = process.argv.slice(2), v = JSON.parse(fs.readFileSync('src/video.json', 'utf8'));
if (mode === 'final' && !v.confirmed) { console.error('Locked: the user has not confirmed the storyboard. Set "confirmed": true after they do, then run build again.'); process.exit(1); }
// Pinned so a render looks the same next year. Usage reporting is off: these films are about someone's work.
const env = {...process.env, HYPERFRAMES_NO_TELEMETRY: '1', DO_NOT_TRACK: '1'};
const hf = (...a) => spawnSync('npx', ['--yes', 'hyperframes@0.10.71', ...a], {stdio: 'inherit', env, shell: process.platform === 'win32'}).status ?? 1;
fs.mkdirSync('out', {recursive: true});
let status = 0;
if (mode === 'stills') {
  const begin = starts(v.scenes), picked = rest.map(Number).filter(Number.isFinite), last = v.scenes.length - 1;
  const at = picked.length ? picked : v.scenes.flatMap((s, i) => { const mid = s.type === 'terminal' ? terminalCues(s).log[1] ?? 150 : s.type === 'hook' ? hookCues(s)[0].end - 4 : (cues(s)[1] ?? 60) + 14; return [begin[i] + mid, begin[i] + frames(s) - (i === last ? 45 : 6)].map((f) => +(f / FPS).toFixed(3)); });
  status = hf('snapshot', '.', '--at', [...new Set(at)].join(','), '--no-end', '--output', 'out/stills');
} else if (mode === 'check') status = hf('check', '.');
else if (mode === 'preview') status = hf('preview', '.');
else {
  const out = `out/${v.style}-${v.format.replace(':', 'x')}${mode === 'draft' ? '-draft' : ''}.mp4`;
  status = hf('render', '.', '--fps', mode === 'draft' ? '30' : String(FPS), '--quality', mode === 'draft' ? 'draft' : 'looks', '--output', out);
  if (!status) console.log(`${out}, ${Math.round(starts(v.scenes).at(-1) + frames(v.scenes.at(-1)))} frames at 60 fps when final`);
}
process.exit(status);
