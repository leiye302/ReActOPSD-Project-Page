(() => {
  'use strict';
  const section = document.querySelector('#kitchen');
  const stage = section.querySelector('.kitchen-view');
  const canvas = document.querySelector('#kitchen-canvas');
  const button = document.querySelector('#kitchen-rethink');
  const buttonText = button.querySelector('span');
  const action = document.querySelector('#kitchen-action');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const { KitchenRoom: room, KitchenActor: actor, KitchenPolicy: policy } = window;
  if (!room || !actor || !policy) return;
  const world = policy.create(actor.hand);
  const s = world.state;
  // The miniature is lit and painted only once per resize. Moving the robot
  // never requires repainting the floor, tiles, cupboards or window.
  const layers = [0, 1].map(() => {
    const layer = document.createElement('canvas');
    layer.setAttribute('aria-hidden', 'true');
    layer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    stage.insertBefore(layer, canvas);
    return layer;
  });
  canvas.style.position = 'relative';
  const [base, fridge, fg] = [...layers, canvas].map(el => el.getContext('2d'));
  if (!base || !fridge || !fg) {
    action.textContent = 'This scene needs a browser with Canvas support.';
    return;
  }
  let paintedDoor = -1, appleInside, lastAction, lastPhase;
  let visible = false, framed = false, ticket = 0, lastTime = null;
  let scale = 1, left = 0, top = 0;

  function clear(ctx) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.setTransform(scale, 0, 0, scale, left, top);
  }
  function size() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.round(w*dpr), ph = Math.round(h*dpr);
    if (framed && pw === canvas.width && ph === canvas.height) return;
    for (const el of [...layers, canvas]) { el.width = pw; el.height = ph; }
    scale = Math.min(pw/985, ph/525);
    left = (pw-1000*scale)/2; top = (ph-520*scale)/2;
    clear(base); room.drawBase(base);
    paintedDoor = -1; framed = true;
    paint();
  }
  function paint() {
    if (!framed) return;
    const inside = s.appleAt === 'fridge';
    if (s.door !== paintedDoor || inside !== appleInside) {
      clear(fridge);
      if (inside) actor.apple(fridge, s.applePos);
      room.drawDoor(fridge, s.door);
      paintedDoor = s.door; appleInside = inside;
    }
    clear(fg);
    // Composite fruit on the far side of the robot *before* its silhouette;
    // otherwise a carried apple shows through the back of its head on a turn.
    const behind = (s.applePos[0]-s.pose.x)*43/89 + (s.applePos[2]-s.pose.z) < 0;
    if (!inside && behind) actor.apple(fg, s.applePos);
    actor.draw(fg, s.pose);
    if (!inside && !behind) actor.apple(fg, s.applePos);
    if (lastPhase !== s.phase) {
      lastPhase = section.dataset.phase = s.phase;
      button.disabled = s.phase === 'correcting';
      buttonText.textContent = s.phase === 'success' ? 'Try again' : s.phase === 'correcting' ? 'Rethinking' : 'Rethink';
    }
    if (lastAction !== s.action) { lastAction = action.textContent = s.action; }
  }
  function tick(now) {
    ticket = 0;
    if (!visible || document.hidden) { lastTime = null; return; }
    // Real elapsed time, substepped for continuous contact and endpoint tests.
    // Never catch up hidden-tab time when the visitor returns.
    const elapsed = lastTime === null ? 0 : Math.min(.08, (now-lastTime)/1000);
    lastTime = now;
    const n = Math.ceil(elapsed*90);
    for (let i=0; i<n; i++) world.step(elapsed/n);
    paint();
    if (!motion.matches && s.phase !== 'success' && s.phase !== 'failed') ticket = requestAnimationFrame(tick);
    else lastTime = null;
  }
  function reducedEnd() {
    // Communicate the same before/after and keep the button useful without
    // autoplay for visitors who have explicitly requested reduced motion.
    for (let i=0; i<1800 && (s.phase === 'running' || s.phase === 'correcting'); i++) world.step(1/60);
    paint();
  }
  function refresh() {
    if (ticket) cancelAnimationFrame(ticket);
    ticket = 0; lastTime = null;
    if (!visible || document.hidden) return;
    size();
    if (motion.matches) reducedEnd();
    else if (s.phase !== 'failed' && s.phase !== 'success') ticket = requestAnimationFrame(tick);
  }
  button.addEventListener('click', () => {
    if (s.phase === 'success') world.reset();
    else world.rethink();
    paint(); refresh();
  });
  new ResizeObserver(() => { if (visible) size(); }).observe(stage);
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !framed) size();
    // Do not spend the first seconds of the episode on a sliver below the fold.
    visible = entry.isIntersecting && (visible || entry.intersectionRatio >= .35);
    refresh();
  }, {threshold: [0, .35]}).observe(stage);
  motion.addEventListener('change', refresh);
  document.addEventListener('visibilitychange', refresh);
})();
