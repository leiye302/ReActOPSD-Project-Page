(() => {
  'use strict';
  const host=document.querySelector('#training-curves'),data=window.trainingObservations;
  if(!host||!data)return;
  const metrics=[{title:'Response entropy',unit:'nats',size:'3B',ticks:[.5,.75,1,1.25,1.5],lo:.35,hi:1.60},{title:'Turns per episode',unit:'turns',size:'1.5B',ticks:[16,24,32,40,48],lo:10,hi:50}];
  const colors={'ReActOPSD':'#1279b4','HINT-SD':'#a46103','GRPO+OPSD':'#818996','RLSD':'#168365','GRPO':'#cf552b','SDAR':'#8652b3'};
  const each=Object.keys(colors),x0=43,x1=489,y0=20,y1=242,x=n=>x0+(x1-x0)*n/150;
  const nx=(a)=>Number(a).toFixed(2), y=(a,g)=>y1-(a-g.lo)/(g.hi-g.lo)*(y1-y0);
  const path=(rows,idx,g)=>rows.map((r,i)=>(i&&r[0]===rows[i-1][0]+1?'L':'M')+nx(x(r[0]))+','+nx(y(r[idx],g))).join('');
  const fig=(g,i)=>`<figure class="tc-fig"><div class="tc-cap"><h3>${g.title}</h3><span>ALFWorld · ${g.size}</span></div><svg viewBox="0 0 505 282" role="img" aria-label="${g.title} during training"><defs><clipPath id="tc-plot-${i}"><rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}"/></clipPath><clipPath id="tc-ink-${i}"><rect class="tc-mask" x="${x0-1}" y="0" width="0" height="282"/></clipPath></defs>
    ${g.ticks.map(v=>`<path class="tc-rule" d="M${x0} ${y(v,g)}H${x1}"/><text x="${x0-9}" y="${y(v,g)+4}" text-anchor="end">${i?v:v.toFixed(2)}</text>`).join('')}
    <path class="tc-base" d="M${x0} ${y1}H${x1}"/>${[0,30,60,90,120,150].map(v=>`<text x="${x(v)}" y="${y1+20}" text-anchor="middle">${v}</text>`).join('')}
    <g clip-path="url(#tc-plot-${i})"><g clip-path="url(#tc-ink-${i})">${each.map(k=>{const r=data.charts[i][k];return !r.length?'':`<g data-m="${k}" fill="none" stroke="${colors[k]}"><path opacity=".18" stroke-width=".9" d="${path(r,1,g)}"/><path stroke-width="${k==='ReActOPSD'?2.5:1.9}" stroke-linecap="round" stroke-linejoin="round" d="${path(r,2,g)}"/></g>`;}).join('')}</g></g>
    <line class="tc-head" x1="${x0}" x2="${x0}" y1="${y0}" y2="${y1}"/><text class="tc-axis" x="${x1}" y="280" text-anchor="end">Training step</text></svg></figure>`;
  host.classList.add('training-spread');host.setAttribute('aria-labelledby','training-question');
  host.innerHTML=`<div class="shell"><header><h2 id="training-question">What changes during training?</h2><p class="tc-takeaway">With ReActOPSD, response entropy rises and episodes take fewer turns.</p></header><div class="tc-keys" role="group" aria-label="Highlight a method">${each.map(k=>`<button type="button" data-key="${k}" aria-pressed="false"><i style="--c:${colors[k]}"></i>${k}</button>`).join('')}</div><div class="tc-pair">${metrics.map(fig).join('')}</div><div class="tc-controls"><button type="button" class="tc-play" aria-label="Pause curves">Ⅱ</button><input type="range" min="0" max="150" value="0" aria-label="Synchronized training step"><output>0 / 150</output></div></div>`;
  const svg=[...host.querySelectorAll('svg')],play=host.querySelector('.tc-play'),range=host.querySelector('input'),out=host.querySelector('output');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');let pos=motion.matches?150:0, autoplay=!motion.matches, view=false,globalPause=false, raf=0,prev=null,key=null;
  function draw(){for(const s of svg){s.querySelector('.tc-mask').setAttribute('width',nx(x(pos)-x0+1));const line=s.querySelector('.tc-head');line.setAttribute('x1',nx(x(pos)));line.setAttribute('x2',nx(x(pos)));line.style.opacity=pos<.1||pos>149.8?0:.48;}
    const n=Math.floor(pos);range.value=n;out.textContent=n+' / 150';play.textContent=autoplay?'Ⅱ':pos>=150?'↻':'▶';play.setAttribute('aria-label',autoplay?'Pause curves':pos>=150?'Replay curves':'Play curves');}
  function tick(t){raf=0;if(!view||!autoplay||globalPause||document.hidden||motion.matches){prev=null;return;}
    if(prev!=null)pos=Math.min(150,pos+(t-prev)*150/9000);prev=t;if(pos>=150)autoplay=false;draw();wake();}
  function wake(){if(!raf&&view&&autoplay&&!globalPause&&!motion.matches&&!document.hidden)raf=requestAnimationFrame(tick);}
  function sync(){prev=null;cancelAnimationFrame(raf);raf=0;wake();}
  range.oninput=()=>{autoplay=false;pos=Number(range.value);sync();draw();};play.onclick=()=>{if(globalPause||motion.matches)return;if(pos>=150){pos=0;autoplay=true;}else autoplay=!autoplay;sync();draw();};
  host.querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>{key=key===b.dataset.key?null:b.dataset.key;host.querySelectorAll('[data-key]').forEach(y=>y.setAttribute('aria-pressed',String(y.dataset.key===key)));host.querySelectorAll('[data-m]').forEach(g=>g.style.opacity=!key||g.dataset.m===key?'1':'.13');});
  new IntersectionObserver(([e])=>{view=e.isIntersecting;sync();},{threshold:.16}).observe(host.querySelector('.tc-pair'));
  document.addEventListener('visibilitychange',sync);window.addEventListener('page-motion',e=>{globalPause=!!e.detail?.paused;play.disabled=globalPause||motion.matches;sync();});
  motion.addEventListener('change',()=>{pos=motion.matches?150:0;autoplay=!motion.matches;sync();draw();});play.disabled=motion.matches;draw();
})();
