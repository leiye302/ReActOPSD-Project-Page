# ReActOPSD

Interactive project page for *When Teachers Follow Student Errors: Restoring Action-Level Self-Distillation*.

[Visit the project page](https://leiye302.github.io/ReActOPSD-Project-Page/)

The opening follows one thought about a closed fridge to two possible actions. [How ReActOPSD works](https://leiye302.github.io/ReActOPSD-Project-Page/#approach) explains what changes at that fork: the agent keeps its reasoning and learns when to emit `<RETHINK>` and which action to take next. Hindsight hints are for the teacher during training, not the agent at test time.

After the benchmark overview, [see the evidence](https://leiye302.github.io/ReActOPSD-Project-Page/#action-lock-in) from Figure 2: in 149 of 200 ALFWorld decisions (74.5%), the mean absolute teacher–student log-probability gap on the sampled action was below 0.02 nat per action token. A separate fixed-state comparison shows how the chance of picking up a knife changes under correct, removed and wrong reasoning; these probabilities are not task success rates. The [training pipeline](https://leiye302.github.io/ReActOPSD-Project-Page/#method) follows before the demos.

Then try Rethink in three miniature environments:

- [Library](https://leiye302.github.io/ReActOPSD-Project-Page/?task=library#demo): the robot chooses a red travel guide instead of the requested blue atlas. It can scan and band a book perfectly and still put the wrong one on hold.
- [Glasshouse](https://leiye302.github.io/ReActOPSD-Project-Page/?task=glasshouse#demo): the robot chooses the sunny bench for two shade-loving ferns. A late intervention must move both pots, but the water they have already received still counts.
- [Print studio](https://leiye302.github.io/ReActOPSD-Project-Page/?task=print#demo): a letterpress edition calls for two blue waves. If the robot loads coral ink, both impressions come out wrong. Correcting a finished edition takes fresh paper, a clean press and two new impressions; the spoiled sheets remain visible in the recycling cart.

Press **Rethink** while the robot works or after it fails. The simulation keeps its position, the items and completed work; only the plan changes. Switching tasks suspends each episode until you return. These are original, scripted illustrations inspired by ALFWorld-style household tasks, not recorded benchmark episodes or live model inference. All run entirely in the browser.

In each scene, a pin marks the first wrong choice on the book, irrigation selector or ink well itself. The caption remembers when it happened, even after correction. Intervene before that choice and no mistake is recorded.

All three scenes show an **illustrative action distribution** synchronized to the robot, not model scores or benchmark data. Press Rethink to see which action takes over; a marker preserves the earlier choice. The first repair depends on the scene as it stands: a fern already watered only needs moving, while a coral impression must be recycled, not recoloured. Switching scenes also switches the chart to that episode's own state.

The household before/after examples and paired GenEvolve image comparisons follow. Reconsideration heatmaps, training curves and the full benchmark table complete the page.

## Run locally

Open `index.html` in a modern browser, or run the following from the repository root with Python 3:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/`. There is no build step. Figures, demo images, fonts and scripts are served locally. The demos support touch, keyboard navigation and the system's reduced-motion setting. Font licenses are in `assets/fonts/`.

Optional: run `node tests/scenes.cjs` and `node tests/print.cjs` to check scene recovery; `node tests/library-policy.cjs` and `node tests/workshop-policies.cjs` check decision synchronization, intervention transitions and probability totals.
