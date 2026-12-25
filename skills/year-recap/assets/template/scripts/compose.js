// src/video.json -> index.html + assets/film.js for HyperFrames
import {build} from 'esbuild';
import fs from 'node:fs';
import {SIZE, total} from '../src/timing.js';
const v = JSON.parse(fs.readFileSync('src/video.json', 'utf8')), [w, h] = SIZE[v.format], len = total(v.scenes) / 60;
await build({entryPoints: ['src/main.tsx'], bundle: true, minify: true, outfile: 'assets/film.js', jsx: 'automatic', target: 'es2022', define: {'process.env.NODE_ENV': '"production"', 'Math.random': 'steady'}, logLevel: 'warning',
  // React only uses Math.random for private key names; pinned so every build is identical.
  banner: {js: 'const steady=()=>0.5;'},});
const use = {showcase: [['geist', [400, 500, 600]], ['geist-mono', [400, 500]]], review: [['be-vietnam-pro', [400, 500, 600]]], social: [['be-vietnam-pro', [600, 700, 900]], ['baloo-2', [500, 600, 700]]]}[v.style];
let faces = ''; fs.mkdirSync('assets/fonts', {recursive: true});
for (const [pkg, weights] of use) for (const wt of weights) {
  const css = fs.readFileSync(`node_modules/@fontsource/${pkg}/${wt}.css`, 'utf8');
  for (const block of css.match(/@font-face\s*{[^}]+}/g)) {
    const file = /files\/([\w-]+\.woff2)/.exec(block)?.[1]; if (!file || !/-(latin|latin-ext|vietnamese|symbols2)-/.test(file)) continue;
    fs.copyFileSync(`node_modules/@fontsource/${pkg}/files/${file}`, `assets/fonts/${file}`);
    faces += block.replace(/src:[^;]+;/, `src: url("assets/fonts/${file}") format("woff2");`).replace(/font-display:[^;]+;/, 'font-display: block;') + '\n';
  }
}
fs.copyFileSync('public/noise.png', 'assets/noise.png'); fs.copyFileSync('public/soundtrack.wav', 'assets/soundtrack.wav'); fs.copyFileSync('node_modules/gsap/dist/gsap.min.js', 'assets/gsap.min.js');
fs.writeFileSync('index.html', `<!doctype html>
<html lang="${v.lang}"><head><meta charset="UTF-8"><meta name="viewport" content="width=${w}, height=${h}"><title>Year recap</title>
<style>
${faces}*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${w}px;height:${h}px;overflow:hidden}
#root{position:relative;width:${w}px;height:${h}px;overflow:hidden}
#film{position:absolute;inset:0}
</style></head>
<body><div id="root" data-composition-id="main" data-start="0" data-duration="${len}" data-width="${w}" data-height="${h}">
<div id="film" class="clip" data-start="0" data-duration="${len}" data-track-index="0"></div>
<audio id="music" src="assets/soundtrack.wav" data-start="0" data-duration="${len}" data-track-index="1" data-volume="1"></audio>
</div>
<script src="assets/gsap.min.js"></script><script src="assets/film.js"></script>
<script>
// Scenes draw themselves on hf-seek; this timeline declares the length to HyperFrames.
const tl = gsap.timeline({paused: true}); tl.to({}, {duration: ${len}}, 0);
window.__timelines = window.__timelines || {}; window.__timelines["main"] = tl;
</script></body></html>
`);
console.log(`index.html ${w}x${h}, ${len}s, film.js ${(fs.statSync('assets/film.js').size / 1024).toFixed(0)} kB`);
