# هندسة ميكانيكية بالفيديو

87 فيديو ثلاثي الأبعاد باللغة العربية، للسنة الثالثة ثانوي تقني رياضي. كل فيديو مدته حوالي دقيقة: شرح بسيط بالصوت والكتابة، ثم سؤال للمراجعة.

للمشاهدة بدون إنترنت: حمّل المجلد `videos` ثم افتح `videos/index.html`.

## التطبيق

عند فتح `videos/index.html` يختار المستعمل: **تلميذ** أو **أستاذ**، ثم «دخول» أو «اشتراك جديد». الاشتراك بأربع معلومات: الاسم، اللقب، البريد الإلكتروني، والرمز السري. الأستاذ يكتب أيضا كلمة سر الأساتذة مرة واحدة. الحسابات محفوظة في المتصفح على نفس الجهاز فقط: لا يوجد خادم، ولا دفع، ولا قائمة مشتركين. الاشتراك مجاني (`plan: 'free'` في كل حساب).

صفحة «الدروس» ورقة بيضاء مكتوبة عليها كل الدروس حسب المحاور.

**الأستاذ الذي يشرح** (صفحة «الشرح» في كل درس): سؤال ومثال من الحياة اليومية، ثم الدرس خطوة بخطوة على السبورة بصوت الفيديو، مع «أعد الشرح» و «وضح أكثر»، وفي النهاية سؤال قصير مع السبب. داخل Claude يمكن أيضا طرح أسئلة حرة على الأستاذ.

**المحاكاة**: 13 محاكاة تتحرك وتحسب (وصلات، توافق، مسننات، سير، ساعد - مدورة، برغي، شد، انحناء، التواء، دافعة وموزع، غرافسات، خراطة، تفريز). الأستاذ ينشئ منها محاكاة بقيمه وسؤاله وجوابه، ويرسلها كملف HTML يعمل وحده أو كرمز يفتح داخل التطبيق.

**المساعد الذكي**: محادثة مع Claude للتلميذ والأستاذ، مع صورة إن أراد. يكتب للأستاذ التمارين مع التصحيح، ويقترح المحاكاة من وصف بالكلمات. يعمل فقط عندما تفتح الصفحة داخل Claude، على حساب المستعمل.

كل درس يفتح على ورقة مكتوبة: الإشكالية، التعريف، الدراسة بالصور، الرسم التقني، القوانين، تطبيق محلول، ملاحظة وتقويم. الملخص ورقة واحدة على عمودين. الفيديو والتمارين في صفحتين بجانب الورقة.

- التلميذ: الأستاذ الذي يشرح، «اختبر نفسي» (عشرة أسئلة لكل محور)، متابعة التقدم، ورقة الدرس، ورقة الملخص، ملخص كل محور، الفيديو، وتمارين بأرقام جديدة مع التصحيح.
- الأستاذ: الشرح في القسم على الشاشة الكاملة، تحضير الدرس (وثيقة التلميذ بفراغات، ووثيقة الأستاذ مع بطاقة الدرس وسير الحصة والتصحيح)، سلاسل التطبيقات، الفروض، الاختبارات، وبكالوريا تجريبية مع سلم التنقيط. كل وثيقة تحفظ PDF للطباعة أو Word للتعديل. صفحات PDF صور: النص فيها لا يحدد ولا ينسخ.

**المراجعة** (صفحة التلميذ): خطة يومية وأسبوعية حتى البكالوريا، بطاقات تعود في موعدها، دفتر الأخطاء، بكالوريا تجريبية بالوقت مع سلم التنقيط، واجب الأستاذ برمز، حساب المعدل، وقاموس فرنسي - عربي. التمارين تصحح خطوة خطوة.

**أقسامي** (صفحة الأستاذ): قوائم التلاميذ والعلامات والتقييم المستمر والغيابات مع ملف Excel، تحليل النتائج وأفواج العلاج والدعم، واجب برمز يرسل في أي رسالة ونتائجه، التوزيع السنوي، دفتر النصوص، وأدوات للقسم (وقت، سؤال، قرعة، أفواج). للموضوع نسختان أ و ب.

