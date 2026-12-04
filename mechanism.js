/* One pass over the two measured SFT probability plates. */
(() => {
  'use strict';
  const root=document.querySelector('#diagnostic'); if(!root)return;
  const base=new URL('assets/mechanism/',document.currentScript?.src||document.baseURI);
  function plate(file,name){return `<figure class="cut-plate"><figcaption>${name}</figcaption><div class="cut-plot"><img src="${new URL(file,base)}" width="261" height="167" alt="Measured marker probability across 128 fixed decisions, steps 0 to 2,000: ${name.toLowerCase()}." decoding="async"><i aria-hidden="true"></i></div></figure>`;}
  root.classList.add('cut-room');root.setAttribute('aria-labelledby','cut-title');root.removeAttribute('aria-label');
  root.innerHTML=`<div class="cut-wrap"><header><h2 id="cut-title">When to rethink.</h2><div class="cut-key" role="img" aria-label="Darker means a higher chance of rethinking, from 0 to 100 percent"><span>Rethink probability</span><b>0%</b><i aria-hidden="true"></i><b>100%</b></div></header>
  <div class="cut-screen"><div class="cut-plates">${plate('proper.png','Proper reasoning')}${plate('wrong.png','Wrong reasoning')}</div></div>
  <div class="cut-transport"><button type="button" class="cut-play" aria-label="Pause heatmaps">Ⅱ</button><input type="range" aria-label="Training step" min="0" max="2000" step="1" value="0"><output aria-live="off">SFT · 0 / 2,000</output></div></div>`;
  const get=s=>root.querySelector(s),screen=get('.cut-screen'),play=get('.cut-play'),range=get('input'),readout=get('output');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),duration=7250,max=2000;
  let globalPause=document.documentElement.dataset.motion==='paused',visible=false;
  let elapsed=(reduced.matches||globalPause)?duration:0,playing=elapsed<duration,raf=0,last=null,shown=-1;
  function draw(){const p=Math.min(1,elapsed/duration),step=Math.round(p*max);if(step===shown)return;shown=step;
    const pct=(step/max*100).toFixed(3)+'%';screen.style.setProperty('--cut-scan',pct);range.style.setProperty('--cut-fill',pct);
    range.value=String(step);const text=step.toLocaleString('en-US')+' / 2,000';readout.textContent='Step '+text;range.setAttribute('aria-valuetext',text+' training steps');
  }
  function buttons(){const disabled=globalPause||reduced.matches;play.disabled=disabled;
    const running=playing&&!disabled,end=elapsed>=duration;play.textContent=running?'Ⅱ':end?'↻':'▶';const label=running?'Pause heatmaps':end?'Replay heatmaps':'Play heatmaps';play.setAttribute('aria-label',label);play.title=label;}
  function canRun(){return visible&&playing&&!globalPause&&!reduced.matches&&!document.hidden;}
  function tick(now){raf=0;if(!canRun()){last=null;return;}if(last!==null)elapsed=Math.min(duration,elapsed+Math.min(now-last,100));last=now;
    if(elapsed>=duration){playing=false;last=null;buttons();}draw();if(canRun())raf=requestAnimationFrame(tick);}
  function sync(){if(raf)cancelAnimationFrame(raf);raf=0;last=null;buttons();if(canRun())raf=requestAnimationFrame(tick);}
  function fromStart(){if(reduced.matches||globalPause)return;elapsed=0;playing=true;draw();sync();}
  play.onclick=()=>{if(globalPause||reduced.matches)return;if(elapsed>=duration){fromStart();return;}playing=!playing;sync();};
  range.oninput=()=>{playing=false;elapsed=duration*Number(range.value)/max;draw();sync();};
  function still(){playing=false;elapsed=duration;shown=-1;draw();}
  reduced.addEventListener('change',e=>{if(e.matches)still();sync();});
  window.addEventListener('page-motion',e=>{globalPause=Boolean(e.detail?.paused);if(globalPause&&matchMedia('(prefers-reduced-motion: reduce)').matches)still();sync();});
  document.addEventListener('visibilitychange',sync);draw();buttons();
  if('IntersectionObserver'in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync();},{threshold:.09}).observe(screen);
  else{visible=true;sync();}
})();
