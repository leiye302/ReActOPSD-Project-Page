(() => {
  'use strict';
  const section = document.querySelector('#kitchen');
  const stage = section.querySelector('.kitchen-view');
  const canvas = document.querySelector('#kitchen-canvas');
  const button = document.querySelector('#kitchen-rethink');
  const buttonText = button.querySelector('span');
  const action = document.querySelector('#kitchen-action');
  const tasks = [...section.querySelectorAll('.kitchen-tasks button')];
  const steps = section.querySelector('.kitchen-steps'), milestones = [...steps.children];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const {KitchenRoom:room, KitchenActor:actor, KitchenDoor:door, KitchenPolicy:quick, KitchenService:service} = window;
  if (!room || !actor || !door || !quick || !service) return;
  const episodes = {quick:quick.create(actor.hand), service:service.create(actor.hand)};
  const copy = {
    quick:['Put the apple in the fridge.', 'The agent heads for the counter instead.', 'A robot carries an apple to a counter or a fridge.'],
    service:['Rinse, chill, then serve.', 'The agent rinses the apple but forgets to chill it.', 'A robot prepares an apple in a kitchen with a sink, a fridge and a serving plate.']
  };
  let task, world, s;
  // The miniature is lit and painted only once per resize. Moving the robot
  // never requires repainting the floor, tiles, cupboards or window.
  const layers = [0, 1, 2].map(() => {
    const layer = document.createElement('canvas');
    layer.setAttribute('aria-hidden', 'true');
    layer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    stage.insertBefore(layer, canvas);
    return layer;
  });
  canvas.style.position = 'relative';
  const [base, far, fridge, near] = [...layers, canvas].map(el => el.getContext('2d'));
  if (!base || !far || !fridge || !near) {
    action.textContent = 'This scene needs a browser with Canvas support.';
    return;
  }
  let paintedDoor = -1, wasCooling = false, lastAction, lastPhase, lastMilestones;
  let visible = false, framed = false, ticket = 0, lastTime = null;
  let scale = 1, left = 0, top = 0;

  function clear(ctx) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.setTransform(scale, 0, 0, scale, left, top);
  }
  function size(force = false) {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.round(w*dpr), ph = Math.round(h*dpr);
    if (!force && framed && pw === canvas.width && ph === canvas.height) return;
    for (const el of [...layers, canvas]) { el.width = pw; el.height = ph; }
    scale = Math.min(pw/985, ph/525);
    left = (pw-1000*scale)/2; top = (ph-520*scale)/2;
    clear(base); room.drawBase(base);
    if (task === 'service') room.drawServiceBase(base);
    paintedDoor = -1; framed = true;
    paint();
  }
  function paint() {
    if (!framed) return;
    if (s.door !== paintedDoor || s.cooling || wasCooling) {
      clear(fridge);
      room.drawDoor(fridge, s.door);
      if (s.cooling) room.drawCooling(fridge, s);
      paintedDoor = s.door; wasCooling = !!s.cooling;
    }
    // The swinging panel is a separate layer. Compare each object's world
    // position to that plane, then paint the hand/fruit in actor-depth order.
    clear(far); clear(near);
    if (s.water > 0) room.drawWater(far, s);
    const bodyLayer = door.inFront(s.door,s.pose.x,s.pose.z) ? near : far;
    const fruitLayer = s.appleAt !== 'fridge' && door.inFront(s.door,s.applePos[0],s.applePos[2]) ? near : far;
    const behind = (s.applePos[0]-s.pose.x)*43/89 + (s.applePos[2]-s.pose.z) < 0;
    if (behind) actor.apple(fruitLayer, s.applePos);
    actor.draw(bodyLayer, s.pose);
    if (!behind) actor.apple(fruitLayer, s.applePos);
    if (lastPhase !== s.phase) {
      lastPhase = section.dataset.phase = s.phase;
      button.disabled = s.phase === 'correcting';
      buttonText.textContent = s.phase === 'success' ? 'Try again' : s.phase === 'correcting' ? 'Correcting' : 'Rethink';
    }
    if (lastAction !== s.action) { lastAction = action.textContent = s.action; }
    if (task === 'service') {
      const count = Number(s.rinsed) + Number(s.chilled) + Number(s.served);
      if (count !== lastMilestones) {
        lastMilestones = count;
        milestones.forEach((el,i) => {
          el.dataset.done = String(i < count);
          if (i === count) el.setAttribute('aria-current','step'); else el.removeAttribute('aria-current');
        });
      }
    }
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
    for (let i=0; i<3600 && (s.phase === 'running' || s.phase === 'correcting'); i++) world.step(1/30);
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
  function choose(id) {
    if (task === id) return;
    task = section.dataset.task = id; world = episodes[id]; s = world.state;
    const [title, intro, alt] = copy[id];
    section.querySelector('#kitchen-title').textContent = title;
    section.querySelector('.kitchen-intro span').textContent = intro;
    canvas.setAttribute('aria-label',alt);
    tasks.forEach(el=>el.setAttribute('aria-pressed', String(el.dataset.task === id)));
    steps.hidden = id !== 'service';
    lastAction = lastPhase = lastMilestones = undefined;
    if (framed) size(true);
    refresh();
  }
  choose(new URLSearchParams(location.search).get('task') === 'quick' ? 'quick' : 'service');
  tasks.forEach(el=>el.addEventListener('click',()=>{
    choose(el.dataset.task);
    if (location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.searchParams.set('task',task);
      history.replaceState(history.state,'',url);
    }
  }));
  new ResizeObserver(() => { if (visible) size(); }).observe(stage);
  new IntersectionObserver(entries => {
    const entry = entries[entries.length-1];
    if (entry.isIntersecting && !framed) size();
    // Do not spend the first seconds of the episode on a sliver below the fold.
    visible = entry.isIntersecting && (visible || entry.intersectionRatio >= .35);
    refresh();
  }, {threshold: [0, .35]}).observe(stage);
  motion.addEventListener('change', refresh);
  document.addEventListener('visibilitychange', refresh);
})();
