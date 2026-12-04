/*
 * Decision currents. One source, one junction, two simultaneous continuations.
 * This is an original, procedural illustration, not a recorded entropy trace.
 */
(() => {
  'use strict';
  const canvas = document.querySelector('#route-art');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi,v));
  const mix = (a,b,k) => a + (b-a)*k;
  const smooth = (a,b,x) => { const f=clamp((x-a)/(b-a));return f*f*(3-2*f); };
  const rnd = (x) => {const f=Math.sin(x*74.24+12.715)*456.123; return f-Math.floor(f);};
  const fork = .42, duration = 5.9, rest=.24;
  let w=1,h=1,ratio=1,paused=false,visible=true,t=0,age=0,raf=0,stamp=0;
  const aperture=.68,stage=canvas.closest('.flow-stage');
  let dirty=true;
  const lanes = [[],[],[]], palettes=[[],[],[]],phase=[];
  let ni=0, npoints=0;
  function resize() {
    const box=canvas.getBoundingClientRect();
    if(!box.width||!box.height)return;
    w=box.width;h=box.height;ratio=Math.min(Math.max(devicePixelRatio||1,1.6),2);
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ni = w<600?80:132;
    npoints = w<600?66:93;
    for(let k=0;k<3;k++) {
      lanes[k].length=0;palettes[k].length=0;
      for(let j=0;j<npoints;j++)lanes[k].push(new Float64Array(10));
      for(let i=0;i<ni;i++){
        const u=2*i/(ni-1)-1;
        if(!k)phase[i]=[Math.cos(u*2.9),Math.sin(u*2.9),Math.cos(u*2.4),Math.sin(u*2.4)];
        const g=ctx.createLinearGradient(0,0,w,0);
        const shimmer = .5+.5*Math.sin(u*9.3-1);
        const rough = (rnd(i+1)-.5)*.22;
        const col=(v,a)=>{v=clamp(v+rough); return 'rgba('+Math.round(mix(63,211,v))+','+Math.round(mix(73,218,v))+','+Math.round(mix(88,230,v))+','+a+')';};
        g.addColorStop(0,col(.30+.52*shimmer,.70));g.addColorStop(.13,col(.2+.37*(1-shimmer),.74));g.addColorStop(.25,col(.4+.52*shimmer,.72));g.addColorStop(.39,col(.27+.37*shimmer,.77));
        g.addColorStop(.445,col(.27+.37*shimmer,.77));
        if(k!==2){g.addColorStop(.68,col(.1+.38*shimmer,.75));g.addColorStop(1,col(.35+.4*(1-shimmer),.65));}
        else {
          g.addColorStop(.51,'rgba(115,155,195,.82)');
          const push=(x,strength,luma)=>{
            const f=clamp(luma+rough);
            g.addColorStop(x,'rgba('+Math.round(mix(7,136,f))+','+Math.round(mix(69,213,f))+','+Math.round(mix(222,255,f))+','+strength+')');
          };
          push(.62,.90,.23+.51*shimmer);push(.75,.94,.05+.49*shimmer);push(.87,.96,.09+.54*(1-shimmer));push(1,.87,.12+.63*shimmer);
        }
        palettes[k][i]=g;
      }
    }
    dirty=true;render();wake();
  }
  // The projected cross-sections twist along the stream. At the junction both
  // branches share exactly the incoming ribbon's cross-section and tangent.
  function sections(k) {
    const a=k===0?-.025:fork,b=k===0?fork:1.025;
    const buf=lanes[k];
    for(let j=0;j<npoints;j++) {
      const s=j/(npoints-1),x=mix(a,b,s),p=buf[j];
      let middle,radius,roll,camber,fray;
      if(k===0) {
        const stop=1-smooth(.56,1,s);
        middle=.46+stop*(.059*Math.sin(2.22*Math.PI*s-.55)+.014*Math.sin(4.1*Math.PI*s-.31*t));
        radius=.008+.116*stop*(.72+.28*Math.sin(Math.PI*s));
        roll=(1.85*Math.sin(1.75*Math.PI*s-.72+.12*Math.sin(.64*t))-.48)*(1-smooth(.70,.98,s));
        camber=stop*.46*Math.sin(roll+.38);fray=stop*.024;
      } else if(k===1) {
        const lift=smooth(.0,.48,s);
        middle=.46-.195*lift+.009*Math.sin(5.8*s+.25*Math.sin(t*.25))*lift;
        radius=.008+.022*smooth(0,.28,s)*(1-.94*smooth(.12,.7,s))-.0055*smooth(.38,1,s);
        roll=.22+.52*Math.sin(s*6.6+.13*Math.sin(t*.35));camber=.14*Math.sin(roll);fray=.002*lift;
      } else {
        const rise=smooth(0,.39,s), span=smooth(.02,.52,s), A=.73+.40*aperture;
        middle=.46+rise*(.173+.078*A*Math.sin(s*9.7-.67*t+.55)) + .023*span*Math.sin(s*14.4-.49*t);
        radius=.008+span*(.106+.104*aperture)*(.83+.17*Math.sin(s*8.0-.56*t));
        roll=mix(0,1.14*Math.sin(s*6.9-.37*t+1.36)+.5*Math.sin(s*10.8-.56*t)-.1,span);
        camber=span*.62*Math.sin(roll+.51);
        fray=span*.046*aperture;
      }
      const common=smooth(.985,1,s)*(k===0?1:0)+(1-smooth(0,.012,s))*(k===0?0:1);
      p[0]=w*x;p[1]=h*middle;p[2]=h*radius;p[3]=mix(Math.cos(roll),1,common);p[4]=mix(camber,0,common);
      p[5]=h*fray;
      p[6]=Math.sin(s*8.7-t*.43);p[7]=Math.cos(s*8.7-t*.43);
      p[8]=Math.sin(s*13.4-t*.69);p[9]=Math.cos(s*13.4-t*.69);
    }
  }
  function xyY(p,u,bow,q,tweak) {
    return p[1]+p[2]*(u*p[3]+bow*p[4]) + p[5]*(.41*(p[6]*q[0]+p[7]*q[1])+.27*(p[8]*q[2]-p[9]*q[3]))*tweak;
  }
  function line(k,i,start,end,style,lineWidth,append=false,finish=true) {
    const a=lanes[k], u=2*i/(ni-1)-1, bow=1-u*u;
    const tweak=.42+.58*u*u;
    const j0=clamp(start,0,npoints-1),j1=clamp(end,0,npoints-1);
    if(j1<=j0)return;
    const first=Math.ceil(j0),last=Math.floor(j1);
    if(!append)ctx.beginPath();
    const q=phase[i],pt=(j)=>xyY(a[j],u,bow,q,tweak);
    if(j0<first){
      const floor=first-1,f=j0-floor;
      ctx.moveTo(mix(a[floor][0],a[first][0],f),mix(pt(floor),pt(first),f));
    }else if(!append)ctx.moveTo(a[first][0],pt(first));
    for(let j=first;j<=last;j++)ctx.lineTo(a[j][0],pt(j));
    if(j1>last){const f=j1-last;ctx.lineTo(mix(a[last][0],a[last+1][0],f),mix(pt(last),pt(last+1),f));}
    if(finish){ctx.lineWidth=lineWidth;ctx.strokeStyle=style;ctx.stroke();}
  }
  function render() {
    if(w<2||h<2||!lanes[0].length)return;
    ctx.clearRect(0,0,w,h);
    if(age<=rest){dirty=false;return;}
    const unit=w<600?.68:Math.min(1.28,h/360);
    ctx.lineJoin='round';ctx.lineCap='round';
    const fraction=clamp((age-rest)/(duration-rest));
    const head=-.028+1.09*(fraction+.072*Math.sin(Math.PI*(fraction*2-1)));
    stage.classList.toggle('fork-arrived',head>.72);
    for(let k=0;k<3;k++)sections(k);
    const N=npoints-1;
    // Every filament is one path from its source to its own destination.
    // No cut caps or overdraw at the common tangent; the two sets merely separate.
    for(let i=0;i<ni;i++){
      const k=i%5<2?1:2;
      const stagger=clamp((1-fraction)/.095);
      const tip=head-stagger*(.004+.031*rnd(i)+.014*Math.pow(Math.abs(2*i/(ni-1)-1),1.8)
                              +(k===2?.018*smooth(fork+.006,fork+.14,head):0));
      const initial=N*clamp((tip+.025)/(fork+.025)),out=N*clamp((tip-fork)/(1.025-fork));
      const weight=unit*(i%11===0?1.04:i%4===0?.82:.55);
      if(initial>0){
        line(0,i,0,initial,palettes[k][i],weight,false,out<=0);
        if(out>0)line(k,i,0,out,palettes[k][i],weight,true,true);
      }
    }
    // Long, feathered reflections cross the cusp without flashing or hard white dashes.
    if(fraction>.1)for(let n=0;n<10;n++){
      const i=Math.floor(rnd(n+21)*(ni-1)),k=i%5<2?1:2;
      const x=(rnd(n+11)+t*(.069+.019*rnd(n+7)))%1.45-.17,span=.075+.055*rnd(n+41);
      if(x+span<0||x>head)continue;
      const g=ctx.createLinearGradient(w*x,0,w*(x+span),0);
      g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.51,'rgba(241,248,255,.42)');g.addColorStop(1,'rgba(241,248,255,0)');
      for(const j of [0,k]){
        const left=j===0?-.025:fork,right=j===0?fork:1.025;
        const a=clamp((x-left)/(right-left))*N,b=clamp((Math.min(head,x+span)-left)/(right-left))*N;
        if(b>a)line(j,i,a,b,g,unit*.72);
      }
    }
    if(fraction<1&&head>0){
      const fade=ctx.createLinearGradient((head-.036)*w,0,head*w,0);
      fade.addColorStop(0,'rgba(0,0,0,1)');fade.addColorStop(.52,'rgba(0,0,0,.85)');fade.addColorStop(1,'rgba(0,0,0,0)');
      ctx.save();ctx.globalCompositeOperation='destination-in';ctx.fillStyle=fade;ctx.fillRect(0,0,w,h);ctx.restore();
    }
    dirty=false;
  }
  function tick(now) {
    raf=0;if(!visible||document.hidden)return;
    const dt=stamp?Math.min(.25,(now-stamp)/1000):0;
    stamp=now;
    if(!paused&&!reduced.matches){age=Math.min(duration,age+dt);t+=dt;}
    render();
    if(!paused&&!reduced.matches)raf=requestAnimationFrame(tick);
  }
  function wake(){if(!raf && visible && !document.hidden && !paused && !reduced.matches){stamp=0;raf=requestAnimationFrame(tick);}}
  function visibility(v){visible=!!v;if(!visible&&raf){cancelAnimationFrame(raf);raf=0;}else if(visible)wake();}
  function accessibility(){if(reduced.matches){age=duration;dirty=true;render();}wake();}
  window.ReActHero={
    setPaused(v){paused=!!v;if(paused){if(raf)cancelAnimationFrame(raf);raf=0;stamp=0;if(age<duration){age=duration;render();}}else wake();},
    replay(){age=reduced.matches?duration:0;t=0;paused=false;stage.classList.remove('fork-arrived');dirty=true;render();wake();}
  };
  if('ResizeObserver'in window)new ResizeObserver(resize).observe(canvas);else addEventListener('resize',resize);
  if('IntersectionObserver'in window)new IntersectionObserver(entries=>visibility(entries[0].isIntersecting),{rootMargin:'64px'}).observe(canvas);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake();else if(raf){cancelAnimationFrame(raf);raf=0;}});
  reduced.addEventListener?.('change',accessibility);
  if(reduced.matches)age=duration;else age=0;
  resize();
})();