حساب المعدل حسب المنشور الوزاري رقم 522 المؤرخ في 24 أكتوبر 2026، والمعاملات حسب القرار رقم 36 المؤرخ في 9 سبتمبر 2026. الأسماء والعلامات تبقى في المتصفح على جهاز صاحبها، ومن صفحة «حسابي» تنزل نسخة احتياطية.

المواضيع للتدريب على منوال البكالوريا، وهي غير رسمية. دخول الأستاذ بكلمة سر: التطبيق يحتفظ ببصمتها فقط في `videos/app/key.js`. لتغييرها: `node src/password.mjs`.

الألوان: خلفية كتانية دافئة، وأزرق هادئ للأقسام والأزرار، وورقة الدرس بيضاء بعناوين حمراء هادئة وإطار أزرق. كل الألوان معرفة في أول `app.css`، ونفسها في `word.js` و`draw.js` و`sim.js`. التباين 4,5 على الأقل لكل نص. «ألوان الليل» اختيار في «حسابي» لكل جهاز.

ملفات التطبيق في `videos/app`: مراجعة التلميذ `study.js`، أقسام الأستاذ `class.js`، التواريخ والرموز وExcel `tools.js`، القاموس `words.js`، الحسابات والدخول `account.js`، الأستاذ الذي يشرح `explain.js`، أمثلته وأسئلته `simple.js`، ما يقوله في كل خطوة وزمنه في الفيديو `spoken.js` (ينتجه `node src/spoken.mjs`)، نص الدروس `les-1.js` إلى `les-3.js`، الملخصات `sum-1.js` إلى `sum-3.js`، تحضير الدروس `prep.js` و `quiz.js`، بنك التمارين `bank-0.js` إلى `bank-4.js` (ملف لكل محور)، الرسومات `figs.js` والرسم التقني لكل درس `tech.js`، الوثائق `docs.js`، تقسيم الورقة إلى صفحات `sheet.js`، ملف Word `word.js`، ملف PDF `pdf.js`، المحاكاة `sim.js`، والمساعد الذكي `ai.js`.

## الدروس

<!-- list -->
### إنشاء ميكانيكي

| الرقم | الدرس | Titre | المدة |
|---|---|---|---|
| 1 | [الوصلة المتمحورة](videos/01-liaison-pivot-coussinet.mp4) | Liaison pivot | 1:07 |
| 2 | [مكونات المدحرجة](videos/02-roulement-composants.mp4) | Composants du roulement | 1:02 |
| 3 | [اختيار المدحرجة حسب الجهد](videos/03-roulements-charges.mp4) | Choix du roulement selon la charge | 1:13 |
| 4 | [ظاهرة الدرفلة](videos/04-phenomene-laminage.mp4) | Phénomène de laminage | 1:10 |
| 5 | [تركيب المدحرجات BC](videos/05-montage-roulements-bc.mp4) | Montage des roulements BC (arbre tournant) | 1:16 |
| 6 | [تركيب المدحرجات KB على شكل X](videos/06-montage-roulements-kb-x.mp4) | Montage en X (direct) | 1:13 |
| 7 | [تركيب المدحرجات KB على شكل O](videos/07-montage-roulements-kb-o.mp4) | Montage en O (indirect) | 1:06 |
| 8 | [الخابور والحلقة المرنة](videos/08-encastrement-clavette-circlips.mp4) | Encastrement : clavette + anneau élastique | 1:06 |
| 9 | [الكتامة: الفاصل ذو الشفتين](videos/09-joint-a-levres.mp4) | Joint d'étanchéité à deux lèvres | 1:10 |
| 31 | [الوصلات الميكانيكية](videos/31-liaisons.mp4) | Les liaisons mécaniques | 1:07 |
| 32 | [التوافقات: خلوص أم شد؟](videos/32-ajustements.mp4) | Ajustements : jeu ou serrage | 1:12 |
| 33 | [سلسلة الأبعاد](videos/33-chaine-de-cotes.mp4) | Chaîne de cotes | 1:06 |
| 34 | [التجميع ببرغي وصامولة](videos/34-assemblage-vis.mp4) | Assemblage par boulon | 1:08 |
| 35 | [المرزة](videos/35-goupilles.mp4) | Goupilles | 1:02 |
| 36 | [العمود المخدد](videos/36-arbre-cannele.mp4) | Arbre cannelé | 1:01 |
| 37 | [مخروط مورس](videos/37-cone-morse.mp4) | Cône Morse | 1:02 |
| 38 | [الصامولة المحززة وحلقة الكبح](videos/38-ecrou-a-encoches.mp4) | Écrou à encoches et rondelle frein | 1:05 |
| 39 | [التشحيم والتزييت](videos/39-lubrification.mp4) | Lubrification | 1:03 |
| 81 | [العلبة A-0 والمخطط التجميعي](videos/81-actigramme-a0.mp4) | Actigramme A-0 et diagramme des interacteurs | 1:22 |
| 82 | [مخطط الوظائف التقنية FAST](videos/82-diagramme-fast.mp4) | Diagramme FAST | 1:24 |
| 83 | [تعيين المواد](videos/83-designation-materiaux.mp4) | Désignation des matériaux | 1:24 |
| 84 | [الدراسة التصميمية الجزئية](videos/84-etude-conception.mp4) | Étude graphique de conception | 1:23 |
| 85 | [الدراسة التعريفية الجزئية](videos/85-etude-definition.mp4) | Étude de définition partielle | 1:20 |

