/* An original, repeating close-up. The two physical books never swap colours
   or disappear: the robot returns one volume before it reaches for the other. */
(() => {
  'use strict';
  function mount() {
    const canvas=document.querySelector('#opening-portrait'), rig=window.SceneRig, actor=window.SceneActor;
    if (!canvas || !rig || !actor) return;
    const ctx=canvas.getContext('2d');
    if (!ctx) return;
    const frame=canvas.parentElement, caption=frame.nextElementSibling, line=caption.querySelector('span');
    const P=(p)=>rig.project(...p), width=570,height=330, blue=2.79,red=.43;
    const clamp=x=>Math.max(0,Math.min(1,x)), ease=x=>{x=clamp(x);return x*x*(3-2*x);};
    const ramp=(t,a,b)=>ease((t-a)/(b-a)), mix=(a,b,x)=>a+(b-a)*x;
    const rest=x=>[x,1.345,1.002], reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const layer=document.createElement('canvas');
    let scaleX=1,scaleY=1, raf=0,last=0,t=0,visible=true,paused=reduced.matches;
    function face(c,points,fill) {
      c.beginPath();points.map(P).forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();
    }
    function stroke(c,pts,color,weight) {
      c.beginPath();pts.map(P).forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
      c.strokeStyle=color;c.lineWidth=weight;c.stroke();
    }
    function shadow(c,x,z,rx,ry,alpha) {
      const [a,b]=P([x,0,z]);
      c.save();c.translate(a,b);c.rotate(.12);c.scale(rx,ry);
      const g=c.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,'rgba(30,42,48,'+alpha+')');g.addColorStop(.62,'rgba(45,53,56,'+alpha*.45+')');g.addColorStop(1,'rgba(60,66,70,0)');
      c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
    }
    function box(c,x,y,z,w,h,d,top,front,side) {
      const X=x+w,Y=y+h,Z=z+d;
      face(c,[[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]],front);
      face(c,[[X,y,z],[X,y,Z],[X,Y,Z],[X,Y,z]],side);
      face(c,[[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]],top);
    }
    function camera(c) {c.setTransform(scaleX,0,0,scaleY,0,0);c.scale(1.34,1.34);c.translate(-134,-128);}
    function bench(c) {
      // A low bent-ply library bench; negative space replaces a drawn room.
      const x=-.20,X=3.63,z=.92,Z=1.57;
      for(const a of [.02,3.30]) {
        const foot=(b,zz)=>[a+b,0,zz];
        face(c,[[a,.84,z+.06],[a+.12,.84,z+.06],foot(.03,z+.025),foot(-.07,z+.025)],'#b6a18a');
        face(c,[[a+.12,.84,z+.06],[a+.12,.84,z-.005],foot(.03,z-.04),foot(.03,z+.025)],'#9d8971');
        face(c,[[a,.84,Z-.13],[a+.135,.84,Z-.13],foot(.18,Z-.07),foot(.075,Z-.07)],'#cdbaa1');
        face(c,[[a+.135,.84,Z-.13],[a+.135,.84,Z-.22],foot(.18,Z-.15),foot(.18,Z-.07)],'#9a8977');
        box(c,a+.012,.26,z+.055,.066,.055,Z-z-.18,'#c3b29d','#ac987f','#9c8873');
      }
      box(c,x,.845,z,X-x,.092,Z-z,'#d9c9ab','#c8b596','#a69074');
      box(c,x+.08,.782,Z-.14,X-x-.16,.06,.055,'#c5b499','#b9a387','#a18d76');
      for(let i=0;i<7;i++){
        const zi=z+.055+i*.076,xi=x+.04+(i%3)*.19;
        stroke(c,[[xi,.9375,zi],[xi+.47,.9375,zi+.009],[xi+.89,.9375,zi-.003]],'#bea47c44',.55);
        stroke(c,[[X-1.43,.9375,zi+.014],[X-.91,.9375,zi+.009],[X-.27,.9375,zi+.017]],'#aa8d651c',.55);
      }
      stroke(c,[[x,.889,Z],[X,.889,Z]],'#d5c6af',.8);
      stroke(c,[[x,.861,Z],[X,.861,Z]],'#b7a189',.65);
      for(const bx of [red,blue]) {
        // A narrow tabletop lip keeps the upright volume on its inclined rest.
        box(c,bx-.34,.937,1.003,.68,.022,.12,'#c5b69a','#ae9b7e','#a18d74');
        face(c,[[bx-.20,.94,.967],[bx-.20,1.45,.916],[bx-.20,.94,.926]],'#b8b6aa');
        face(c,[[bx-.20,1.45,.916],[bx+.20,1.45,.916],[bx+.20,.94,.926],[bx-.20,.94,.926]],'#e9e7db');
      }
    }
    function coverArt(c,isAtlas) {
      const gold=isAtlas?'#f1dda9':'#f3d3a5';
      c.fillStyle=gold;c.strokeStyle=gold;c.lineWidth=.8;
      c.strokeRect(9,6,85,106);
      c.textAlign='center';c.font='600 14px Georgia,serif';c.fillText(isAtlas?'ATLAS':'GUIDE',52,27);
      c.lineWidth=1.1;c.beginPath();
      if(isAtlas) {
        c.arc(52,67,21,0,2*Math.PI);c.stroke();
        c.beginPath();c.ellipse(52,67,11,21,.15,0,2*Math.PI);c.stroke();
        for(const oy of [-9,0,9]) {
          c.beginPath();c.moveTo(33,67+oy);
          c.quadraticCurveTo(52,73+oy,71,67+oy);c.stroke();
        }
        c.beginPath();c.moveTo(46,75);c.lineTo(54,56);c.lineTo(59,57);c.closePath();c.fill();
      }else{
        c.moveTo(20,82);c.lineTo(43,50);c.lineTo(55,68);c.lineTo(64,57);c.lineTo(84,82);
        c.closePath();c.stroke();c.beginPath();c.moveTo(36,60);c.lineTo(43,50);c.lineTo(48,58);c.lineTo(44,57);c.lineTo(40,60);c.closePath();c.fill();
        c.beginPath();c.arc(66,48,4,0,2*Math.PI);c.fill();
      }
      c.fillRect(44,99,16,.75);
    }
    function book(c,center,isAtlas,lift) {
      const [x,y,z]=center,hw=.307,hh=.390,depth=.076,lean=.105+.12*lift;
      const q=(ix,iy,iz=0)=>[x+ix,y+iy,z+iz-iy*lean];
      const col=isAtlas?'#235884':'#a35343',edge=isAtlas?'#183d5c':'#813f35';
      const corners=[q(-hw,hh),q(hw,hh),q(hw,-hh),q(-hw,-hh)];
      face(c,[q(-hw,hh,-depth),q(hw,hh,-depth),q(hw,hh),q(-hw,hh)],'#eadfc6');
      stroke(c,[q(-hw,hh,-depth),q(hw,hh,-depth)],col,1.45);
      stroke(c,[q(-hw,hh,-depth*.55),q(hw,hh,-depth*.55)],'#ccbaa0',.55);
      face(c,[q(hw,hh,-depth),q(hw,hh),q(hw,-hh),q(hw,-hh,-depth)],'#dacdb3');
      face(c,corners,col);
      const [u,v]=P(corners[0]),[r,s]=P(corners[1]),[m,n]=P(corners[3]);
      c.save();c.transform((r-u)/100,(s-v)/100,(m-u)/118,(n-v)/118,u,v);
      c.fillStyle=edge;c.fillRect(0,0,4,118);c.fillStyle='#ffffff26';c.fillRect(4.5,0,.75,118);
      coverArt(c,isAtlas);c.restore();
    }
    function draw() {
      const time=paused?8.5:t%13.1;
      const a=ramp(time,0,1.5), b=ramp(time,4.7,7.65), d=ramp(time,11.2,13.1);
      const blend=(v0,v1,v2)=>mix(mix(mix(v0,v1,a),v2,b),v0,d);
      // Side-on contact keeps the face visible rather than hiding the robot
      // behind the book. Solve both shoulder positions from the same grip.
      const redAngle=-1.08,blueAngle=.86,grip=.79,forward=.34+.36*grip,side=.07-.035*grip;
      const bodyX=(book,ang)=>book-side*Math.cos(ang)-forward*Math.sin(ang);
      const bodyZ=ang=>1.002+side*Math.sin(ang)-forward*Math.cos(ang);
      const select=blend(1.59,bodyX(red,redAngle),bodyX(blue,blueAngle));
      const redHold=ramp(time,1.95,2.66)*(1-ramp(time,3.35,4.16));
      const blueHold=ramp(time,8.12,8.92)*(1-ramp(time,10.04,10.77));
      const nearRed=ramp(time,1.28,1.95)*(1-ramp(time,4.16,4.7));
      const nearBlue=ramp(time,7.58,8.12)*(1-ramp(time,10.77,11.2));
      const dx=Math.sin(Math.PI*clamp(time/1.5));
      const right=Math.sin(Math.PI*clamp((time-4.7)/2.95)),left=Math.sin(Math.PI*clamp((time-11.2)/1.9));
      const swing=right-dx-left, pace=clamp(Math.abs(swing)*1.03);
      const p={x:select,z:blend(.23,bodyZ(redAngle),bodyZ(blueAngle))-.10*(redHold+blueHold),
        yaw:blend(.06,redAngle,blueAngle)+swing*.35,stride:pace,
        gait:(1.59-select)*10,reach:.04+(grip-.04)*(nearRed+nearBlue)+(.99-grip)*(redHold+blueHold),
        look:-.15+right*.7,t:time, mode:nearRed+nearBlue>.25?'reach':'walk'};
      const hand=actor.hand(p), held=(x,f)=>rest(x).map((v,i)=>mix(v,hand[i],f));
      const c=ctx;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);
      camera(c);shadow(c,1.68,1.28,191,23,.17);
      actor.draw(c,p);
      c.setTransform(1,0,0,1,0,0);c.drawImage(layer,0,0);camera(c);
      book(c,held(red,redHold),false,redHold);book(c,held(blue,blueHold),true,blueHold);
      const phase=time<1.95?0:time<3.45?1:time<7.9?2:time<11.55?3:0;
      const text=['Checking the books.','Picks the red guide.','Rethinks the choice.','Picks the blue atlas.'][phase];
      if(line.textContent!==text)line.textContent=text;
      const kind=phase===3?'correct':'pending';
      if(caption.dataset.action!==kind)caption.dataset.action=kind;
    }
    function size() {
      const r=frame.getBoundingClientRect();if(!r.width||!r.height)return;
      const dpr=Math.min(2,window.devicePixelRatio||1);
      canvas.width=layer.width=Math.round(r.width*dpr);canvas.height=layer.height=Math.round(r.height*dpr);
      scaleX=canvas.width/width;scaleY=canvas.height/height;
      const c=layer.getContext('2d');camera(c);c.lineJoin='round';bench(c);draw();frame.dataset.ready='';
    }
    function refresh() {
      cancelAnimationFrame(raf);raf=0;last=0;
      if(!visible || document.hidden)return;
      if(paused)draw();else raf=requestAnimationFrame(tick);
    }
    function tick(now) {
      if(last)t=(t+Math.min(.08,(now-last)/1000))%13.1;
      last=now;draw();raf=requestAnimationFrame(tick);
    }
    window.ReActHero={setPaused(v){paused=!!v;refresh();}};
    new ResizeObserver(size).observe(frame);
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh();}).observe(frame);
    document.addEventListener('visibilitychange',refresh);
    size();refresh();
  }
  // This deferred script precedes the shared renderer scripts in the head.
  if(document.readyState!=='complete')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
