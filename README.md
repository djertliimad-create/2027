# هندسة ميكانيكية بالفيديو

30 فيديو ثلاثي الأبعاد باللغة العربية، للسنة الثالثة ثانوي تقني رياضي. كل فيديو مدته حوالي دقيقة: شرح بسيط بالصوت والكتابة، ثم سؤال للمراجعة.

للمشاهدة بدون إنترنت: حمّل المجلد `videos` ثم افتح `videos/index.html`.

<!-- list -->
### إنشاء ميكانيكي

| الرقم | الدرس | Titre | المدة |
|---|---|---|---|
| 1 | [الوصلة المتمحورة](videos/01-liaison-pivot-coussinet.mp4) | Liaison pivot | 1:03 |
| 2 | [مكونات المدحرجة](videos/02-roulement-composants.mp4) | Composants du roulement | 0:59 |
| 3 | [اختيار المدحرجة حسب الجهد](videos/03-roulements-charges.mp4) | Choix du roulement selon la charge | 1:09 |
| 4 | [ظاهرة الدرفلة](videos/04-phenomene-laminage.mp4) | Phénomène de laminage | 1:05 |
| 5 | [تركيب المدحرجات BC](videos/05-montage-roulements-bc.mp4) | Montage des roulements BC (arbre tournant) | 1:12 |
| 6 | [تركيب المدحرجات KB على شكل X](videos/06-montage-roulements-kb-x.mp4) | Montage en X (direct) | 1:09 |
| 7 | [تركيب المدحرجات KB على شكل O](videos/07-montage-roulements-kb-o.mp4) | Montage en O (indirect) | 1:02 |
| 8 | [الخابور والحلقة المرنة](videos/08-encastrement-clavette-circlips.mp4) | Encastrement : clavette + anneau élastique | 1:01 |
| 9 | [الكتامة: الفاصل ذو الشفتين](videos/09-joint-a-levres.mp4) | Joint d'étanchéité à deux lèvres | 1:05 |

### نقل وتحويل الحركة

| الرقم | الدرس | Titre | المدة |
|---|---|---|---|
| 10 | [البكرات والسيور](videos/10-poulies-courroie.mp4) | Poulies et courroies | 1:03 |
| 11 | [المتسننات الأسطوانية: تسنن خارجي](videos/11-engrenage-exterieur.mp4) | Engrenage cylindrique extérieur | 1:03 |
| 12 | [المتسننات الأسطوانية: تسنن داخلي](videos/12-engrenage-interieur.mp4) | Engrenage cylindrique intérieur | 0:56 |
| 13 | [مميزات السن والمودول m](videos/13-module-dent.mp4) | Caractéristiques de la denture | 1:04 |
| 14 | [المتسننات المخروطية](videos/14-engrenage-conique.mp4) | Engrenage conique | 1:09 |
| 15 | [المحرك المخفض](videos/15-motoreducteur.mp4) | Motoréducteur à deux étages | 1:17 |
| 16 | [نظام برغي - صامولة](videos/16-vis-ecrou.mp4) | Système vis-écrou | 1:06 |
| 17 | [نظام ساعد - مدورة](videos/17-bielle-manivelle.mp4) | Système bielle-manivelle | 1:08 |
| 18 | [نظام ترس - شبيكة](videos/18-pignon-cremaillere.mp4) | Système pignon-crémaillère | 0:57 |

### مقاومة المواد

| الرقم | الدرس | Titre | المدة |
|---|---|---|---|
| 19 | [المد (الشد)](videos/19-traction.mp4) | Traction | 1:15 |
| 20 | [الانضغاط](videos/20-compression.mp4) | Compression | 1:00 |
| 21 | [القص البسيط](videos/21-cisaillement.mp4) | Cisaillement simple | 1:03 |
| 22 | [الالتواء البسيط](videos/22-torsion.mp4) | Torsion simple | 1:09 |
| 23 | [الانحناء المستوي البسيط](videos/23-flexion.mp4) | Flexion plane simple | 1:03 |

### الآليات

| الرقم | الدرس | Titre | المدة |
|---|---|---|---|
| 24 | [الدافعة بسيطة المفعول](videos/24-verin-simple-effet.mp4) | Vérin simple effet | 0:58 |
| 25 | [الدافعة مزدوجة المفعول](videos/25-verin-double-effet.mp4) | Vérin double effet | 1:00 |
| 26 | [الموزع 3/2](videos/26-distributeur-3-2.mp4) | Distributeur 3/2 | 1:03 |
| 27 | [الموزع 5/2](videos/27-distributeur-5-2.mp4) | Distributeur 5/2 bistable | 1:05 |

### تحضير الإنتاج

| الرقم | الدرس | Titre | المدة |
|---|---|---|---|
| 28 | [الخراطة](videos/28-tournage.mp4) | Tournage | 0:56 |
| 29 | [التفريز والتثقيب](videos/29-fraisage-percage.mp4) | Fraisage et perçage | 1:00 |
| 30 | [درجات الحرية والوضعية السكونية](videos/30-isostatisme.mp4) | Degrés de liberté et isostatisme | 1:07 |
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
node check.mjs 1 2 3                          # goes through the whole timeline and reports script errors
node render.mjs video 1 2 3                   # -> ../videos (run several processes side by side to go faster)
node gallery.mjs                              # posters, gallery page and the table above
bash light.sh 1 2 3                           # -> build/light: small copies (720p, about 3 MB) for phones and the web
```

`src/kit.js` holds the 3D parts (shafts, bearings, gears, springs, belts, arrows), `src/player.js` the screen layout.

The narration is a synthetic voice: the Piper model `ar_JO-kareem-medium`. Check that model's own licence before any commercial use.