### نقل وتحويل الحركة

| الرقم | الدرس | Titre | المدة |
|---|---|---|---|
| 10 | [البكرات والسيور](videos/10-poulies-courroie.mp4) | Poulies et courroies | 1:09 |
| 11 | [المتسننات الأسطوانية: تسنن خارجي](videos/11-engrenage-exterieur.mp4) | Engrenage cylindrique extérieur | 1:08 |
| 12 | [المتسننات الأسطوانية: تسنن داخلي](videos/12-engrenage-interieur.mp4) | Engrenage cylindrique intérieur | 1:01 |
| 13 | [مميزات السن والمودول m](videos/13-module-dent.mp4) | Caractéristiques de la denture | 1:09 |
| 14 | [المتسننات المخروطية](videos/14-engrenage-conique.mp4) | Engrenage conique | 1:14 |
| 15 | [المحرك المخفض](videos/15-motoreducteur.mp4) | Motoréducteur à deux étages | 1:20 |
| 16 | [نظام برغي - صامولة](videos/16-vis-ecrou.mp4) | Système vis-écrou | 1:11 |
| 17 | [نظام ساعد - مدورة](videos/17-bielle-manivelle.mp4) | Système bielle-manivelle | 1:12 |
| 18 | [نظام ترس - شبيكة](videos/18-pignon-cremaillere.mp4) | Système pignon-crémaillère | 1:01 |
| 40 | [أنواع السيور](videos/40-courroies-types.mp4) | Courroies : plate, trapézoïdale, crantée | 1:06 |
| 41 | [العجلات والسلاسل](videos/41-chaine.mp4) | Pignons et chaînes | 1:12 |
| 42 | [المتسننات الحلزونية](videos/42-engrenage-helicoidal.mp4) | Engrenage à denture hélicoïdale | 1:13 |
| 43 | [العجلة والبرغي اللانهائي](videos/43-roue-vis-sans-fin.mp4) | Roue et vis sans fin | 1:10 |
| 44 | [القطار الكوكبي](videos/44-train-epicycloidal.mp4) | Train épicycloïdal | 1:06 |
| 45 | [القارنات](videos/45-accouplements.mp4) | Accouplements rigide et élastique | 1:05 |
| 46 | [وصلة كردان](videos/46-cardan.mp4) | Joint de Cardan | 1:07 |
| 47 | [القابض القرصي](videos/47-embrayage.mp4) | Embrayage à disque | 1:12 |
| 48 | [المكبح القرصي](videos/48-frein-disque.mp4) | Frein à disque | 1:02 |
| 49 | [نظام الكامات](videos/49-cames.mp4) | Système à came | 1:07 |
| 50 | [علبة السرعات](videos/50-boite-vitesses.mp4) | Boîte de vitesses | 1:15 |
| 51 | [الاستطاعة والمردود](videos/51-puissance-rendement.mp4) | Puissance et rendement | 1:11 |
| 52 | [القوى على الأسنان](videos/52-efforts-engrenage.mp4) | Efforts sur les dents | 1:06 |

