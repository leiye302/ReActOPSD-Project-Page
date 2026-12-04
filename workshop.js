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
  const policyPanel=section.querySelector('.action-distribution');
  const chart=policyPanel && window.ActionDistribution?.mount(policyPanel);
  const policies={library:window.LibraryPolicy,glasshouse:window.GlasshousePolicy,print:window.PrintPolicy};
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const {SceneRig:room, SceneActor:actor} = window;
  if (!room || !actor) return;
  // Each episode owns its physics and its clock. Switching rooms suspends the
  // previous episode; only the selected simulation receives animation frames.
  const scenes = {
    library: {policy:window.LibraryEpisode, setting:'Circulation desk', title:'Prepare the blue atlas for pickup.', intro:'Scan the book, fit its band, then deliver it.', alt:'A library robot chooses between a red guide and a blue atlas, scans a book, bands it and takes it to the pickup desk.', labels:['Atlas','Scan','Band','Pickup'], pinAt:s=>s.books.guide.pos},
    glasshouse: {policy:window.GlasshouseEpisode, setting:'Glasshouse', title:'Set both ferns in the shade.', intro:'Move the pots, then water each fern.', alt:'A greenhouse robot moves two potted ferns between the nursery, a sunny bench and a shaded bench, and waters them.', labels:['Lace fern','Sword fern','Water both'], pinAt:()=>[6.563,1.03,1.21]},
    print: {policy:window.PrintEpisode, setting:'Letterpress atelier', title:'Print two blue waves.', intro:'Match the ink to the proof, then hang both prints to dry.', alt:'In a letterpress studio a robot inks a press, prints two wave patterns on separate sheets and places them on a drying rack.', labels:['Blue ink','First print','Second print'], pinAt:()=>window.PrintEpisode.layout.coral}
  };
  const episodes = new Map();
  let task, scene, world, s;
  // Keep the architectural backdrop cached; only the robot and working props
  // are repainted during playback.
  const layer = document.createElement('canvas');
  layer.setAttribute('aria-hidden','true');
  layer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  stage.insertBefore(layer,canvas);
  canvas.style.position = 'relative';
  const base=layer.getContext('2d'), near=canvas.getContext('2d');
  if (!base || !near) {
    action.textContent = 'This scene needs a browser with Canvas support.';
    return;
  }
  let lastAction, lastPhase, lastMilestones;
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
    for (const el of [layer, canvas]) { el.width = pw; el.height = ph; }
    pixelsX = pw/w; pixelsY = ph/h;
    scale = w>650 ? Math.min(pw/1015, ph/555) : Math.min(pw/985, ph/525);
    left = (pw-1000*scale)/2; top = (ph-520*scale)/2;
    clear(base);
    scene.policy.drawBase(base);
    framed = true;
    paint();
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
    clear(near);
    scene.policy.drawFrame(near, s);
    if (lastPhase !== s.phase) {
      lastPhase = section.dataset.phase = s.phase;
      button.disabled = s.phase === 'correcting';
      buttonText.textContent = s.phase === 'success' ? 'Try again' : s.phase === 'correcting' ? 'Correcting' : 'Rethink';
    }
    if (lastAction !== s.action) { lastAction = action.textContent = s.action; }
    if(policies[task])chart?.draw(policies[task],s);
    paintDecision();
    if (scene.labels.length) {
      const flags = s.milestones;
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
    const showPolicy=!!(chart && policies[id]);
    section.classList.toggle('has-action-policy',showPolicy);
    if(policyPanel)policyPanel.hidden=!showPolicy;
    if(showPolicy)chart.draw(policies[id],s,true);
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
  choose(Object.hasOwn(scenes,requested) && scenes[requested].policy ? requested : 'library');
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
  const intersections=new Map();
  const observer=new IntersectionObserver(entries => {
    for(const e of entries)intersections.set(e.target,e);
    // On a phone the chart sits below the room. Keep the one episode clock
    // running while either is being read, never in a different room or tab.
    const regions=[stage];
    if(chart&&policies[task])regions.push(policyPanel);
    const seen=regions.map(el=>intersections.get(el)).filter(e=>e?.isIntersecting&&e.intersectionRatio>0);
    if(seen.length&&!framed)size();
    visible=seen.some(e=>visible||e.intersectionRatio>=.35);
    refresh();
  }, {threshold:[0,.35]});
  observer.observe(stage);
  if(chart)observer.observe(policyPanel);
  motion.addEventListener('change', refresh);
  document.addEventListener('visibilitychange', refresh);
})();
