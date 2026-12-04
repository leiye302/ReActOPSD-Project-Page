/* ReActOPSD · Figure 1, author artwork. Only the reveal mask is animated. */
(() => {
  'use strict';
  const host=document.getElementById('results');
  if(!host)return;
  host.classList.add('ta-section'); host.setAttribute('aria-labelledby','atlas-heading');
  const root='assets/teaser/', src=root+'atlas.svg';
  host.innerHTML=`<div class="ta-wrap"><header class="ta-heading"><h2 id="atlas-heading">Ahead on all five benchmarks.</h2></header>
    <figure class="ta-figure">
      <a class="ta-art-link" href="${src}" target="_blank" rel="noopener" aria-label="Enlarge the benchmark figure and legend">
      <svg class="ta-stage" viewBox="0 0 936.0102 588.3389" role="img" aria-labelledby="atlas-image-title atlas-image-desc">
        <title id="atlas-image-title">Five-benchmark result atlas</title><desc id="atlas-image-desc">Thirty-seven labeled bars in six sectors. Each sector has its own radial scale.</desc>
        <defs><mask id="atlas-intro" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="0" y="0" width="937" height="589" style="mask-type:alpha"><circle id="atlas-core" cx="305.82834" cy="296.0319" r="0" fill="white"/><g id="atlas-bars" fill="white"></g><rect id="atlas-key" x="638" y="0" width="298.02" height="588.35" fill="white" opacity="0"/></mask></defs>
        <g id="atlas-projection" visibility="hidden"><circle id="atlas-anticipation" cx="305.82834" cy="296.0319" r="116" fill="none" stroke="#9c96bd" stroke-width=".85" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" opacity="0" transform="rotate(-90 305.82834 296.0319)" aria-hidden="true"/>
        <image id="atlas-art" href="${src}" width="936.0102" height="588.3389" mask="url(#atlas-intro)"/>
        </g></svg></a>
    </figure>
    <div class="ta-scores ta-visually-hidden"></div>
    <dialog class="ta-sheet" aria-label="Enlarged benchmark chart and original legend"><button type="button" class="ta-dismiss" aria-label="Close enlarged figure"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button><div class="ta-sheet-scroll" tabindex="0" aria-label="Pan the enlarged figure; arrow keys scroll"><img class="ta-original" src="${src}" loading="lazy" alt="Complete benchmark chart and legend from the paper"></div></dialog></div>`;

  const info=[
    ['ALFWorld · success (%)',['Vanilla','GRPO','HINT-SD','GRPO+OPSD','RLSD','SDAR','ReActOPSD'],[7.86,69.29,12.14,70,65,72.14,90.71]],
    ['GenEvolve · KScore × 100',['Qwen-Image','GRPO','GenEvolve','ReActOPSD'],[39.70,45.56,46.43,49.23]],
    ['WebShop · score × 100',null,[31.26,74.73,17.05,69.92,71.73,72.77,81.26]],
    ['WebShop · success (%)',null,[20,64.29,7.86,57.86,61.43,62.86,71.43]],
    ['Search-QA · average EM (%)',null,[12.56,17.83,12.46,17.28,15.51,17.11,35.89]],
    ['EB-Nav · success (%)',['VP+GRPO','VP+GiGPO','VP+SRGPO','VP+SRGPO+OPSD','ReActOPSD'],[28.33,30,80,76.67,83.33]]
  ];
  host.querySelector('.ta-scores').innerHTML='<p>The paper uses a separate radial scale for each sector. Compare bars within a sector. Text tasks: Qwen2.5-1.5B-Instruct.</p>'+info.map(([metric,methods,values])=>'<table><caption>'+metric+'</caption><tbody>'+(methods||info[0][1]).map((m,i)=>'<tr><th scope="row">'+m+'</th><td>'+values[i].toFixed(2)+'</td></tr>').join('')+'</tbody></table>').join('');

  const $=s=>host.querySelector(s),svg=$('.ta-stage'),art=$('#atlas-art'),core=$('#atlas-core'),key=$('#atlas-key'),wrap=$('#atlas-bars');
  // Angles and tips extracted from the original 37 vector bar silhouettes by
  // assets/teaser/build_figure.py. This array only partitions the reveal; it
  // never specifies the bar shapes or the printed labels.
  const polar=[[.51,245.68],[7.89,248.18],[16.8,255.33],[24.05,319.47],[34.99,178.47],[48.24,264.62],[59.84,277.4],[72.02,318.7],[83.21,174.58],[92.58,217.81],[102.21,268.06],[111.75,273.45],[122.03,276.36],[131.57,282.23],[140.16,302.28],[151.52,153.34],[160.85,201.68],[170.44,264.4],[179.97,278.59],[189.8+0.45,284.06],[199.77,289.81],[208.34,318.58],[219.74,214.64],[229.04,215.73],[238.6,229.31],[248.86,236.3],[257.59,237.45],[267.84,239.7],[276.33,308.38],[288.36,166.86],[297.55,183.51],[305.95,253.63],[315.3,286.7],[324.2,319.95],[335.23,151.35],[343.58,166.02],[351.6,231.1]];
  const cx=305.82834,cy=296.0319,r0=118,duration=4050,n=polar.length;
  const bars=polar.map(([angle,tip],i)=>{
    const a=(angle+(i?polar[i-1][0]:polar[n-1][0]-360))*.5-.08;
    const b=(angle+(i<n-1?polar[i+1][0]:polar[0][0]+360))*.5+.08;
    const p=document.createElementNS('http://www.w3.org/2000/svg','path');wrap.append(p);
    const rad=x=>x*Math.PI/180;return {p,tip,ax:Math.sin(rad(a)),ay:-Math.cos(rad(a)),bx:Math.sin(rad(b)),by:-Math.cos(rad(b)),order:((i+3)%n)};
  });
  function clamp(x){return Math.min(1,Math.max(0,x));}
  function smooth(x){const v=clamp(x);return v*v*(3-2*v);}
  let elapsed=0,complete=false,seen=false,started=false,pause=document.documentElement.dataset.motion==='paused',last=null,raf=0,loaded=false,checkRaf=0;
  const narrow=matchMedia('(max-width:670px)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const projection=$('#atlas-projection'),lead=$('#atlas-anticipation');
  host.dataset.atlasState='waiting';
  function frame(ms){
    if(ms>=duration){lead.setAttribute('opacity','0');art.removeAttribute('mask');projection.setAttribute('visibility','visible');complete=true;host.dataset.atlasState='complete';return;}
    lead.setAttribute('stroke-dashoffset',String(1-smooth(ms/500)));
    lead.setAttribute('opacity',String(.7*smooth(ms/110)*(1-smooth((ms-500)/360))));
    core.setAttribute('r',String((r0+2)*smooth((ms-140)/620)));
    key.setAttribute('opacity',String(smooth((ms-1050)/1250)));
    for(const b of bars){
      const t=smooth((ms-810-b.order*19)/1820),r=r0+(b.tip-r0)*t;
      if(!t){if(b.p.hasAttribute('d'))b.p.removeAttribute('d');continue;}
      b.p.setAttribute('d',`M${cx},${cy}L${cx+r*b.ax},${cy+r*b.ay}A${r},${r} 0 0 1 ${cx+r*b.bx},${cy+r*b.by}Z`);
    }
  }
  function tick(now){raf=0;if(!seen||pause||reduced.matches||document.hidden||!loaded||complete){last=null;return;}
    if(!started){started=true;projection.setAttribute('visibility','visible');host.dataset.atlasState='playing';}
    if(last!==null)elapsed=Math.min(duration,elapsed+Math.min(now-last,100));last=now;frame(elapsed);
    if(!complete)raf=requestAnimationFrame(tick);
  }
  function sync(){cancelAnimationFrame(raf);raf=0;last=null;
    if(complete||!loaded)return;
    if(reduced.matches||(pause&&seen&&!started)){elapsed=duration;frame(duration);return;}
    if(seen&&!pause&&!document.hidden){host.dataset.atlasState=started?'playing':'waiting';raf=requestAnimationFrame(tick);}
    else host.dataset.atlasState=started?'paused':'waiting';
  }
  function visibility(){
    if(complete)return;
    const r=svg.getBoundingClientRect(),vh=document.documentElement.clientHeight||innerHeight,top=Math.min(vh*.1,60),bottom=vh-Math.min(vh*.04,28);
    const capacity=Math.min(r.height,bottom-top),overlap=Math.max(0,Math.min(r.bottom,bottom)-Math.max(r.top,top));
    // Use the actual drawing, not just the section headline. A sliver at the
    // fold must never start the show. Scale by available space for short
    // windows and landscape phones, rather than an unreachable area ratio.
    const scrolled=scrollY>2||location.hash==='#results'||location.hash==='#atlas-heading';
    const middle=r.top+r.height*.50;
    const ready=capacity>0&&scrolled&&overlap>=capacity*(started?.32:.67)&&
      (started||(middle>=top+10&&middle<=bottom-10));
    if(ready!==seen){seen=ready;sync();}
  }
  function queueVisibility(){if(complete||checkRaf)return;checkRaf=requestAnimationFrame(()=>{checkRaf=0;visibility();});}
  function resize(){
    svg.setAttribute('viewBox',narrow.matches?'0 0 618 588.3389':'0 0 936.0102 588.3389');
    queueVisibility();
  }
  const dialog=$('.ta-sheet'),trigger=$('.ta-art-link'),scroller=$('.ta-sheet-scroll');
  trigger.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!dialog.showModal)return;
    e.preventDefault();dialog.showModal();
    const width=$('.ta-original').getBoundingClientRect().width;
    scroller.scrollTo(Math.max(0,width*.327 - scroller.clientWidth/2),0);
    scroller.focus({preventScroll:true});
  });
  $('.ta-dismiss').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>trigger.focus({preventScroll:true}));
  if('IntersectionObserver' in window)new IntersectionObserver(queueVisibility,{threshold:[0,.15,.32,.5,.67,.8,1]}).observe(svg);
  window.addEventListener('scroll',queueVisibility,{passive:true});window.addEventListener('resize',queueVisibility,{passive:true});
  window.addEventListener('hashchange',queueVisibility);window.addEventListener('pageshow',queueVisibility);
  window.addEventListener('page-motion',e=>{pause=Boolean(e.detail?.paused);sync();});
  reduced.addEventListener('change',sync);narrow.addEventListener('change',resize);document.addEventListener('visibilitychange',sync);
  // A large, exact SVG may take a moment to parse on mobile. Time the reveal
  // from image readiness, rather than letting it play against an empty panel.
  function ready(){if(loaded)return;loaded=true;visibility();sync();}
  art.addEventListener('load',ready,{once:true});
  const pre=new Image();pre.onload=()=>{if(pre.decode)pre.decode().then(ready,ready);else ready();};pre.src=src;
  resize();frame(0);sync();
})();
