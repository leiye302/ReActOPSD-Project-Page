# ReActOPSD

Interactive project page for *When Teachers Follow Student Errors: Restoring Action-Level Self-Distillation*.

[Visit the project page](https://leiye302.github.io/ReActOPSD-Project-Page/)

The animated opening and benchmark figure lead into two demos: household actions in ALFWorld, then paired image generations from GenEvolve and ReActOPSD. The method diagram, reconsideration heatmaps and training curves follow. The page ends with the full benchmark comparison.

## Run locally

Open `index.html` in a modern browser, or run the following from the repository root with Python 3:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/`. There is no build step. Figures, demo images, fonts and scripts are served locally. The demos support touch, keyboard navigation and the system's reduced-motion setting. Font licenses are in `assets/fonts/`.
