# مجال (Majal)

Physics and chemistry for the Algerian baccalaureate (3AS), in Arabic, with interactive 3D labs.
The interface borrows from the Figma editor: a canvas, a layers panel, an inspector, selection frames and flat colour blocks.

![RC circuit lab](public/labs/rc.webp)

## What is inside

| Part | Content |
|---|---|
| Lessons | 25 lessons across the 7 units, with derivations, common mistakes and a quiz |
| 3D labs | 17 scenes driven by the real equations: change a value and the scene, the readings and the chart follow |
| Exercises | 15 original bac-style exercises with a mark for every question |
| Mock exam | 3 exercises scaled to 20 points, timed for the chosen stream |
| Review | Formula flashcards with spaced repetition, formula sheet, Arabic/French/English glossary |

The stream (علوم تجريبية، رياضيات، تقني رياضي) decides which units, exercises and exam length are shown.
Progress is stored in the browser only. After the first visit the app also works offline.

## Run it

Needs Node 22 or newer.

```sh
npm install
npm run dev      # http://localhost:5173
npm test         # physics, content and simulation checks
npm run build    # static site in dist/
npm run build:single   # the whole app in one file, dist/majal.html, opens offline with a double click
```

## Put it online

`dist/` is a plain static site and works from any folder.
For GitHub Pages: open Settings > Pages, choose **GitHub Actions** as the source, then push to `main`. The workflow in `.github/workflows/ci.yml` publishes it.

## Edit the content

- `src/content/u1.md` to `u7.md`: lessons. `exercises.md`, `formulas.md`, `glossary.md`: the rest. Formulas are LaTeX between `$`.
- `src/content/units.ts`: units, streams, exam durations and coefficients.
- `src/physics/index.ts`: the models. `src/sims/defs.ts`: each lab's parameters, readings and charts. `src/three/scenes/`: the 3D scenes.
- `node scripts/thumbs.mjs` redraws the gallery images (needs Playwright and the dev server on port 5199).

## Simplifications to know about

- The kinetics lab uses a first-order model with an illustrative rate constant.
- The esterification lab uses illustrative rate constants. The equilibrium yields follow K = 4 for a primary alcohol.
- Particle counts and sizes are symbolic, not to scale.
- Exercises are original. They are not official past papers.
- The default exam date is an estimate and can be edited on the home page.