### مقاومة المواد

| الرقم | الدرس | Titre | المدة |
|---|---|---|---|
| 19 | [المد (الشد)](videos/19-traction.mp4) | Traction | 1:19 |
| 20 | [الانضغاط](videos/20-compression.mp4) | Compression | 1:04 |
| 21 | [القص البسيط](videos/21-cisaillement.mp4) | Cisaillement simple | 1:07 |
| 22 | [الالتواء البسيط](videos/22-torsion.mp4) | Torsion simple | 1:13 |
| 23 | [الانحناء المستوي البسيط](videos/23-flexion.mp4) | Flexion plane simple | 1:08 |
| 53 | [قانون هوك](videos/53-loi-de-hooke.mp4) | Loi de Hooke | 1:05 |
| 54 | [معامل الأمن](videos/54-coefficient-securite.mp4) | Coefficient de sécurité | 1:20 |
| 55 | [مخطط الجهد القاطع](videos/55-effort-tranchant.mp4) | Diagramme de l’effort tranchant | 1:22 |
| 56 | [مخطط عزم الانحناء](videos/56-moment-flechissant.mp4) | Diagramme du moment fléchissant | 1:16 |
| 57 | [شكل المقطع والعزم التربيعي](videos/57-moment-quadratique.mp4) | Moment quadratique | 1:15 |
| 58 | [زاوية الالتواء](videos/58-angle-torsion.mp4) | Angle de torsion | 1:07 |

### الآليات

| الرقم | الدرس | Titre | المدة |
|---|---|---|---|
| 24 | [الدافعة بسيطة المفعول](videos/24-verin-simple-effet.mp4) | Vérin simple effet | 1:01 |
| 25 | [الدافعة مزدوجة المفعول](videos/25-verin-double-effet.mp4) | Vérin double effet | 1:04 |
| 26 | [الموزع 3/2](videos/26-distributeur-3-2.mp4) | Distributeur 3/2 | 1:07 |
| 27 | [الموزع 5/2](videos/27-distributeur-5-2.mp4) | Distributeur 5/2 bistable | 1:09 |
| 59 | [النظام الآلي](videos/59-systeme-automatise.mp4) | Système automatisé : PC et PO | 1:06 |
| 60 | [معالجة الهواء المضغوط](videos/60-conditionnement-air.mp4) | Ensemble FRL | 1:08 |
| 61 | [ملتقط الوضعية](videos/61-capteur-position.mp4) | Capteur de position à galet | 1:09 |
| 62 | [ملتقط الجوار](videos/62-capteur-proximite.mp4) | Capteur de proximité (à fuite) | 1:09 |
| 63 | [المؤجل الهوائي](videos/63-temporisateur.mp4) | Temporisateur pneumatique | 1:09 |
| 64 | [منظم التدفق](videos/64-regulateur-debit.mp4) | Régulateur de débit unidirectionnel (RDU) | 1:08 |
| 65 | [النظام الثنائي](videos/65-systeme-binaire.mp4) | Numération binaire | 1:15 |
| 66 | [الدالتان نعم و لا](videos/66-fonctions-oui-non.mp4) | Fonctions OUI et NON | 1:13 |
| 67 | [الدالتان و أو أو](videos/67-fonctions-et-ou.mp4) | Fonctions ET et OU | 1:20 |
| 68 | [جدول كارنو](videos/68-tableau-karnaugh.mp4) | Tableau de Karnaugh | 1:12 |
| 69 | [الغرافسات](videos/69-grafcet.mp4) | GRAFCET | 1:15 |
| 70 | [الدورات: نواسية، مربعة، L](videos/70-cycles.mp4) | Cycles : pendulaire, carré, en L | 1:19 |
| 71 | [المعقب الهوائي](videos/71-sequenceur.mp4) | Séquenceur pneumatique | 1:11 |

### تحضير الإنتاج

