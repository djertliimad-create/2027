# المسار الصحيح

Physics and chemistry for the Algerian baccalaureate (3AS), in Arabic, with interactive 3D labs.
The interface borrows from the Figma editor: a canvas, a layers panel, an inspector, selection frames and flat colour blocks. Lessons and summaries open as a written sheet: unit band, title, numbered sections, boxed formulas and ruled tables, and the PDF files use the same sheet. Colours are calm and readable: a soft sage ground, near-white panels, one petrol accent and seven unit hues of similar lightness, with a separate dark set. They are tokens at the top of `src/styles.css`; unit hues are in `src/content/units.ts` and the 3D palette in `src/three/kit.ts`.

![RC circuit lab](public/labs/rc.webp)

## What is inside

| Part | Content |
|---|---|
| Lessons | 30 lessons in 6 units, with derivations, lab protocols, common mistakes and a quiz. 5 extra lessons are kept apart. Lessons, summaries, data and key ideas are laid out as numbered A4 sheets, on screen and on paper, with an adjustable font size |
| 3D labs | 17 scenes driven by the real equations: change a value and the scene, the readings and the chart follow. Each lab lists its own equations, substitutes the current values step by step, checks the result a second way, and shows how a 1% measurement error changes it. Results use 3 to 6 significant digits |
| Exercises | 577 exercises with a mark for every question: 366 from the official bac papers, reworded, model tests and teachers' series (units 1 to 5) with all their sub-questions, theory question banks, and original ones (all of units 6 and 7). Graphs are drawn on millimetre paper and read by counting divisions |
| Answer box | On any exercise the student types the result of a question before opening its solution. The unit is shown beside the box. The app compares the number with the value found in the solution and says where to look (sign, power of ten, time unit, a factor of 2, rounding) without giving the value. The solution then opens one line at a time or whole (`src/lib/result.ts`, `src/ui/Steps.tsx`) |
| Error notebook (`#errors`) and mixed practice (`#mix`) | A quiz question answered wrongly, or an exercise question the student marks as partly or fully missed, goes to the notebook, where they note the cause. It comes back the next day, then after 3 and 7 days, and leaves after three correct answers. Mixed practice draws 10 short questions, up to half of them from the notebook and the rest from the lessons finished in each unit |
| Past bac papers (`#bac`) | The 41 papers from 2008 to 2026, second sessions included, both subjects of each (82 subjects), solved. Shows how often each unit and each idea came back, opens a whole subject as a timed mock exam with the official marks, sends it to the test maker, and links to the official text and its correction |
| Ideas that come back | 39 of the key ideas are the ones the bac keeps asking. Each lists every official exercise where it appears, and each of those exercises lists its ideas |
| Teacher « أستاذي » | A plan for today from the time the student has and their weakest unit, a time map of the exam (minutes per point), tips, a « حل بالوقت » mode on every exercise with a share of time for each question, and advice after each attempt |
| « الأستاذ يشرح » (`#teach`) | The 82 hardest exercises, the 132 key ideas and the 33 proofs, explained on a board one line at a time and read aloud: the idea, a key for each question, the solution, the trap, what to remember. Formulas are turned into spoken Arabic (`src/lib/speak.ts`) and read by the device's own Arabic voice, so it costs nothing; without an Arabic voice the board still advances as text. The notes are in `src/content/teach/` |
| Search | Searches every paragraph of the lessons, summaries, formulas, exercises and glossary, offline, and opens the exact paragraph. Understands Arabic, French, symbols (`τ`, `t1/2`), a formula typed by hand (`E=mc2`) and spelling mistakes |
| AI teacher | Explains, trains one question at a time, corrects a photo of the answer, and knows the student's level and the exercise that is open. Before each answer it reads the closest paragraphs of the app and links to them; the app then recomputes the numeric equalities of the answer and flags the wrong ones. It can search the web on request and lists the pages it used. For a teacher account it helps with lesson plans, new questions with marks, and remedial work. Needs the server build and your own API key |
| Tools | Scientific calculator with significant digits, molar mass, unit converter, tables of constants, ionic conductivities, pKa and indicators, and exam information with links to the official sites |
| Live sheets (`#live`) | 83 white sheets, one for each worked example of the 7 units plus tools for the ideas that come back. The student or the teacher changes any number, in the text, with a slider or by dragging a point of the graph, and the solution, the table and the graph are computed again. « أعداد جديدة » draws sensible values. The student types an answer before opening the solution, compares with the original values, and predicts what a doubled value will do. Each unit has its own tools: a redox balancer, a satellite to scale, circuits, a titration curve, a Segrè chart, a cell built from two metals, the three regimes of an RLC circuit. A teacher prints up to four versions with different numbers and one answer table, hides a value or the solution, shares a link that holds the sheet, or adds it to the test maker |
| Choose your teacher (`#profs`) | 39 physics teachers who publish for the Algerian bac: what each one posts, by unit and kind of lesson, with the audience of the channel and links to their own pages. Nothing is copied: the app only links. Checked in December 2026 |
| Design (`#look`) | 12 designs, each for day and night (notebook, book, sea, desert, zellige, blackboard, space, high contrast…). Then the pupil changes the colour, font, text size, lesson paper, background and corners. Kept on the device, applied before the page appears; printing always keeps the original light style |
| Test maker (`#maker`) | Class test, term exam or mock bac with two subjects. Composes a paper by stream, units, duration and level with the structure of the ONEC guide (Nov 2016), then the teacher edits it: swap, reorder or drop exercises and questions, set the points of each question, write their own exercise (formulas, table, picture) or edit a copy. Prints the pupil's paper, a marking grid in quarter points, and a review sheet: specification table, automatic checks and a manual checklist. Papers are kept on the device. `#maker/guide` explains how a test is built, with its sources |
| Simulation builder (`#build`) | A teacher starts from one of the 17 labs or writes the equations of a motion or of up to 3 quantities, sets the values, chooses what students may change, adds questions (numeric answers are checked), and shares a link that holds the whole simulation, or prints the question sheet |
| Lesson preparation (`#prep`) | A lesson plan for each of the 35 lessons: goals, prior knowledge, opening question, phases with teacher and student activities that add up to 60, 90 or 120 minutes, board summary, quick questions, homework. Every cell can be edited, saved on the device and printed |
| Mock exam | Two papers of 3 exercises scaled to 20 points: read both, choose one. Timed for the chosen stream, with a clock for each exercise and a review of how the time was spent |
| Backup | Without an account, progress can be saved to a file and restored on another device (`#account`) |
| Accounts | Student or teacher, by email or Algerian phone number. Teachers open classes with a join code, set homework and follow progress. Server build only |
| Free and paid | Lessons, summaries, labs, quizzes, flashcards and all exercise statements are free. Solutions, key ideas and proofs are for subscribers, with one free solution or idea per day. Prices, BaridiMob/CCP details and payment requests are managed in `#admin`; codes serve cash payments. The lock runs in the browser: the text ships in the bundle |
| Videos | 3256 YouTube videos and 237 playlists by Algerian teachers, sorted by unit, lesson and type (explanation, summary, exercises, past bac papers), with search. Links only: the videos belong to their authors |
| PDF | For each unit: full course, summary and solved exercises, generated from the same content |
| Review | Formula flashcards with spaced repetition, formula sheet, Arabic/French/English glossary |

