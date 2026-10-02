# Lesson videos made from code

These pages are animations drawn with code. `render.js` turns one into an MP4.
They are silent: all the teaching is in the text on screen.

| File | What it is |
| --- | --- |
| `intro.html` | The 5-second Learnova opening. It ends on a lesson's subject and title, which are passed in, so one page makes the intro for every video. |
| `oxidation-numbers.html` | The sample lesson in the app (57 seconds): the intro, the five rules and two worked examples. |
| `render.js` | Makes the MP4. Needs Playwright and ffmpeg, which are not part of the app. |

```bash
npm install --no-save playwright
node tools/lesson-video/render.js intro.html 5 intro.mp4 "Chemistry" "Gas laws"
node tools/lesson-video/render.js oxidation-numbers.html 57 assets/lessons/oxidation-numbers.mp4
```

Open either page in a browser to watch it play on a loop.

To make a new lesson, copy `oxidation-numbers.html`, change the scenes
(`<div class="scene" data-start data-end>`, with `data-at` on each part to
say when it appears), set `DURATION`, and render it. Keep the text large:
on a phone the video is only about 350 pixels wide.
