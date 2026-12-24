# هندسة ميكانيكية بالفيديو

30 فيديو ثلاثي الأبعاد باللغة العربية، للسنة الثالثة ثانوي تقني رياضي. كل فيديو مدته حوالي دقيقة: شرح بسيط بالصوت والكتابة، ثم سؤال للمراجعة.

للمشاهدة بدون إنترنت: حمّل المجلد `videos` ثم افتح `videos/index.html`.

<!-- list -->
<!-- end -->

## Rebuilding the videos

The videos are drawn frame by frame with Three.js in headless Chromium, spoken by a local Arabic voice and encoded with ffmpeg. Everything a lesson says, shows and asks is in `src/lessons/*.js`.

```sh
cd src
npm install                                   # three.js and the fonts; Playwright with Chromium must be available
pip install piper-tts numpy
node texts.mjs                                # lesson texts -> build/texts.json
python voice.py path/to/ar_JO-kareem-medium.onnx     # narration and timing -> build/audio
node render.mjs shots 1 2 3                   # still pictures, to check a lesson quickly
node render.mjs video 1 2 3                   # -> ../videos (run several processes side by side to go faster)
node gallery.mjs                              # posters, gallery page and the table above
```

`src/kit.js` holds the 3D parts (shafts, bearings, gears, springs, belts, arrows), `src/player.js` the screen layout.

The narration is a synthetic voice: the Piper model `ar_JO-kareem-medium`. Check that model's own licence before any commercial use.