Units, topics, notation and constants follow the course summary « ملخصات العلوم الفيزيائية » by Ben Filali Kamel (2022–2023), which covers all three streams.
The text here is written for this app: the summary itself is not in this repository, and its author has not reviewed the app.
The bac questions, model tests and series of units 1 to 5 come from the files of Bentabet Mokhtar, Fekrache Ilyes, Mahfoud Saber, Guezouri Abdelkader, Saidi Khaled, Meddour Seif Eddine, Guettar Ahmed Yassine, Mekki Younes, Belamri Brahim, Merazga Laid and the colleagues named with each exercise. Statements, solutions and graphs were rewritten and recomputed for this app; the authors have not reviewed them.
Topics outside the summary (hydrogen atom, electrolysis, oscillations) are tagged « خارج الملخص » and do not count towards progress, the mock exam or the daily cards.

The stream (علوم تجريبية، رياضيات، تقني رياضي) decides which units, exercises and exam length are shown.
Without the server, progress is stored in the browser only. With it, progress also follows the account from one device to another. After the first visit the app works offline, except accounts, classes and the AI teacher.

## Run it

Needs Node 22 or newer.

```sh
npm install
npm run dev      # http://localhost:5173
npm test         # physics, content and simulation checks; recomputes every numeric equality in the text
npm run build    # static site in dist/, no accounts; its files contain every solution
npm run build:server   # the same app with accounts and the AI teacher, for Cloudflare; solutions stay in vault/, bundled with the server
npm run pdf      # after VITE_PDF=1 npm run build: PDF files in dist/pdf (needs Playwright)
npm run build:single   # the whole app in one file, dist/almassar.html, opens offline with a double click
```

## Put it online

`dist/` is a plain static site and works from any folder.
For GitHub Pages: open Settings > Pages, choose **GitHub Actions** as the source, then push to `main`. The workflow in `.github/workflows/ci.yml` publishes it.
That static site holds every solution in its files, for anyone to read: use it for a free app or a demo, not if you sell subscriptions.

Accounts, classes, subscriptions and the AI teacher need a small server: a Cloudflare Worker with a D1 database, described in `wrangler.jsonc`. `npm run deploy` publishes both from one address. Steps, settings, costs and privacy notes: [docs/server.md](docs/server.md) (Arabic).

## How the code is split

The first load holds the interface and a small catalogue: ids, titles, units, streams and marks of every lesson, exercise and idea, written at build time by `scripts/catalog.ts` (`virtual:catalog`). The text of a unit, the 3D engine, the search index and the video list are fetched when a page needs them (`src/lib/load.ts`), then kept by the service worker for offline use.

