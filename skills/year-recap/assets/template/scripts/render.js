// node scripts/render.js stills | draft | final     Extra numbers after "stills" pick frames.
import {bundle} from '@remotion/bundler';
import {ensureBrowser, getCompositions, openBrowser, renderMedia, renderStill} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {cues, frames, hookCues, starts, terminalCues} from '../src/timing.js';
const [mode = 'stills', ...rest] = process.argv.slice(2), video = JSON.parse(fs.readFileSync('src/video.json', 'utf8'));
if (mode === 'final' && !video.confirmed) { console.error('Locked: the user has not confirmed the storyboard. Set "confirmed": true after they do, then run build again.'); process.exit(1); }
fs.mkdirSync('out', {recursive: true});
const serveUrl = path.resolve('out/bundle'); fs.rmSync(serveUrl, {recursive: true, force: true});
await bundle({entryPoint: path.resolve('src/index.tsx'), outDir: serveUrl});

// Remotion's headless shell can load the page yet never run requestAnimationFrame on some macOS
// versions, which shows up as a "Waiting for root component" timeout. Probe it, then fall back to Chrome.
const installed = ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].filter((p) => fs.existsSync(p));
let chrome, composition;
for (const c of [...installed.map((p) => ({browserExecutable: p, chromeMode: 'chrome-for-testing'})), {}]) {
  try { if (!c.browserExecutable) await ensureBrowser(); composition = (await getCompositions(serveUrl, {...c, timeoutInMilliseconds: 15000, logLevel: 'error'}))[0]; chrome = c; break; }
  catch (e) { console.log(`! ${c.browserExecutable ?? 'headless shell'} failed: ${e.message.slice(0, 120)}`); }
}
if (!composition) { console.error('No working browser. Install Google Chrome and retry.'); process.exit(1); }
console.log(`browser: ${chrome.browserExecutable ?? 'headless shell'}`);

if (mode === 'stills') {
  fs.rmSync('out/stills', {recursive: true, force: true});
  const begin = starts(video.scenes), picked = rest.map(Number).filter(Number.isFinite);
  const list = picked.length ? picked : video.scenes.flatMap((s, i) => [begin[i] + (s.type === 'terminal' ? terminalCues(s).log[1] ?? 150 : s.type === 'hook' ? hookCues(s)[0].end - 4 : (cues(s)[1] ?? 60) + 14), begin[i] + frames(s) - (i === video.scenes.length - 1 ? 45 : 6)]);
  const puppeteerInstance = await openBrowser('chrome', chrome), queue = [...new Set(list)];
  await Promise.all([1, 2, 3, 4].map(async () => { for (let f; (f = queue.shift()) !== undefined;) await renderStill({serveUrl, composition, frame: f, imageFormat: 'jpeg', jpegQuality: 88, output: `out/stills/${String(f).padStart(5, '0')}.jpg`, puppeteerInstance, ...chrome}); }));
  await puppeteerInstance.close({silent: true});
  try { const cols = composition.width > composition.height ? 2 : 6; execFileSync('ffmpeg', ['-v', 'error', '-y', '-pattern_type', 'glob', '-i', 'out/stills/*.jpg', '-vf', `scale=${cols === 2 ? 960 : 400}:-1,tile=${cols}x${Math.ceil(new Set(list).size / cols)}:padding=8`, '-frames:v', '1', 'out/sheet.png']); console.log('out/sheet.png'); }
  catch { console.log('out/stills/*.jpg (no ffmpeg, so no contact sheet)'); }
} else {
  const outputLocation = `out/${video.style}-${video.format.replace(':', 'x')}${mode === 'draft' ? '-draft' : ''}.mp4`;
  // bt709 matters: the default is full-range bt601, which Slack, QuickTime and Facebook can show with shifted colours.
  await renderMedia({serveUrl, composition, codec: 'h264', colorSpace: 'bt709', imageFormat: 'jpeg', jpegQuality: 95, crf: mode === 'draft' ? 26 : 16, scale: mode === 'draft' ? 0.5 : 1, concurrency: Math.max(1, Math.floor(os.cpus().length * 0.6)), outputLocation, logLevel: 'error', ...chrome});
  console.log(`${outputLocation}  ${(fs.statSync(outputLocation).size / 1e6).toFixed(1)} MB, ${composition.durationInFrames} frames expected`);
}
process.exit(0);
