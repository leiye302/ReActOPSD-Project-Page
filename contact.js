/* One recorded ALFWorld action per pair; only the before/after divider moves. */
(() => {
  'use strict';
  const host=document.getElementById('field'); if(!host)return;
  const shots=[
    {id:'lamp',title:'Lamp',task:'Examine the pillow under the light.',before:'The lamp is off; the pillow is held.',after:'The lamp is lit; the pillow is still held.'},
    {id:'book',title:'Books',task:'Place the second book on the desk.',before:'A second book is held in front of the desk.',after:'Both books are on the desk.'},
    {id:'glass',title:'Bottles',task:'Place both glass bottles on the shelf.',before:'The second glass bottle is held in front of the shelf.',after:'Both glass bottles are on the shelf.'}
  ];
  const file=(id,side)=>'assets/field/'+id+'-'+side+'.webp';
  host.classList.add('contact-section');host.setAttribute('aria-labelledby','contact-title');
  host.innerHTML='<div class="contact-shell"><div class="contact-type">'+
    '<h2 id="contact-title">What one action changes.</h2><p class="contact-task"></p>'+
    '<div class="contact-index" role="group" aria-label="Choose an action">'+shots.map((s,i)=>'<button type="button" data-cut="'+i+'" aria-pressed="'+(!i)+'">'+s.title+'</button>').join('')+'</div></div>'+
    '<figure class="contact-figure"><div class="contact-gate" data-case="lamp" data-state="before"><img class="contact-before" src="'+file(shots[0].id,'before')+'" loading="lazy" decoding="async" alt="'+shots[0].before+'"><div class="contact-mask"><img class="contact-after" alt=""></div><span class="contact-label contact-left" hidden>After</span><span class="contact-label contact-right">Before</span><div class="contact-seam" aria-hidden="true"><b>‹ ›</b></div><input class="contact-range" type="range" min="0" max="100" value="0" step="1" aria-label="Reveal the after image"></div></figure></div>';
  const q=s=>host.querySelector(s), all=s=>Array.from(host.querySelectorAll(s));
  const range=q('.contact-range'),gate=q('.contact-gate');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const duration=2300,beforeHold=500,afterHold=800,returnHold=600,inspectHold=2300;
  const cache=new Map(),left=q('.contact-left'),right=q('.contact-right'),buttons=all('[data-cut]');
  let selected=0,state='before',ratio=0,visible=false,frame=0,prev=null,ticket=0,globalPause=document.documentElement.dataset.motion==='paused',installed=null;
  let elapsed=0,origin=0,target=1,heldPointer=null;
  function setSplit(n){
    ratio=Math.max(0,Math.min(1,n));const pc=100*ratio;
    gate.style.setProperty('--contact-p',pc+'%');range.value=String(Math.round(pc));
    range.setAttribute('aria-valuetext',pc===0?'Before':pc===100?'After':Math.round(pc)+'% after');
    // The after layer is revealed from the left. Only label a region large enough to display it.
    left.hidden=ratio<.16;right.hidden=ratio>.84;gate.classList.toggle('contact-mid',ratio>0&&ratio<1);
    q('.contact-before').setAttribute('aria-hidden',String(ratio===1));q('.contact-after').setAttribute('aria-hidden',String(ratio===0));
  }
  function setMode(next){
    state=next;elapsed=0;gate.dataset.state=state;
    range.disabled=state==='loading'||state==='unavailable';
  }
  function canRun(){return visible&&installed===shots[selected].id&&state!=='loading'&&state!=='unavailable'&&heldPointer===null&&!globalPause&&!document.hidden&&!reduced.matches;}
  function wake(){if(frame)cancelAnimationFrame(frame);frame=0;prev=null;if(canRun())frame=requestAnimationFrame(tick);}
  function play(end){origin=ratio;target=end;setMode(end===1?'playing':'returning');}
  function land(){setSplit(target);setMode(target===1?'after':'returned');}
  function tick(now){
    frame=0;if(!canRun()){prev=null;return;}
    elapsed+=prev===null?0:now-prev;prev=now;
    if(state==='before'&&elapsed>=beforeHold){play(1);}
    else if(state==='playing'||state==='returning'){
      const t=Math.min(1,elapsed/Math.max(1,duration*Math.abs(target-origin)));
      if(t<1)setSplit(origin+(target-origin)*t*t*(3-2*t));
      else{land();if(target===1)load(shots[(selected+1)%shots.length]).catch(()=>{});}
    }else if(state==='after'&&elapsed>=afterHold){play(0);}
    else if(state==='returned'&&elapsed>=returnHold){choose((selected+1)%shots.length);return;}
    else if(state==='inspecting'&&elapsed>=inspectHold){play(ratio===0?1:ratio===1?0:target);}
    frame=requestAnimationFrame(tick);
  }
  function load(s){
    if(cache.has(s.id))return cache.get(s.id);
    const pair=Promise.all(['before','after'].map(side=>{
      const img=new Image();img.className='contact-'+side;img.alt=s[side];
      return new Promise((resolve,reject)=>{img.onload=()=>{(img.decode?img.decode():Promise.resolve()).then(()=>resolve(img),reject);};img.onerror=reject;img.src=file(s.id,side);});
    }));
    cache.set(s.id,pair);pair.catch(()=>cache.delete(s.id));return pair;
  }
  async function choose(index,{manual=false}={}){
    selected=index;const s=shots[index],rev=++ticket;
    setMode('loading');wake();
    try{
      const [before,after]=await load(s);if(rev!==ticket)return;
      if(installed!==s.id){q('.contact-before').replaceWith(before);q('.contact-after').replaceWith(after);installed=s.id;}
      gate.dataset.case=s.id;q('.contact-task').textContent=s.task;
      buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===index)));
      target=1;setSplit(manual&&reduced.matches?1:0);
      if(manual&&!reduced.matches)play(1);else setMode(ratio===1?'after':'before');
      wake();
    }catch{if(rev!==ticket)return;setMode('unavailable');q('.contact-task').textContent='This image pair could not be loaded. Select the action to retry.';}
  }
  function inspect(){if(state==='after')target=0;else if(state==='returned')target=1;setMode('inspecting');wake();}
  range.addEventListener('pointerdown',e=>{heldPointer=e.pointerId;inspect();});
  range.addEventListener('input',()=>{setSplit(Number(range.value)/100);inspect();});
  function release(e){if(heldPointer===null||(e.pointerId!=null&&e.pointerId!==heldPointer))return;heldPointer=null;wake();}
  window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);window.addEventListener('blur',release);
  buttons.forEach((b,n)=>{b.onclick=()=>choose(n,{manual:true});b.onkeydown=e=>{if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;e.preventDefault();const j=e.key==='Home'?0:e.key==='End'?shots.length-1:(n+(e.key==='ArrowRight'?1:shots.length-1))%shots.length;choose(j,{manual:true});buttons[j].focus();};});
  if('IntersectionObserver'in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting&&e.intersectionRatio>=.12;wake();},{threshold:[0,.12]}).observe(gate);else visible=true;
  window.addEventListener('page-motion',e=>{globalPause=!!e.detail?.paused;wake();});document.addEventListener('visibilitychange',wake);
  reduced.addEventListener?.('change',()=>{if(reduced.matches&&(state==='playing'||state==='returning'))land();wake();});
  q('.contact-task').textContent=shots[0].task;choose(0);
})();