| الرقم | الدرس | Titre | المدة |
|---|---|---|---|
| 28 | [الخراطة](videos/28-tournage.mp4) | Tournage | 1:00 |
| 29 | [التفريز والتثقيب](videos/29-fraisage-percage.mp4) | Fraisage et perçage | 1:05 |
| 30 | [درجات الحرية والوضعية السكونية](videos/30-isostatisme.mp4) | Degrés de liberté et isostatisme | 1:12 |
| 72 | [عمليات الخراطة وأدواتها](videos/72-outils-tournage.mp4) | Opérations et outils de tournage | 1:09 |
| 73 | [عمليات التفريز وأدواتها](videos/73-fraises.mp4) | Opérations et fraises | 1:11 |
| 74 | [شروط القطع](videos/74-conditions-coupe.mp4) | Conditions de coupe | 1:18 |
| 75 | [قدم القياس](videos/75-pied-a-coulisse.mp4) | Pied à coulisse | 1:18 |
| 76 | [الميكرومتر](videos/76-micrometre.mp4) | Micromètre | 1:14 |
| 77 | [المعايير والمقارن](videos/77-calibres-comparateur.mp4) | Calibres et comparateur | 1:09 |
| 78 | [أبعاد الصنع: Cm و Co و Ca](videos/78-cotes-fabrication.mp4) | Cotes de fabrication | 1:18 |
| 79 | [التحكم العددي](videos/79-commande-numerique.mp4) | Commande numérique (CNC) | 1:19 |
| 80 | [مراحل الصنع وعقد المرحلة](videos/80-gamme-usinage.mp4) | Gamme d'usinage et contrat de phase | 1:19 |
| 86 | [الحصول على الخام](videos/86-obtention-brut.mp4) | Obtention des bruts | 1:22 |
| 87 | [المواصفات الهندسية](videos/87-specifications-geometriques.mp4) | Spécifications géométriques | 1:30 |
<!-- end -->

## Rebuilding the videos

The videos are drawn frame by frame with Three.js in headless Chromium, spoken by a local Arabic voice and encoded with ffmpeg. Everything a lesson says, shows and asks is in `src/lessons/*.js`.

```sh
cd src
npm install                                   # three.js and the fonts; Playwright with Chromium must be available
pip install piper-tts numpy soundfile sherpa-onnx
node texts.mjs                                # lesson texts -> build/texts.json
python voice.py path/to/ar_JO-kareem-medium.onnx     # narration and timing -> build/audio
python takes.py && python mix.py              # the clean sound track: best of three takes, no music under the voice -> build/voice
python lines.py                               # text for the ElevenLabs recordings -> takes/lines.json; put a recording in takes/<lesson>.mp3, then python align.py <lesson> && python mix.py <lesson>
node render.mjs shots 1 2 3                   # still pictures, to check a lesson quickly
node render.mjs at 84 5:9 2:3.5               # one still of a chosen moment: step 5 after 9 s, step 2 after 3.5 s
node check.mjs 1 2 3                          # goes through the whole timeline and reports script errors
node render.mjs video 1 2 3                   # -> ../videos (run several processes side by side to go faster)
bash sound.sh ../videos build/new 128k 160k 1 2 3    # the clean sound in finished videos, pictures untouched; then move them to ../videos
node gallery.mjs                              # posters, gallery page and the table above
node steps.mjs                                # one picture per step of a lesson, for the written sheets -> ../videos/steps
node spoken.mjs                               # what the teacher says at each step, with its time -> ../videos/app/spoken.js
bash light.sh 1 2 3                           # -> build/light: small copies (720p, about 3 MB) for phones and the web
```

`src/kit.js` holds the 3D parts (shafts, bearings, gears, springs, belts, arrows), `src/player.js` the screen layout.

The narration is synthetic. Lessons 1 to 9, 31, 33 and 34: ElevenLabs (elevenlabs.io), voice Khaled, model eleven_v4, made with a free account (recordings and word times in `src/takes`); ElevenLabs asks for a paid plan before any commercial use. All other lessons: the Piper model `ar_JO-kareem-medium`; check that model's own licence before any commercial use.
