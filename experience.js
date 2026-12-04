(() => {
  'use strict';
  const one=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
  const pref=matchMedia('(prefers-reduced-motion: reduce)');
  const menu=one('#chapters-menu'), menuToggle=one('#chapters-toggle');
  const menuState=s=>{menu.hidden=!s; menuToggle.setAttribute('aria-expanded',String(s));};
  menuToggle.onclick=()=>menuState(menu.hidden);
  menu.addEventListener('click',()=>menuState(false));
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('.chapters'))menuState(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){menuState(false);menuToggle.focus();}});
  function applyMotion(){
    const paused=pref.matches;
    document.documentElement.dataset.motion=paused?'paused':'playing';
    window.ReActHero?.setPaused(paused);
    window.dispatchEvent(new CustomEvent('page-motion',{detail:{paused}}));
  }
  pref.addEventListener('change',applyMotion);
  // Let the navigation pick up the projected surface underneath it, including on direct links.
  const head=one('.topbar');
  let travelTimer;
  document.addEventListener('click',e=>{
    const link=e.target.closest('a[href^="#"]');if(!link||pref.matches||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    document.documentElement.classList.add('chapter-jump');clearTimeout(travelTimer);
    travelTimer=setTimeout(()=>document.documentElement.classList.remove('chapter-jump'),1000);
  });
  let scrollPending=false;
  function syncSurface(){
    scrollPending=false;
    const probe=Math.min(52,innerHeight*.075);
    const dark=['studio'].some(id=>{const r=document.getElementById(id)?.getBoundingClientRect();return r&&r.top<=probe&&r.bottom>probe;});
    head.dataset.surface=dark?'night':'day';
  }
  function onScroll(){if(!scrollPending){scrollPending=true;requestAnimationFrame(syncSurface);}}
  document.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll);window.addEventListener('load',onScroll);syncSurface();
  // On a direct projection-room link, don't leave the tail of the white atlas
  // showing while fonts/images and the narrower chart layout settle.
  let anchorTicket=0;
  function enterScreening(){
    const ticket=++anchorTicket;if(location.hash!=='#screening')return;
    const align=()=>{if(ticket!==anchorTicket||location.hash!=='#screening')return;
      const node=one('#studio'),top=node.getBoundingClientRect().top;
      if(Math.abs(top)>1)window.scrollTo({top:scrollY+top,behavior:'instant'});syncSurface();};
    requestAnimationFrame(()=>requestAnimationFrame(align));document.fonts?.ready.then(align);
    setTimeout(align,240);setTimeout(align,640);
  }
  for(const ev of ['wheel','touchstart','pointerdown','keydown'])window.addEventListener(ev,()=>{anchorTicket++;},{passive:true});
  window.addEventListener('hashchange',enterScreening);window.addEventListener('load',enterScreening);enterScreening();
  applyMotion();
})();
