# ReActOPSD

Interactive project page for *When Teachers Follow Student Errors: Restoring Action-Level Self-Distillation*.

[Visit the project page](https://leiye302.github.io/ReActOPSD-Project-Page/)

After the benchmark overview, [try Rethink in a miniature kitchen](https://leiye302.github.io/ReActOPSD-Project-Page/#kitchen). In **Meal prep**, the agent washes an apple but serves it warm. Intervene while it works or after it fails: it keeps the progress it has made, chills the fruit behind a closed fridge door, then retrieves it and serves it cold. The [quick task](https://leiye302.github.io/ReActOPSD-Project-Page/?task=quick#kitchen) is still available. Switching tasks preserves each episode.

These original, scripted ALFWorld-style scenarios illustrate action correction; they are not recorded benchmark episodes or live model inference. Both run entirely in the browser. The robot uses a hands-free floor sensor beside the fridge, outside the sweep of the door.

The household before/after examples and paired GenEvolve image comparisons follow. The method diagram, reconsideration heatmaps, training curves and full benchmark table complete the page.

## Run locally

Open `index.html` in a modern browser, or run the following from the repository root with Python 3:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/`. There is no build step. Figures, demo images, fonts and scripts are served locally. The demos support touch, keyboard navigation and the system's reduced-motion setting. Font licenses are in `assets/fonts/`.

Optional: run `node tests/kitchen.cjs` to check the kitchen's state transitions at different intervention times and simulation rates.
