/* A cutaway glasshouse: cool linen on the north bench, afternoon light on the south. */
(() => {
  'use strict';
  const P=(x,y,z)=>window.KitchenRoom.project(x,y,z), pt=q=>P(...q), TAU=Math.PI*2;
  const slots={shade:[[.23,1.39,.87],[1.19,1.39,.87]],nursery:[[3.05,1.39,.87],[3.95,1.39,.87]],sun:[[5.72,1.39,.87],[6.75,1.39,.87]]};
  function path(c,ps){c.beginPath();ps.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();}
  function poly(c,ps,color){path(c,ps);c.fillStyle=color;c.fill();}
  const face=(c,ps,color)=>poly(c,ps.map(pt),color);
  function line(c,p,q,color,w=1){c.beginPath();c.moveTo(...p);c.lineTo(...q);c.strokeStyle=color;c.lineWidth=w;c.stroke();}
  const rod=(c,p,q,color,w=1)=>line(c,pt(p),pt(q),color,w);
  function oval(c,x,y,rx,ry,fill,angle=0){c.beginPath();c.ellipse(x,y,rx,ry,angle,0,TAU);c.fillStyle=fill;c.fill();}
  function grad(c,x1,y1,x2,y2,stops){const g=c.createLinearGradient(x1,y1,x2,y2);stops.forEach(([k,s])=>g.addColorStop(k,s));return g;}
  function box(c,x,y,z,w,h,d,light,front,right){
    const X=x+w,Y=y+h,Z=z+d;
    face(c,[[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]],front);
    face(c,[[X,y,z],[X,y,Z],[X,Y,Z],[X,Y,z]],right);
    face(c,[[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]],light);
  }
  function shadow(c,q,rx,ry,alpha=.22){
    const [x,y]=pt(q);c.save();c.translate(x,y);c.rotate(.11);c.scale(rx,ry);
    const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(44,53,41,'+alpha+')');g.addColorStop(1,'rgba(44,53,41,0)');
    oval(c,0,0,1,1,g);c.restore();
  }
  function floor(c) {
    const x=-.48,X=7.50,z=-.18,Z=4.16,A=[x,0,z],B=[X,0,z],C=[X,0,Z],D=[x,0,Z];
    c.save();c.shadowColor='#34473954';c.shadowBlur=22;c.shadowOffsetY=9;face(c,[A,B,C,D],'#a9aaa1');c.restore();
    box(c,x,-.14,z,X-x,.14,Z-z,'#ddd9cb','#b1b4a9','#9d9e91');
    rod(c,[x,-.015,Z],[X,-.015,Z],'#e6dfce',1.2);
    c.save();path(c,[A,B,C,D].map(pt));c.clip();
    // Large, quiet limestone flags keep the working aisle legible at phone size.
    face(c,[A,B,C,D], '#c1c2b6');
    const stone=['#d4d1c4','#d5d1c5','#d7d4c8','#d2cfc3','#d6d3c5','#d3cfc2'];
    for(let j=0;j<8;j++)for(let i=-1;i<8;i++){
      const xx=x+i*1.35+(j%2)*.675, zz=z+j*.63;
      face(c,[[xx+.009,0,zz+.012],[xx+1.342,0,zz+.012],[xx+1.342,0,zz+.62],[xx+.009,0,zz+.62]],stone[Math.abs(i*17+j*7+i*j)%6]);
    }
    face(c,[A,B,C,D],grad(c,120,280,804,415,[[0,'#618e945d'],[.43,'#aab4a926'],[.74,'#f2dfb365'],[1,'#ffe0ac9c']]));
    face(c,[[x,0,-.2],[2.25,0,-.2],[.94,0,2.21],[x,0,2.21]],'#547c851e');
    c.save();
    // Cast just the south windows into the sunlight. Keeping these local makes the
    // difference between the benches visible without a legend or a coloured overlay.
    const shaft=[[4.13,0,-.2],[7.60,0,-.2],[7.60,0,4.27],[2.51,0,4.27]];
    face(c,shaft,grad(c,443,264,868,451,[[0,'#fff2d24a'],[1,'#fff0bc96']]));
    path(c,shaft.map(pt));c.clip();
    for(let i=3;i<10;i++)rod(c,[i+.37,0,-.25],[i-1.24,0,4.2],'#777d6e2e',2.8);
    rod(c,[2,0,2.72],[8,0,2.72],'#85856c27',3.2);
    c.restore();
    c.restore();
    // A recessed double seam, rather than a bold grating crossing the foreground.
    for(const zz of [3.54,3.585])rod(c,[x+.16,.008,zz],[X-.20,.008,zz],'#92978a',1);
  }
  function bough(c,u,v,width,height,ink){
    // Fern silhouettes *outside* the windows: a handful of broad forms instead
    // of dozens of identical upright ellipses competing with the working plants.
    c.save();c.translate(u,v);c.scale(width,height);
    for(let i=0;i<5;i++){
      const tx=(i-2)*.42, ty=-.70+.12*Math.abs(i-2), cx=tx*.30, cy=-.48;
      c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(cx,cy,tx,ty);c.strokeStyle=ink;c.lineWidth=.016;c.stroke();
      for(let j=1;j<6;j++){
        const t=j/6, a=1-t, px=2*a*t*cx+t*t*tx, py=2*a*t*cy+t*t*ty;
        for(const side of [-1,1])leaf(c,px,py,px+side*(.22-.12*t)+tx*.08,py-.14+.045*Math.abs(i-2),.045,ink);
      }
    }
    c.restore();
  }
  function glass(c) {
    const x=-.43,X=7.45,z=-.15,Y=3.12,ridgeZ=.67,ridge=3.73,edgeZ=1.65;
    const wall=[[x,.15,z],[X,.15,z],[X,Y,z],[x,Y,z]];
    face(c,wall,grad(c,200,45,870,320,[[0,'#c5dad5'],[.38,'#e4ede2'],[.72,'#f1eed8'],[1,'#f3dcab']]));
    c.save();path(c,wall.map(pt));c.clip();
    c.fillStyle=grad(c,400,148,390,332,[[0,'#aec7ba00'],[.62,'#97b5a24f'],[1,'#87a99581']]);
    c.beginPath();c.moveTo(140,170);c.bezierCurveTo(296,113,406,233,517,201);c.bezierCurveTo(668,148,740,238,950,205);c.lineTo(950,420);c.lineTo(140,420);c.closePath();c.fill();
    for(const [u,v,w,h,ink] of [[210,260,110,171,'#80a69a44'],[280,267,65,120,'#7da69838'],[435,284,87,110,'#a2bb9c2e'],[675,315,95,108,'#acbd9730'],[850,340,134,175,'#83a48645']])bough(c,u,v,w,h,ink);
    for(const i of [0,4,6]) {
      const xx=x+i*.98;
      face(c,[[xx+.08,.62,z],[xx+.17,.62,z],[xx+.82,3.15,z],[xx+.74,3.15,z]],'#fffef23d');
    }
    c.restore();
    const light='#9eafa3',frame='#657f74',dark='#445e55';
    // Painted brick knee wall, glazed longitudinal lights and exposed steel ribs.
    box(c,x,.03,z-.045,X-x,.50,.11,'#c0cbbc','#a7b8a8','#809587');
    for(let i=0;i<9;i++){
      let a=x+i*(X-x)/8;
      rod(c,[a,.51,z],[a,Y,z],frame,i===0||i===8?3.5:2.15);rod(c,[a+.012,.51,z+.01],[a+.012,Y,z+.01],'#cadaC7',.7);
    }
    for(const y of [.54,1.62,3.10])rod(c,[x,y,z],[X,y,z],frame,y>3?4:2.2);
    face(c,[[x,Y,z],[X,Y,z],[X,ridge,ridgeZ],[x,ridge,ridgeZ]],grad(c,195,35,850,205,[[0,'#b6d4ce83'],[.62,'#e6efdf80'],[1,'#fff3c99c']]));
    face(c,[[x,ridge,ridgeZ],[X,ridge,ridgeZ],[X,Y,edgeZ],[x,Y,edgeZ]],grad(c,190,40,900,260,[[0,'#cfdfdc56'],[.53,'#f1f4e56e'],[1,'#fff0bf92']]));
    for(let i=0;i<=8;i++){
      const a=x+i*(X-x)/8;
      rod(c,[a,Y,z],[a,ridge,ridgeZ],light,2.2);
      rod(c,[a,ridge,ridgeZ],[a,Y,edgeZ],frame,i===0||i===8?2.8:1.9);
    }
    rod(c,[x,Y,z],[X,Y,z],dark,3.4);rod(c,[x,ridge,ridgeZ],[X,ridge,ridgeZ],frame,4.2);
    rod(c,[x,Y,edgeZ],[X,Y,edgeZ],frame,4);
    for(const a of [x,X]){
      rod(c,[a,Y,z],[a,Y,edgeZ],dark,3);
      rod(c,[a,Y,edgeZ],[a,.03,edgeZ],frame,3.4);
      rod(c,[a,2.82,edgeZ],[a,Y,edgeZ-.50],frame,2.2);
      // Fanlight spokes at each gable, with a single bronze boss at their foot.
      const base=[a,Y,ridgeZ];
      for(const [t,f] of [[z,.38],[ridgeZ,1],[edgeZ,.38]]){
        const end=[a,Y+(ridge-Y)*f,t===ridgeZ?t:t+(ridgeZ-t)*f];
        rod(c,base,end,'#6b867b',1.55);
      }
      const [bu,bv]=pt(base);oval(c,bu,bv,2.2,2.2,'#b5a57d');
      const [u,v]=P(a,ridge,ridgeZ);line(c,[u,v+2],[u,v-7],dark,2);oval(c,u,v-8,2.6,3.2,'#b3aa76');
    }
    // A round louvred vent at the high end of the southern wall.
    const [u,v]=P(6.75,2.52,z);oval(c,u,v,18.8,18,'#819785');oval(c,u,v,15.6,14.7,'#bdcbb6');
    for(let i=-2;i<=2;i++){const len=Math.sqrt(15*15-i*i*22);line(c,[u-len,v+i*4.5],[u+len,v+i*4.5+1],'#849b88',2);}
  }
  function sign(c,x,z,label) {
    const active=label!=='NURSERY',[u,v]=P(x,1.03,z); c.save();c.translate(u,v);c.transform(1,11/89,0,1,0,0);
    const w=active?75:60;
    c.fillStyle=label==='SHADE'?'#355452':label==='SUN'?'#705b3e':'#61756a';c.beginPath();c.roundRect(-w/2,-8,w,16,3);c.fill();
    c.strokeStyle='#e0d8b878';c.lineWidth=.85;c.stroke();
    if(active){
      c.fillStyle='#cbbd97';c.beginPath();c.arc(27,0,3.9,0,TAU);c.fill();
      c.fillStyle='#49534b';c.beginPath();c.arc(27,0,2.65,0,TAU);c.fill();
      line(c,[16,-4],[16,4],'#e4dbbd54',.8);
    }
    c.fillStyle='#fffbed';c.font='600 9.5px Arial';
    c.textAlign='center';c.textBaseline='middle';c.fillText(label,active?-8:0,.5);c.restore();
  }
  function bench(c,x,w,type){
    const z=.12,Z=1.22,top=1.14, tableGreen=type==='nursery',cool=type==='shade';
    const tableTop=tableGreen?['#b1b8a5','#a7b29e']:cool?['#a5b8ad','#8eaaa3']:['#e9c18b','#d9af78'];
    const edge=tableGreen?['#859584','#748677']:cool?['#72928c','#637f78']:['#b38a5c','#9f794e'];
    shadow(c,[x+w*.58,.01,.99],w*47,21,.30);
    for(const z0 of [z+.05,Z-.12])for(const x0 of [x+.11,x+w-.19]){
      box(c,x0,.035,z0,.074,1.05,.075,'#89968b','#60766a','#475f56');
      box(c,x0-.008,.018,z0-.008,.087,.065,.09,'#888e7b','#9e997d','#797b68');
    }
    box(c,x+.075,.32,z+.10,w-.15,.058,.88,'#a9ac99','#919b89','#798b79');
    // Only the nursery stores propagation trays; keep the two destinations uncluttered.
    if(tableGreen)for(let i=0;i<2;i++){
      const xx=x+.31+i*.66;
      box(c,xx,.38,.42,.48,.19,.55,'#c3ac8d','#b19d80','#968469');
      rod(c,[xx+.16,.49,.977],[xx+.31,.49,.977],'#776b57',1.6);
    }
    const [u,v]=P(x,top,z), [U,V]=P(x+w,top,Z);
    box(c,x,top-.095,z,w,.095,Z-z,grad(c,u,v,U,V,[[0,tableTop[0]],[1,tableTop[1]]]),edge[0],edge[1]);
    for(let i=1;i<=3;i++)rod(c,[x+.02,top+.001,z+i*.275],[x+w-.02,top+.001,z+i*.275],cool?'#668e852f':tableGreen?'#788f7c36':'#af8a5b48',1);
    rod(c,[x+.02,top,Z],[x+w-.015,top,Z],cool?'#cfdbce':'#efdfbf',1.1);
    if(cool){
      const edgeX=x+w-.01;
      face(c,[[x+.01,top+.003,z+.015],[edgeX,top+.003,z+.015],[edgeX-.12,top+.003,.72],[x+.01,top+.003,.72]],'#47747417');
    }
    if(!tableGreen){
      // A manifold supplies each drip head independently from a central header.
      rod(c,[x+.11,1.14,.22],[x+.11,2.00,.22],'#768a79',4);
      rod(c,[x+.11,2.0,.22],[x+w-.12,2.0,.22],'#92a58d',3.2);
      for(const a of slots[type]){
        rod(c,[a[0],2,.22],[a[0],2,.87],'#8a9984',2.2);
        rod(c,[a[0],2,.87],[a[0],1.91,.87],'#5c7362',3.7);
      }
      // The supply hose lives under the sunny bench, behind the aisle and well
      // below the pots. Two concentric loops are enough to suggest its material.
      if(type==='sun'){
        const [hu,hv]=P(x+w-.4,.71,.98);
        c.save();c.translate(hu,hv);c.transform(1,11/89,0,1,0,0);
        for(const r of [12.5,9]){
          c.beginPath();c.ellipse(0,0,r,r*.88,0,0,TAU);c.lineWidth=2.4;c.strokeStyle='#869485';c.stroke();
        }
        c.beginPath();c.moveTo(11,2);c.quadraticCurveTo(8,15,16,14);c.strokeStyle='#869485';c.lineWidth=2.3;c.stroke();
        line(c,[0,-12],[1,-7],'#b7a479',3.6);c.restore();
      }
      sign(c,x+w/2,1.21,type==='sun'?'SUN':'SHADE');
    } else sign(c,x+w/2,1.21,'NURSERY');
  }
  function canopy(c) {
    // Short cantilevered linen awning. No pole stands in the robot's aisle.
    const x=-.36,X=1.99,z=.01,Z=1.21, y=2.74,Y=2.53;
    for(let i=0;i<7;i++){
      const a=x+(X-x)*i/7,b=x+(X-x)*(i+1)/7, mid=(a+b)/2;
      const [u,v]=P(a,y,z),[U,V]=P(b,Y,Z), dark=i%2===0;
      const textile=grad(c,u,v,U,V,dark?[[0,'#668e85'],[.5,'#86a498'],[1,'#73998f']]:[[0,'#bac9b2'],[.52,'#dde3c9'],[1,'#c3cfb8']]);
      face(c,[[a,y,z],[b,y,z],[b,Y,Z],[a,Y,Z]],textile);
      const A=P(a,Y,Z),B=P(b,Y,Z),C=P(b,Y-.08,Z),D=P(mid,Y-.20,Z),E=P(a,Y-.08,Z);
      c.beginPath();c.moveTo(...A);c.lineTo(...B);c.lineTo(...C);c.quadraticCurveTo(...D,...E);c.closePath();
      c.fillStyle=dark?'#527d73':'#aebfa9';c.fill();
    }
    rod(c,[x,Y,Z],[X,Y,Z],'#c9d6bb',1.2);
    for(const a of [x+.04,X-.06])rod(c,[a,2.19,.02],[a,Y-.025,Z],'#637e6b',2.2);
  }
  function drawBase(c){
    c.save();c.lineCap='round';c.lineJoin='round';
    floor(c);glass(c);bench(c,-.38,2.30,'shade');bench(c,2.61,1.85,'nursery');bench(c,5.19,2.14,'sun');canopy(c);
    c.restore();
  }
  function leaf(c,x,y,X,Y,w,col) {
    const d=Math.hypot(X-x,Y-y)||1,nx=-(Y-y)*w/d,ny=(X-x)*w/d;
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+X)*.5+nx,(y+Y)*.5+ny,X,Y);
    c.quadraticCurveTo((x+X)*.5-nx,(y+Y)*.5-ny,x,y);c.fillStyle=col;c.fill();
  }
  const sprites=new Map(), pix=2;
  function potted(id,wet) {
    const key=id+wet;if(sprites.has(key))return sprites.get(key);
    const clip=document.createElement('canvas');clip.width=104*pix;clip.height=100*pix;
    const c=clip.getContext('2d');c.scale(pix,pix);c.translate(52,70);
    const terrace=id==='lace', r=15.6, bottom=16.5, top=-3;
    const colors=terrace?['#965d45','#e3ab88','#af7354']:['#3f6768','#98b6aa','#547f79'];
    c.beginPath();c.moveTo(-r,top);c.lineTo(-r*.74,bottom);c.bezierCurveTo(-6,bottom+3,7,bottom+3,r*.74,bottom);
    c.lineTo(r,top);c.closePath();c.fillStyle=grad(c,-r,0,r,0,[[0,colors[0]],[.37,colors[1]],[1,colors[2]]]);c.fill();
    c.beginPath();c.moveTo(-r*.75,bottom-.8);c.quadraticCurveTo(0,bottom+3,r*.75,bottom-.8);c.strokeStyle='#424d3b42';c.lineWidth=1.3;c.stroke();
    if(terrace){for(const x of [-8,-5,-2])line(c,[x,top+3],[x*.75,bottom-2],'#f0ccb16b',.65);}
    else {c.beginPath();c.moveTo(-r+1,top+3);c.quadraticCurveTo(0,top+7,r-1,top+3);c.strokeStyle='#d6debd96';c.lineWidth=1.4;c.stroke();}
    c.fillStyle=colors[0];c.fillRect(-r-1,top-3,2*r+2,4);
    oval(c,0,top-3,r+1,4.5,colors[1]);oval(c,0,top-3,r-1.5,3.3,wet?'#383b2e':'#79583c');
    const ink=terrace?['#265d4c','#4e8060','#80a16e','#326d58']:['#3c6643','#597d44','#356747','#93ad5e'];
    // Seven arched fronds, each sporting leaflets cut in its own local direction.
    const count=terrace?9:7;
    for(let i=0;i<count;i++){
      const f=i/(count-1),side=2*f-1, dx=side*(terrace?39:28)+2.2*Math.sin(i*1.65),len=(terrace?39:53)*(1-.58*Math.abs(side));
      const bx=2*Math.sin(i*.98), by=-5+(i%2), cx=dx*.44, cy=-9-len*1.26, tx=dx, ty=-6-len*.70-3*Math.cos(i*.9);
      c.beginPath();c.moveTo(bx,by);c.quadraticCurveTo(cx,cy,tx,ty);c.strokeStyle=ink[(i+2)%4];c.lineWidth=terrace?1.2:1.8;c.stroke();
      const num=terrace?8:7;
      for(let j=1;j<=num;j++){
        const t=j/(num+1),u=1-t;
        const px=u*u*bx+2*u*t*cx+t*t*tx,py=u*u*by+2*u*t*cy+t*t*ty;
        const vx=2*(u*(cx-bx)+t*(tx-cx)),vy=2*(u*(cy-by)+t*(ty-cy)), d=Math.hypot(vx,vy)||1;
        const L=(terrace?6.05:7.25)*Math.sin(Math.PI*(.13+.79*t))*(1-.27*Math.abs(side));
        for(const sg of [-1,1])leaf(c,px,py,px+(vx*.63-vy*sg)*L/d,py+(vy*.63+vx*sg)*L/d,terrace?1.75:3.15,ink[(i+j+(sg===1?0:1))%4]);
      }
    }
    if(wet){for(const [x,y] of [[-13,-22],[7,-27],[15,-16]]){oval(c,x,y,1.7,2.3,'#d0ece4');oval(c,x-.4,y-.8,.5,.6,'#fff');}}
    sprites.set(key,clip);return clip;
  }
  function plant(c,p,s){
    const [x,y]=pt(p.pos);
    if(p.at!=='hand'&&p.at!=='transit')shadow(c,[p.pos[0],1.148,p.pos[2]],22,5,.24);
    c.drawImage(potted(p.id,p.water>=.55),x-52,y-70,104,100);
    if(s.watering===p.id){
      const [u,v]=P(p.pos[0],1.908,p.pos[2]),t=s.pose.t;
      for(let j=0;j<6;j++){
        const f=(t*1.4+j/6)%1,dx=(j%2?1:-1)*f*1.2,dy=(y-v-1)*f*f;
        line(c,[u+dx,v+dy],[u+dx+.25,v+dy+2+2*f],'#539db5',1.45);
      }
      oval(c,x+4,y-2,6+2*Math.sin(t*9),1.4,'#9bc9c3ae');
    }
  }
  function drawFrame(c,s){
    c.save();
    // A real bench indicator marks the destination of the current irrigation order.
    if(s.target){
      const shade=s.target==='shade',[x,y]=P(shade?1.073:6.563,1.03,1.21);
      oval(c,x,y,5.2,5.2,shade?'#abd8cf35':'#ffd78b50');
      oval(c,x,y,2.65,2.65,shade?'#c1efdf':'#ffe8a1');
      c.strokeStyle=shade?'#477d704f':'#a97b4059';c.lineWidth=1.25;
      for(const p of slots[s.target]){const [u,v]=P(p[0],1.145,p[2]);c.beginPath();c.ellipse(u,v,19,5,.1,0,TAU);c.stroke();}
    }
    const bodies=s.plants.map(p=>({d:p.pos[0]*43/89+p.pos[2],p}));
    bodies.push({d:s.pose.x*43/89+s.pose.z});
    bodies.sort((a,b)=>a.d-b.d).forEach(o=>o.p?plant(c,o.p,s):window.KitchenActor.draw(c,s.pose));
    c.restore();
  }
  window.GlasshouseArt={slots,drawBase,drawFrame};
})();
