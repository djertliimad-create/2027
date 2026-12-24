# مجال (Majal)

Physics and chemistry for the Algerian baccalaureate (3AS), in Arabic, with interactive 3D labs.
The interface borrows from the Figma editor: a canvas, a layers panel, an inspector, selection frames and flat colour blocks.

![RC circuit lab](public/labs/rc.webp)

## What is inside

| Part | Content |
|---|---|
| Lessons | 30 lessons in 6 units, with derivations, lab protocols, common mistakes and a quiz. 5 extra lessons are kept apart |
| 3D labs | 17 scenes driven by the real equations: change a value and the scene, the readings and the chart follow |
| Exercises | 140 exercises with a mark for every question: reworded bac questions, model tests and teachers' series (units 1 to 3) and original ones. Graphs are drawn on millimetre paper and read by counting divisions |
| Mock exam | 3 exercises scaled to 20 points, timed for the chosen stream |
| Review | Formula flashcards with spaced repetition, formula sheet, Arabic/French/English glossary |

Units, topics, notation and constants follow the course summary « ملخصات العلوم الفيزيائية » by Ben Filali Kamel (2022–2023), which covers all three streams.
The text here is written for this app: the summary itself is not in this repository, and its author has not reviewed the app.
The bac questions, model tests and series of units 1 to 3 come from the files of Bentabet Mokhtar, Fekrache Ilyes, Mahfoud Saber, Guezouri Abdelkader, Saidi Khaled, Meddour Seif Eddine and the colleagues named with each exercise. Statements, solutions and graphs were rewritten and recomputed for this app; the authors have not reviewed them.
Topics outside the summary (hydrogen atom, electrolysis, oscillations) are tagged « خارج الملخص » and do not count towards progress, the mock exam or the daily cards.

The stream (علوم تجريبية، رياضيات، تقني رياضي) decides which units, exercises and exam length are shown.
Progress is stored in the browser only. After the first visit the app also works offline.

## Run it

Needs Node 22 or newer.

```sh
npm install
npm run dev      # http://localhost:5173
npm test         # physics, content and simulation checks; recomputes every numeric equality in the text
npm run build    # static site in dist/
npm run build:single   # the whole app in one file, dist/majal.html, opens offline with a double click
```

## Put it online

`dist/` is a plain static site and works from any folder.
For GitHub Pages: open Settings > Pages, choose **GitHub Actions** as the source, then push to `main`. The workflow in `.github/workflows/ci.yml` publishes it.

## Edit the content

- `src/content/u1.md` to `u7.md`: lessons, in the order of the summary. `exercises.md`, `x1.md`, `x2.md` and `x3.md` (bac questions, model tests and series of units 1 to 3), `formulas.md`, `glossary.md`: the rest. Formulas are LaTeX between `$`.
- `src/content/units.ts`: units, streams, exam durations and coefficients.
- `src/figures/`: the drawings. `graph.tsx` draws graphs on millimetre paper, `g1.tsx`, `g2.tsx` and `g3.tsx` hold their scales and data; every graph `id` with a projection also gives `id-s` for the solution.
- `src/physics/index.ts`: the models. `src/sims/defs.ts`: each lab's parameters, readings and charts. `src/three/scenes/`: the 3D scenes.
- `node scripts/thumbs.mjs` redraws the gallery images (needs Playwright and the dev server on port 5199).

## Simplifications to know about

- The conductivity curve in the titration lab is corrected for dilution, so its two parts are straight lines.
- The fission lab draws two of the three neutrons released by each fission.
- The kinetics lab uses a first-order model with an illustrative rate constant.
- The esterification lab uses illustrative rate constants. The equilibrium yields follow K = 4 for a primary alcohol.
- Particle counts and sizes are symbolic, not to scale.
- Bac questions are reworded. They are not the official papers, and the marks per question are ours.
- The default exam date is an estimate and can be edited on the home page.
