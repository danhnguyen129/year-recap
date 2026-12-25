# Troubleshooting

How it fits together: `build.js` checks the storyboard against the ledger and writes `src/video.json`; `audio.js` makes the music; `compose.js` bundles the scenes into `index.html`; HyperFrames renders that page frame by frame.

| Symptom | Cause and fix |
|---|---|
| Something about the machine | `npx hyperframes@0.10.71 doctor` lists what is missing, usually FFmpeg |
| A change does not show | Run `npm run build` again. `index.html`, `assets/` and `src/video.json` are generated, so do not edit them |
| `esbuild` install script blocked | npm's script approval. Bundling has worked without it; approve it only if `build` fails |
| Text blank or in the wrong font | A font family that `compose.js` does not bundle. Add its `@fontsource` package there and in `package.json` |
| Vietnamese accents look wrong | A replacement font without the `vietnamese` subset. All built-in fonts have it |
| An element jumps between frames | It depends on something other than the frame. Use `useCurrentFrame()` and `random(seed)` |
| `outside_safe_zone` | The apps draw over that spot. Decoration can be marked `data-layout-allow-safe-zone`; words and numbers should move |
| Series colours changed | The built-in sets were checked for colour-blind separation. Check new ones before use, and always keep text labels |
| Own music | Run `build`, replace `public/soundtrack.wav`, then run `node scripts/compose.js`. The user needs the rights to it |
| Cannot install packages at all | Use a hosted video or motion tool if one is connected, but keep steps 1 to 3 the same |