In the server build, `scripts/vault.ts` removes the solutions, key ideas and spoken explanations from the public files (`src/lib/strip.ts` decides what stays) and writes the full texts to `vault/`, which `server/main.ts` bundles into the Worker. `src/lib/vault.ts` asks `/api/vault` for them when a lock is open, and puts them back in place. Do not publish the static build if you sell subscriptions.

## Edit the content

- `src/content/u1.md` to `u7.md`: lessons, in the order of the summary. `exercises.md` and `x1.md` to `x7.md` (bac questions, model tests and series of units 1 to 5, original exercises of units 6 and 7), `formulas.md`, `glossary.md`, `videos.md`: the rest. Formulas are LaTeX between `$`.
- `src/content/bac/`: one file per year (`b08.md` to `b26.md`), and `papers.md`, the list of papers: exercises of each subject with their official marks.
- `src/content/p1.md` to `p7.md`: summary, data, key ideas and worked examples of each unit. A key idea ends with `@@ 23-fe 16-al`, the official exercises where it came up. `src/content/teach/`: the spoken explanation of each idea, proof and hard exercise.
- `src/live/`: the live sheets. `kit.ts` holds the types and the random values, `u1.ts` to `u7.tsx` one entry per sheet (`ps` the data, `say` the statement, `do` the solution, graph and a check by a second method), `Plot.tsx` the graph, `index.ts` the list. `tests/live.test.ts` evaluates every formula of every sheet with the original and with random values.
- `src/content/profs.md`: the teachers, one block each, with the date of the check at the top.
- `src/content/units.ts`: units, streams, exam durations and coefficients.
- `src/figures/`: the drawings. `graph.tsx` draws graphs on millimetre paper, `g1.tsx` to `g5.tsx` hold their scales and data; every graph `id` with a projection also gives `id-s` for the solution.
- `src/physics/index.ts`: the models. `src/sims/defs.ts`: each lab's parameters, readings and charts. `src/sims/calc.ts`: each lab's equations, step-by-step substitutions and checks (`tests/calc.test.ts` evaluates every substitution and compares it with the model). `src/three/scenes/`: the 3D scenes.
- `src/lib/coach.ts`: time budgets, daily plan and advice. `src/lib/prompt.ts`: the instructions of the AI teacher. `src/lib/file.ts`: what it receives about the student and the open lesson or exercise.
- `src/lib/search.ts`: the search engine, its synonyms (`SAME`) and the paragraphs given to the AI teacher. `tests/search.test.ts` lists queries with the result they must reach: add a line there when a search disappoints.
- `src/lib/evaltex.ts`: recomputes numeric equalities written in LaTeX, in the content (tests) and in the AI teacher's answers. `src/lib/maker.ts`: composes a test and shares its points. `src/lib/paper.ts`: the saved paper and its quality checks. `src/lib/mine.ts`: the teacher's own exercises. `src/lib/expr.ts`: compiles a teacher's equation without `eval`. `src/lib/own.ts` and `src/three/own.ts`: teacher simulations, their link format (validated on opening) and their scenes. `src/content/prep.md` and `src/lib/prep.ts`: lesson plans. `src/lib/tools.ts`: calculator, units and constants.
- `src/pages/Tools.tsx`, tab « معلومات البكالوريا »: durations, coefficients and news, with their sources and the date they were checked. Update it when the official 2027 calendar is out.
- `server/main.ts`: entry point, adds the solution texts. `server/index.ts`: accounts, devices, classes, codes, locks, owner tools. `server/tutor.ts`: the AI teacher's gateway and daily limits.
- `node scripts/thumbs.mjs` redraws the gallery images (needs Playwright and the dev server on port 5199).

## Simplifications to know about

- The conductivity curve in the titration lab is corrected for dilution, so its two parts are straight lines.
- Video links were checked against YouTube in December 2026. The unit and lesson of a video are deduced from its title, so a few may be misplaced.
- The fission lab draws two of the three neutrons released by each fission.
- The kinetics lab uses a first-order model with an illustrative rate constant.
- The esterification lab uses illustrative rate constants. The equilibrium yields follow K = 4 for a primary alcohol.
- Particle counts and sizes are symbolic, not to scale.
- Bac questions are reworded. They are not the official papers. The marks of each exercise are the official ones in a past paper; the marks per question are ours.
- The level shown for each unit is an estimate from finished lessons, quizzes and the student's own marks. The daily plan uses it.
- The time for each question is its share of the marks, after 15 minutes of reading and 15 of checking.
- The check on the AI teacher's numbers covers equalities written with numbers only. It does not judge the choice of formula or the reasoning, and it skips equalities whose two sides use different units.
- The working time of a generated test is estimated from the marks of its exercises (9 or 12 minutes per point).
- The default exam date is an estimate and can be edited on the home page.
