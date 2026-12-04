/* An original cutaway conservatory. Dark iron, wet brick, linen and warm glass. */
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
    c.save();c.shadowColor='#41534940';c.shadowBlur=17;c.shadowOffsetY=8;face(c,[A,B,C,D],'#979a81');c.restore();
    box(c,x,-.14,z,X-x,.14,Z-z,'#b5b5a2','#989981','#8d927c');
    c.save();path(c,[A,B,C,D].map(pt));c.clip();
    face(c,[A,B,C,D],grad(c,140,220,756,495,[[0,'#b0afa0'],[.62,'#d6c9ad'],[1,'#e5cfaa']]));
    const br=['#bea994','#c1b3a0','#c9b9a1','#bcad98','#caba9e','#c5ad95'];
    for(let j=0;j<12;j++)for(let i=-1;i<12;i++){
      const xx=x+i*.82+(j%2)*.41, zz=z+j*.38;
      face(c,[[xx+.012,0,zz+.016],[xx+.81,0,zz+.016],[xx+.81,0,zz+.365],[xx+.012,0,zz+.365]],br[Math.abs(i*19+j*7+i*j)%6]);
    }
    face(c,[[x,0,-.1],[2.0,0,-.1],[.4,0,3.7],[x,0,3.7]],'#47726432');
    face(c,[[4.6,0,-.2],[7.5,0,-.2],[7.5,0,3.5],[3.0,0,3.04]],'#fff2bd58');
    for(let i=0;i<9;i++)rod(c,[i,0,-.1],[i-1.95,0,4.2],'#49665023',2.0);
    rod(c,[-.6,0,2.48],[7.8,0,2.48],'#4b6f6121',2.3);
    c.restore();
    // Blackened iron drainage channel along the unobstructed aisle.
    face(c,[[x+.10,.006,3.42],[X-.18,.006,3.42],[X-.18,.006,3.55],[x+.10,.006,3.55]],'#727b69');
    for(let i=0;i<64;i++)rod(c,[x+.15+i*.12,.008,3.44],[x+.17+i*.12,.008,3.53],'#c4bba0',1.8);
  }
  function glass(c) {
    const x=-.43,X=7.45,z=-.15,Y=3.12,ridgeZ=.67,ridge=3.73,edgeZ=1.65;
    const wall=[[x,.15,z],[X,.15,z],[X,Y,z],[x,Y,z]];
    face(c,wall,grad(c,300,45,720,290,[[0,'#b8d7cb'],[.4,'#deead6'],[.73,'#e8ead5'],[1,'#e6ddae']]));
    c.save();path(c,wall.map(pt));c.clip();
    // Ghosted garden beyond the glass, much lower contrast than the two mobile pots.
    for(let j=0;j<2;j++)for(let i=0;i<49;i++){
      const xx=185+i*16.1+(j?5:0), yy=143+j*25+i*1.9+Math.sin(i*1.17)*13, len=36+(i%5)*5;
      oval(c,xx,yy,len*.32,len,j?'#86ad9180':'#a5c4a978',Math.sin(i)*.45);
      line(c,[xx,yy+len*.65],[xx+Math.sin(i)*4,yy+len*1.7],'#73977c34',1.8);
    }
    for(const i of [0,1,4,6]) {
      const xx=x+i*.98;
      face(c,[[xx+.08,.72,z],[xx+.27,.72,z],[xx+.89,3.15,z],[xx+.72,3.15,z]],'#fffef22f');
    }
    c.restore();
    const light='#8da89a',frame='#607f71',dark='#496a60';
    // Painted brick knee wall, glazed longitudinal lights and exposed steel ribs.
    box(c,x,.03,z-.045,X-x,.50,.11,'#abc0aa','#8ca593','#77927f');
    for(let i=0;i<9;i++){
      let a=x+i*(X-x)/8;
      rod(c,[a,.51,z],[a,Y,z],frame,4.3);rod(c,[a+.012,.51,z+.01],[a+.012,Y,z+.01],'#adc2aa',1);
    }
    for(const y of [.54,1.62,3.10])rod(c,[x,y,z],[X,y,z],frame,y>3?6:3.7);
    face(c,[[x,Y,z],[X,Y,z],[X,ridge,ridgeZ],[x,ridge,ridgeZ]],'#d6e8d6a8');
    face(c,[[x,ridge,ridgeZ],[X,ridge,ridgeZ],[X,Y,edgeZ],[x,Y,edgeZ]],'#f1f3d85b');
    for(let i=0;i<=8;i++){
      const a=x+i*(X-x)/8;
      rod(c,[a,Y,z],[a,ridge,ridgeZ],light,3.6);
      rod(c,[a,ridge,ridgeZ],[a,Y,edgeZ],frame,3.0);
    }
    rod(c,[x,Y,z],[X,Y,z],dark,3.4);rod(c,[x,ridge,ridgeZ],[X,ridge,ridgeZ],frame,4.2);
    rod(c,[x,Y,edgeZ],[X,Y,edgeZ],frame,4);
    for(const a of [x,X]){
      rod(c,[a,Y,z],[a,Y,edgeZ],dark,3);
      rod(c,[a,Y,edgeZ],[a,.03,edgeZ],frame,3.4);
      rod(c,[a,2.82,edgeZ],[a,Y,edgeZ-.50],frame,2.2);
      const [u,v]=P(a,ridge,ridgeZ);line(c,[u,v+2],[u,v-7],dark,2);oval(c,u,v-8,2.6,3.2,'#b3aa76');
    }
    // A round louvred vent at the high end of the southern wall.
    const [u,v]=P(6.75,2.52,z);oval(c,u,v,18.8,18,'#819785');oval(c,u,v,15.6,14.7,'#bdcbb6');
    for(let i=-2;i<=2;i++){const len=Math.sqrt(15*15-i*i*22);line(c,[u-len,v+i*4.5],[u+len,v+i*4.5+1],'#849b88',2);}
  }
  function sign(c,x,z,label) {
    const [u,v]=P(x,.98,z); c.save();c.translate(u,v);c.transform(1,.123,0,1,0,0);
    c.fillStyle='#345548';c.beginPath();c.roundRect(-32,-8,64,16,3);c.fill();
    c.strokeStyle='#adba9d';c.lineWidth=.8;c.stroke();c.fillStyle='#f4f0d9';c.font='600 9px Arial';
    c.textAlign='center';c.textBaseline='middle';c.fillText(label,0,.8);c.restore();
  }
  function bench(c,x,w,type){
    const z=.12,Z=1.22,top=1.14, tableGreen=type==='nursery', tables=tableGreen?['#92a68a','#738d76','#526e60']:['#c9a675','#af8a5f','#956f4b'];
    shadow(c,[x+w*.58,.01,.99],w*47,21,.30);
    for(const z0 of [z+.05,Z-.12])for(const x0 of [x+.11,x+w-.19])box(c,x0,.035,z0,.088,1.05,.08,'#768f79','#546c5a','#405d50');
    box(c,x+.075,.33,z+.09,w-.15,.085,.89,'#acac8f','#899b80','#71856c');
    // Trays below the bench are stock, distinct from the active ferns.
    for(let i=0;i<3;i++){
      const xx=x+.17+i*.42;
      box(c,xx,.416,.48,.35,.20,.50,'#9b9277','#ae8c68','#8d755c');
      rod(c,[xx+.05,.54,.98],[xx+.30,.54,.98],'#715f4c',1);
    }
    box(c,x,top-.10,z,w,.10,Z-z,tables[0],tables[1],tables[2]);
    for(let i=1;i<6;i++)rod(c,[x+.015,top+.001,z+i*.18],[x+w-.013,top+.001,z+i*.18],tableGreen?'#647e6a':'#a4845a',.7);
    if(!tableGreen){
      // A manifold supplies each drip head independently from a central header.
      rod(c,[x+.11,1.14,.22],[x+.11,2.00,.22],'#768a79',4);
      rod(c,[x+.11,2.0,.22],[x+w-.12,2.0,.22],'#92a58d',3.2);
      for(const a of slots[type]){
        rod(c,[a[0],2,.22],[a[0],2,.87],'#8a9984',2.2);
        rod(c,[a[0],2,.87],[a[0],1.91,.87],'#5c7362',3.7);
      }
      sign(c,x+w/2,1.23,type==='sun'?'SUN':'SHADE');
    } else sign(c,x+w/2,1.23,'NURSERY');
  }
  function canopy(c) {
    // Short cantilevered linen awning. No pole stands in the robot's aisle.
    const x=-.36,X=1.99,z=.01,Z=1.21, y=2.74,Y=2.53;
    for(let i=0;i<9;i++){
      const a=x+(X-x)*i/9,b=x+(X-x)*(i+1)/9;
      face(c,[[a,y,z],[b,y,z],[b,Y,Z],[a,Y,Z]],i%2?'#658876':'#96ad8e');
      face(c,[[a,Y,Z],[b,Y,Z],[b,Y-.105,Z],[a,Y-.105,Z]],i%2?'#537864':'#83a182');
    }
    rod(c,[x,Y,Z],[X,Y,Z],'#9db19a',2);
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
    const colors=terrace?['#92593c','#db9d75','#a7684a']:['#4d716b','#90b3a0','#526f69'];
    c.beginPath();c.moveTo(-r,top);c.lineTo(-r*.74,bottom);c.bezierCurveTo(-6,bottom+3,7,bottom+3,r*.74,bottom);
    c.lineTo(r,top);c.closePath();c.fillStyle=grad(c,-r,0,r,0,[[0,colors[0]],[.37,colors[1]],[1,colors[2]]]);c.fill();
    c.fillStyle=colors[0];c.fillRect(-r-1,top-3,2*r+2,4);
    oval(c,0,top-3,r+1,4.5,colors[1]);oval(c,0,top-3,r-1.5,3.3,wet?'#383b2e':'#79583c');
    const ink=terrace?['#366a51','#5b8861','#719869','#488064']:['#54794d','#668a43','#4b744a','#88a350'];
    // Seven arched fronds, each sporting leaflets cut in its own local direction.
    const count=terrace?9:7;
    for(let i=0;i<count;i++){
      const f=i/(count-1),side=2*f-1, dx=side*(terrace?36:31)+2.2*Math.sin(i*1.65),len=(terrace?36:48)*(1-.60*Math.abs(side));
      const bx=2*Math.sin(i*.98), by=-5+(i%2), cx=dx*.44, cy=-9-len*1.26, tx=dx, ty=-6-len*.70-3*Math.cos(i*.9);
      c.beginPath();c.moveTo(bx,by);c.quadraticCurveTo(cx,cy,tx,ty);c.strokeStyle=ink[(i+2)%4];c.lineWidth=terrace?1.2:1.8;c.stroke();
      const num=terrace?8:7;
      for(let j=1;j<=num;j++){
        const t=j/(num+1),u=1-t;
        const px=u*u*bx+2*u*t*cx+t*t*tx,py=u*u*by+2*u*t*cy+t*t*ty;
        const vx=2*(u*(cx-bx)+t*(tx-cx)),vy=2*(u*(cy-by)+t*(ty-cy)), d=Math.hypot(vx,vy)||1;
        const L=(terrace?6.05:7.25)*Math.sin(Math.PI*(.13+.79*t))*(1-.27*Math.abs(side));
        for(const sg of [-1,1])leaf(c,px,py,px+(vx*.63-vy*sg)*L/d,py+(vy*.63+vx*sg)*L/d,terrace?1.55:2.55,ink[(i+j+(sg===1?0:1))%4]);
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
    const shade=s.target==='shade',cx=shade?.77:6.26, [x,y]=P(cx,.98,1.23);
    oval(c,x-24,y-2.1,3.6,3.6,shade?'#bbdfcd':'#ffd18a');
    oval(c,x-24,y-2.1,1.7,1.7,shade?'#f1fff2':'#fff9dc');
    c.strokeStyle=shade?'#498d7875':'#d0933975';c.lineWidth=1.9;
    for(const p of slots[s.target]){const [u,v]=P(p[0],1.145,p[2]);c.beginPath();c.ellipse(u,v,21,6,.1,0,TAU);c.stroke();}
    const bodies=s.plants.map(p=>({d:p.pos[0]*43/89+p.pos[2],p}));
    bodies.push({d:s.pose.x*43/89+s.pose.z});
    bodies.sort((a,b)=>a.d-b.d).forEach(o=>o.p?plant(c,o.p,s):window.KitchenActor.draw(c,s.pose));
    c.restore();
  }
  window.GlasshouseArt={slots,drawBase,drawFrame};
})();
