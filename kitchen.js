(() => {
  'use strict';
  const section = document.querySelector('#kitchen');
  const stage = section.querySelector('.kitchen-view');
  const canvas = document.querySelector('#kitchen-canvas');
  const button = document.querySelector('#kitchen-rethink');
  const buttonText = button.querySelector('span');
  const action = document.querySelector('#kitchen-action');
  const tasks = [...section.querySelectorAll('.kitchen-tasks button')];
  const steps = section.querySelector('.kitchen-steps');
  const pin = stage.querySelector('.decision-pin'), pinLabel = pin.firstElementChild;
  const note = section.querySelector('.decision-note');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const {KitchenRoom:room, KitchenActor:actor, KitchenDoor:door, KitchenPolicy:quick, KitchenService:service} = window;
  if (!room || !actor || !door || !quick || !service) return;
  // Each episode owns its physics and its clock. Switching rooms suspends the
  // previous episode; only the selected simulation receives animation frames.
  const scenes = {
    quick: {policy:quick, setting:'Kitchen', title:'Put the apple in the fridge.', intro:'The agent heads for the counter instead.', alt:'A robot carries an apple to a counter or a fridge.', labels:[]},
    service: {policy:service, setting:'Kitchen', title:'Rinse, chill, then serve.', intro:'The agent rinses the apple but forgets to chill it.', alt:'A robot prepares an apple in a kitchen with a sink, a fridge and a serving plate.', labels:['Rinse','Chill','Serve']},
    library: {policy:window.LibraryEpisode, setting:'Circulation desk', title:'Prepare the blue atlas for pickup.', intro:'Scan the book, fit its band, then deliver it.', alt:'A library robot chooses between a red guide and a blue atlas, scans a book, bands it and takes it to the pickup desk.', labels:['Atlas','Scan','Band','Pickup'], pinAt:s=>s.books.guide.pos},
    glasshouse: {policy:window.GlasshouseEpisode, setting:'Glasshouse', title:'Set both ferns in the shade.', intro:'Move the pots, then water each fern.', alt:'A greenhouse robot moves two potted ferns between the nursery, a sunny bench and a shaded bench, and waters them.', labels:['Lace fern','Sword fern','Water both'], pinAt:()=>[6.58,1.03,1.21]}
  };
  const episodes = new Map();
  let task, scene, world, s;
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
  let scale = 1, left = 0, top = 0, pixelsX = 1, pixelsY = 1;
  let lastEvent, lastPinPosition;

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
    pixelsX = pw/w; pixelsY = ph/h;
    scale = scene.pinAt && w>650 ? Math.min(pw/1015, ph/555) : Math.min(pw/985, ph/525);
    left = (pw-1000*scale)/2; top = (ph-520*scale)/2;
    clear(base);
    if (scene.policy.drawBase) scene.policy.drawBase(base);
    else {
      room.drawBase(base);
      if (task === 'service') room.drawServiceBase(base);
    }
    // Clear intermediate kitchen depth layers when replacing the entire room.
    clear(far); clear(fridge);
    paintedDoor = -1; framed = true;
    paint();
  }
  function paintKitchen() {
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
  }
  function paintDecision() {
    const event = s.firstMistake || null;
    if (event !== lastEvent) {
      lastEvent = event;
      note.replaceChildren();
      if (event) {
        const stamp = document.createElement('strong'), why = document.createElement('span');
        stamp.textContent = 'First mistake · ' + event.time.toFixed(1) + ' s';
        why.textContent = event.detail;
        note.append(stamp, why);
        pinLabel.textContent = event.label;
      }
    }
    // A past mistake remains in the caption. Never mark the robot as currently
    // wrong while it is undoing that mistake or on an error-free run.
    const live = !!event && (s.phase === 'running' || s.phase === 'failed');
    if (pin.hidden === live) pin.hidden = !live;
    if (!live) return;
    const [x,y] = room.project(...scene.pinAt(s));
    const at = 'translate(' + ((left+x*scale)/pixelsX).toFixed(1) + 'px,' + ((top+y*scale)/pixelsY).toFixed(1) + 'px)';
    if (at !== lastPinPosition) { pin.style.transform = at; lastPinPosition = at; }
  }
  function paint() {
    if (!framed) return;
    if (scene.policy.drawFrame) {
      clear(near);
      scene.policy.drawFrame(near, s);
    } else paintKitchen();
    if (lastPhase !== s.phase) {
      lastPhase = section.dataset.phase = s.phase;
      button.disabled = s.phase === 'correcting';
      buttonText.textContent = s.phase === 'success' ? 'Try again' : s.phase === 'correcting' ? 'Correcting' : 'Rethink';
    }
    if (lastAction !== s.action) { lastAction = action.textContent = s.action; }
    paintDecision();
    if (scene.labels.length) {
      const flags = task === 'service' ? [s.rinsed,s.chilled,s.served] : s.milestones;
      const mask = flags.reduce((bits,done,i)=>bits | (Number(!!done)<<i),0);
      if (mask !== lastMilestones) {
        lastMilestones = mask;
        const next = flags.findIndex(done=>!done);
        Array.from(steps.children).forEach((el,i) => {
          el.dataset.done = String(!!flags[i]);
          if (i === next) el.setAttribute('aria-current','step'); else el.removeAttribute('aria-current');
        });
      }
    }
  }
  function tick(now) {
    ticket = 0;
    if (!visible || document.hidden) { lastTime = null; return; }
    if (motion.matches) { reducedEnd(); lastTime = null; return; }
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
    scene = scenes[id];
    if (!episodes.has(id)) episodes.set(id,scene.policy.create(actor.hand));
    task = section.dataset.task = id; world = episodes.get(id); s = world.state;
    section.querySelector('.scene-setting').textContent = scene.setting;
    section.querySelector('#kitchen-title').textContent = scene.title;
    section.querySelector('.kitchen-intro span').textContent = scene.intro;
    canvas.setAttribute('aria-label',scene.alt);
    tasks.forEach(el=>el.setAttribute('aria-pressed', String(el.dataset.task === id)));
    steps.replaceChildren(...scene.labels.map(label=>{
      const li=document.createElement('li'); li.textContent=label; return li;
    }));
    steps.hidden = !scene.labels.length;
    lastAction = lastPhase = lastMilestones = undefined;
    if (framed) size(true);
    refresh();
  }
  const requested = new URLSearchParams(location.search).get('task');
  choose(Object.hasOwn(scenes,requested) && scenes[requested].policy ? requested : 'service');
  tasks.forEach(el=>{
    if (!scenes[el.dataset.task]?.policy) { el.disabled=true; return; }
    el.addEventListener('click',()=>{
      choose(el.dataset.task);
      if (location.protocol !== 'file:') {
        const url = new URL(location.href);
        url.searchParams.set('task',task);
        url.hash = 'demo';
        history.replaceState(history.state,'',url);
      }
    });
  });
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
