# Troubleshooting

| Symptom | Cause and fix |
|---|---|
| "Waiting for root component to load" timeout | On some macOS versions Remotion's headless shell never fires `requestAnimationFrame`. `render.js` already prefers installed Chrome, so install Google Chrome |
| Colours look washed out or tinted in Slack or QuickTime | The file is not bt709. `render.js` sets it; keep `colorSpace: 'bt709'` when rendering another way. Do not convert afterwards with a single ffmpeg `scale`: it tints dark areas |
| Render takes many minutes | Expected: about five minutes for 44 seconds at 1080p60. Use `npm run draft` for a quick look and `stills` while designing |
| `esbuild` install script blocked | npm's script approval. Rendering has worked without it; approve it only if bundling fails |
| Vietnamese accents look wrong | A replacement font without the `vietnamese` subset. All built-in fonts have it |
| Series colours changed | The built-in sets were checked for colour-blind separation. Check new ones before use, and always keep text labels |
| Own music | Replace `public/soundtrack.wav` after running `audio`. The user needs the rights to it |
| Cannot install packages at all | Use a hosted video or motion tool if one is connected, but keep steps 1 to 3 the same |
