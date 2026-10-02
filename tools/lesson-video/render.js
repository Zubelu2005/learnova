// Turns one of the animation pages in this folder into an MP4.
//
//   node tools/lesson-video/render.js intro.html 5 out.mp4 "Chemistry" "Oxidation numbers"
//   node tools/lesson-video/render.js oxidation-numbers.html 57 out.mp4
//
// Each page has a render(t) function that draws the picture for time t, so
// the script steps through the video one frame at a time, takes a picture
// of each frame, and joins the pictures with ffmpeg.
//
// Needs Playwright (npm install --no-save playwright) and ffmpeg. Neither is
// part of the app: this is only for making videos.

const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { chromium } = require('playwright');

const [page, seconds, out, subject, title, dot] = process.argv.slice(2);
if (!page || !seconds || !out) {
  console.error('Usage: node render.js <page.html> <seconds> <out.mp4> [subject] [title] [dot colour]');
  process.exit(1);
}
const FPS = 30;

(async () => {
  const frames = fs.mkdtempSync(path.join(os.tmpdir(), 'learnova-frames-'));
  const browser = await chromium.launch();
  const tab = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
  const query = new URLSearchParams({ still: '1' });
  if (subject) query.set('subject', subject);
  if (title) query.set('title', title);
  if (dot) query.set('dot', dot);
  await tab.goto(`file://${path.join(__dirname, page)}?${query}`);
  await tab.evaluate(() => window.prepare());
  const total = Math.round(FPS * Number(seconds));
  for (let i = 0; i < total; i++) {
    await tab.evaluate((t) => window.render(t), i / FPS);
    await tab.screenshot({ path: path.join(frames, `f${String(i).padStart(5, '0')}.png`) });
  }
  await browser.close();
  // H.264 "main" plays on old Android phones; faststart lets it begin before it has fully loaded.
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(frames, 'f%05d.png'),
    '-c:v', 'libx264', '-profile:v', 'main', '-level', '3.1', '-pix_fmt', 'yuv420p', '-preset', 'veryslow', '-tune', 'animation',
    '-crf', '27', '-g', '90', '-movflags', '+faststart', out]);
  fs.rmSync(frames, { recursive: true, force: true });
  console.log(`Wrote ${out}: ${total} frames, ${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
