# فيديوهات تسويقية لتطبيق «المسار الصحيح»

ثلاثة فيديوهات: `main` أفقي 1920×1080، و`student` و`teacher` عموديان 1080×1920. شاشات التطبيق مصوّرة منه مباشرة. المقدّمة امرأة حقيقية تُصوَّر ثم تُركَّب بصوتها، وإن لم يوجد تصوير تظهر شخصية مرسومة بالكود.

| الملف | دوره |
|---|---|
| `web/script.js` | النصوص، وترتيب المشاهد، وحركة الفم واليدين |
| `web/woman.js` | رسم المقدّمة ووضعياتها |
| `web/stage.html` | تركيب المشهد: `seek(t)` ترسم الثانية `t` |
| `cap.mjs` | يصوّر لقطات التطبيق |
| `music.mjs` | يؤلف الموسيقى الخلفية: أصلية بلا حقوق لأحد |
| `real.mjs` | يقطّع تصوير المقدّمة جملة جملة ويجهّز صوتها |
| `sheet.mjs` | يخرج ورقة التصوير PDF: النصوص مشكولة وتعليمات التصوير |
| `voice.mjs` | للشخصية المرسومة: يضبط الفم والتوقيت على ملفات الصوت |
| `render.mjs` | يصيّر الفيديو النهائي `r/majal-<v>.mp4` |

## الخطوات

من هذا المجلد، مع Playwright وffmpeg:

```bash
mkdir -p f r web/fonts web/voice && ln -sfn ../f web/f
cp ../node_modules/@fontsource-variable/readex-pro/files/readex-pro-arabic-wght-normal.woff2 web/fonts/ar.woff2
cp ../node_modules/@fontsource-variable/readex-pro/files/readex-pro-latin-wght-normal.woff2 web/fonts/la.woff2
(cd .. && npm run build && npx vite preview --port 5198 --strictPort) &   # التطبيق
(cd web && python3 -m http.server 5191 --bind 127.0.0.1) &                # المسرح
node cap.mjs home:d lesson:d sat:d ex:d search:d maker:d chat:p lesson:p sat:p exam:p maker:p search:p proj:p
for d in f/*; do ls $d | grep -c jpg > $d/n.txt; done
node render.mjs main
```

## المقدّمة الحقيقية

```bash
node sheet.mjs ورقة-التصوير.pdf            # تُعطى للمقدّمة قبل التصوير
node real.mjs teacher تصوير.mp4            # قراءة واحدة متصلة لكل النص
node real.mjs teacher تصوير.mp4 2=إعادة.mp4 # استبدال الجملة رقم 2 (العد من 0)
node real.mjs teacher مجلد/                # أو جملة في كل ملف: 0.mp4, 1.mp4 ...
node render.mjs teacher
```

- إن كانت الخلفية خضراء تُزال وتقف المقدّمة داخل المشهد. غير ذلك تظهر داخل إطار، ويضبط `FX` و`FY` و`ZOOM` مكان الوجه.
- كلامها لا يُقطع: يتبدّل المشهد في وسط السكوت الطبيعي بين جملتين، ولا يُقصّر إلا سكوت يزيد عن 0.9 ثانية. لذلك القراءة المتصلة أفضل من جملة في كل ملف.
- يقبل تصوير الهاتف المدوّر وHEVC.
- موافقة المقدّمة المكتوبة لازمة قبل النشر. إن كانت مقدّمة مولّدة بالذكاء الاصطناعي فاذكر ذلك حيث تطلبه المنصة.

## الشخصية المرسومة

ضع جملة في كل ملف: `web/voice/main/0.wav` ثم `1.wav` وهكذا، ثم `node voice.mjs main` و`node render.mjs main`. دون ملفات صوت يخرج الفيديو بالموسيقى والكتابة فقط. لحذف مقدّمة حقيقية والرجوع إليها احذف `web/voice/<v>.json` و`web/voice/<v>.wav`.

جواب الأستاذ الذكي في اللقطة مثال مكتوب، وهذا مذكور على الشاشة.

## الإعلان القصير (34 ثانية، عمودي)

`web/ad.html` هو المسرح، و`adrender.mjs` يخرجه، و`poster.mjs` يخرج صورا مربعة وستوري وفيسبوك. ينقص اللقطتان `units:p` و`ex:p` من القائمة أعلاه، فصوّرهما أيضا بـ `cap.mjs`.

```bash
node adrender.mjs          # بامرأة وصوت: r/ad.mp4
node adrender.mjs now      # بلا امرأة ولا صوت: r/adn.mp4
node poster.mjs            # صور بامرأة، وNOW=1 node poster.mjs بلا امرأة (المجلد ad/)
```

- نسخة الصوت تحتاج في `web/ad/`: ‏`woman.jpg` بنسبة 9:16، و`voice.wav`، و`env.json` وهو شدة الصوت مئة مرة في الثانية (من 0 إلى 1,2).
- لحظات الكلمات مكتوبة داخل `ad.html` في `H` و`$('end')`. إن تغيّر الصوت فغيّرها، ومعها حدود اللقطات في `C`.
- الصورة والصوت الحاليان مولّدان بخطة ElevenLabs المجانية، ولا رخصة تجارية لها. لذلك ليسا في المستودع، ويُولَّدان من جديد بعد الاشتراك قبل أي نشر.
- `cap.mjs` يخفي تذييل التطبيق وقائمة الفيديوهات، ويتوقف إن ظهر اسم أستاذ على الشاشة: لا يظهر شخص في إعلان دون موافقته.
