# ReActOPSD

Interactive project page for *When Teachers Follow Student Errors: Restoring Action-Level Self-Distillation*.

[Visit the project page](https://leiye302.github.io/ReActOPSD-Project-Page/)

After the opening and benchmark overview, [try Rethink in a miniature kitchen](https://leiye302.github.io/ReActOPSD-Project-Page/#kitchen). Watch the agent misplace the apple, or intervene before it does. Its next actions depend on its current position, the apple and the fridge door. This is an original, scripted illustration of an ALFWorld-style task, not a model rollout or an evaluation result. It runs entirely in the browser.

The household before/after examples and paired GenEvolve image comparisons follow. The method diagram, reconsideration heatmaps, training curves and full benchmark table complete the page.

## Run locally

Open `index.html` in a modern browser, or run the following from the repository root with Python 3:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/`. There is no build step. Figures, demo images, fonts and scripts are served locally. The demos support touch, keyboard navigation and the system's reduced-motion setting. Font licenses are in `assets/fonts/`.

Optional: run `node tests/kitchen.cjs` to check the kitchen's state transitions at different intervention times and simulation rates.
