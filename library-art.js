/* A miniature circulation room. The artwork shares the episode's coordinates;
   nothing here advances the plan or changes which physical volume is in hand. */
(() => {
  'use strict';
  const P=(x,y,z)=>window.KitchenRoom.project(x,y,z);
  const pt=a=>P(...a);
  function poly(c,points,fill) {
    c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle=fill;c.fill();
  }
  function face(c,pts,col){poly(c,pts.map(pt),col);}
  function line(c,a,b,col,w=1){c.beginPath();c.moveTo(...pt(a));c.lineTo(...pt(b));c.strokeStyle=col;c.lineWidth=w;c.stroke();}
  function box(c,x,y,z,w,h,d,up,front,side) {
    const X=x+w,Y=y+h,Z=z+d;
    face(c,[[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]],front);
    face(c,[[X,y,z],[X,y,Z],[X,Y,Z],[X,Y,z]],side);
    face(c,[[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]],up);
  }
  function grad(c,x,y,X,Y,a,b){const g=c.createLinearGradient(x,y,X,Y);g.addColorStop(0,a);g.addColorStop(1,b);return g;}
  function oval(c,x,y,rx,ry,col){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill();}
  function frontArt(c,x,y,z,fn){const a=P(x,y,z);c.save();c.transform(89/74,11/74,0,1,...a);fn();c.restore();}
  const brass=['#d3bc86','#a18c64','#6e624c'];
  function plank(c,x,y,z,w,h,d){
    const a=P(x,y,z),b=P(x+w,y,z+d);
    box(c,x,y,z,w,h,d,grad(c,...a,...b,'#ad9275','#c4a68a'),'#846b56','#705f50');
    line(c,[x+.02,y+h,z+d],[x+w-.02,y+h,z+d],'#cfb99a',1.1);
  }
  function post(c,x,z,h,col=['#686453','#494d44','#363e39'],y=.07,width=.065){box(c,x,y,z,width,h,width,...col);}
  function feet(c,x,z,w,d,top){for(const i of [0,w-.075])for(const j of [0,d-.075])post(c,x+i,z+j,top,undefined,.07,.075);}
  function shadow(c,x,z,w,d,opacity=.13){const p=P(x,.01,z);c.save();c.translate(...p);c.rotate(.10);c.scale(w,d);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(48,43,35,'+opacity+')');g.addColorStop(1,'rgba(48,43,35,0)');oval(c,0,0,1,1,g);c.restore();}
  function windowArch(c,x,y,z,w,h) {
    frontArt(c,x,y,z,()=>{
      const r=w/2;
      function shape(){c.beginPath();c.moveTo(-r,h);c.lineTo(-r,r);c.arc(0,r,r,Math.PI,Math.PI*2);c.lineTo(r,h);c.closePath();}
      shape();c.fillStyle=grad(c,-r,4,r,h,'#a6c3c5','#f5ead1');c.fill();c.save();c.clip();
      // A distant canopy, not another row of miniature objects competing with the books.
      for(let i=0;i<2;i++){
        c.beginPath();c.moveTo(-r,h);
        for(let j=0;j<=12;j++){const X=-r+j*w/12,yy=h-16+i*8+7*Math.sin((X+x*17)*.058+i)+3*Math.sin(X*.14+i);c.lineTo(X,yy);}
        c.lineTo(r,h);c.fillStyle=i?'#a6b3a5':'#b5c4b5';c.fill();
      }
      c.strokeStyle='#f0e2c9';c.lineWidth=2.5;
      for(const X of [-r*.5,r*.5]){c.beginPath();c.moveTo(X,r);c.lineTo(X,h);c.stroke();}
      c.beginPath();c.arc(0,r,r*.48,Math.PI,2*Math.PI);c.stroke();
      for(const phi of [-Math.PI*.76,-Math.PI*.5,-Math.PI*.24]){
        c.beginPath();c.moveTo(Math.cos(phi)*r*.48,r+Math.sin(phi)*r*.48);c.lineTo(Math.cos(phi)*r,r+Math.sin(phi)*r);c.stroke();}
      for(const yy of [r,h*.71]){c.beginPath();c.moveTo(-r,yy);c.lineTo(r,yy);c.stroke();}c.restore();
      shape();c.strokeStyle='#d3c3aa';c.lineWidth=8;c.stroke();shape();c.strokeStyle='#827d6e';c.lineWidth=3.1;c.stroke();
      c.fillStyle='#d1c1a8';c.fillRect(-r-5,h+2,w+10,3.7);
    });
  }
  const spines=['#65786f','#b39981','#75807e','#ac9e7b','#8e8175','#939580','#998676','#b8ac95','#64716b'];
  function shelving(c) {
    const x=-.30,z=-.12,w=4.41,y=.40;
    box(c,x,y,z,w,3.06,.22,'#82705c',grad(c,210,15,226,282,'#574d44','#776858'),'#554c42');
    for(let row=0;row<4;row++){
      const B=y+.07+row*.73;
      for(let bay=0;bay<3;bay++){
        const end=x+.10+(bay+1)*1.43-.09;
        let bx=x+.13+bay*1.43;
        const folios=(row+bay)%3===0;
        const count=folios?5:7+(row+2*bay)%3;
        // Each bay has its own arrangement; keep open shelf space around a small stack of folios.
        for(let k=0;k<count;k++){
          const seed=(17*k+11*bay+7*row+row*k*5)%23;
          const bw=.081+(seed%9)*.006,h=.33+(seed%7)*.045;
          if(bx+bw>end)break;
          const col=spines[(row*3+bay*2+k*5)%spines.length];
          box(c,bx,B,.075,bw,h,.24,seed%2?'#c1b59f':'#cbbfa7',col,'#756d61');
          line(c,[bx+.014,B+.015,.317],[bx+.014,B+h-.012,.317],'rgba(236,227,201,.20)',.85);
          const stripe=(yy,color)=>line(c,[bx+.009,B+yy,.317],[bx+bw-.009,B+yy,.317],color,1.1);
          if(seed%3===0){stripe(h*.77,'rgba(224,209,174,.68)');stripe(.07,'rgba(224,209,174,.46)');}
          bx+=bw+.014+(seed===0?.055:0);
        }
        if(folios){for(let k=0;k<3;k++){const X=end-.47+(k%2)*.035,Z=.075+k*.008;
          box(c,X,B+k*.081,Z,.45-k*.024,.064,.235,'#b6a78e','#c3b7a2','#aaa28e');
          box(c,X-.006,B+k*.081+.060,Z-.004,.462-k*.024,.018,.246,'#958b79',spines[(bay+k*2)%9],'#827562');}}
      }
      box(c,x-.01,B-.075,.07,w+.02,.075,.30,'#b09b80','#88755f','#6a5b4e');
    }
    for(let v=0;v<4;v++){
      const X=x+v*1.43;box(c,X,y,.09,.10,2.98,.29,'#ae987a','#8b7762','#716152');
      line(c,[X+.027,y+.06,.385],[X+.027,3.35,.385],'#a48e73',1.4);
    }
    box(c,x-.025,3.33,z,w+.08,.10,.53,'#9d866c','#786552','#665848');
    box(c,x-.07,3.42,z-.03,w+.16,.09,.62,'#aa9275','#89745f','#70604e');
    line(c,[x-.05,3.47,.46],[x+w+.07,3.47,.46],'#c6ae8e',1);
  }
  // The shadow-side of each window crossbar stays unlit as sunlight falls
  // across a horizontal receiver. Sashes share the actual rear-wall centres.
  function sunPatch(c,surface,limits,alpha) {
    c.save();c.beginPath();
    limits.map(a=>pt(a)).forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.clip();
    for(const cx of [5.15,6.54]){
      for(const [lo,hi] of [[-.505,-.26],[-.23,.23],[.26,.505]]){
        for(const [near,far] of [[.55,1.48],[1.55,2.82],[2.89,3.28]]){
          const a=near-surface*.72,b=far-surface*.72;
          const vertex=(u,d)=>[cx+u-.49*d,surface+.001,d];
          const start=pt(vertex(lo,a)),finish=pt(vertex(hi,b));
          face(c,[vertex(lo,a),vertex(hi,a),vertex(hi,b),vertex(lo,b)],grad(c,...start,...finish,'rgba(255,247,212,'+alpha+')','rgba(255,251,226,'+alpha*.53+')'));
        }
      }
    }c.restore();
  }
  function roomShell(c) {
    const l=-.38,r=7.64,b=-.22,f=4.40;
    c.save();c.shadowColor='#43423c38';c.shadowBlur=20;c.shadowOffsetY=12;
    box(c,l+.035,-.16,b+.03,r-l-.07,.12,f-b-.06,'#aca08c','#a69b87','#908675');c.restore();
    box(c,l,-.065,b,r-l,.065,f-b,'#d8cab4','#c7b7a0','#b1a18d');
    // Quiet, pale oak lengths keep the few saturated volumes legible on small screens.
    for(let j=0;j<13;j++){let z=b+j*.36;for(let i=-1;i<9;i++){
      const x=l+i*1.07+(j%2)*.52,A=Math.max(l,x),X=Math.min(r,x+1.06),Z=Math.min(f,z+.35);
      if(X<=A||Z<=z)continue;face(c,[[A,.005,z],[X,.005,z],[X,.005,Z],[A,.005,Z]],['#d9cbb7','#dfd2bf','#dfcfb9','#ddd1bd','#d8c9b4'][(i+2*j+20)%5]);
    }}
    box(c,l,0,b,r-l,3.52,.12,'#eee8dc',grad(c,185,24,885,295,'#ddd4c2','#f0eadc'),'#c1b7a6');
    box(c,l,0,b+.11,r-l,1.19,.03,'#a1aaa0','#95a098','#748077');
    for(let x=l+.25;x<r-.52;x+=.78){
      const x1=x+.66,z=b+.145;
      line(c,[x,.14,z],[x,.97,z],'#8b978e',1.4);line(c,[x,.97,z],[x1,.97,z],'#87948b',1.4);
      line(c,[x1,.97,z],[x1,.14,z],'#a6aea2',1.4);line(c,[x1,.14,z],[x,.14,z],'#b0b6a9',1.4);
    }
    box(c,l,1.17,b+.10,r-l,.075,.09,'#b5b8a7','#919d92','#7b897e');
    box(c,l,.014,b+.09,r-l,.10,.10,'#8a978c','#78877c','#718074');
    windowArch(c,5.15,3.39,b+.14,83,113);windowArch(c,6.54,3.39,b+.14,83,113);
    shelving(c);
    // Flatweave runner: a broad unbroken field around the moving silhouette.
    for(const [X,Z,x1,z1,colour] of [[.08,1.84,5.12,2.78,'#b7af97'],[.10,1.86,5.09,2.75,'#8e9c90'],[.17,1.90,5.02,2.70,'#b2b8a4'],[.195,1.93,4.99,2.67,'#98a699']]){
      face(c,[[X,.012,Z],[x1,.012,Z],[x1,.012,z1],[X,.012,z1]],colour);
    }
    for(const X of [.085,5.11])for(let j=0;j<16;j++){
      const z=1.865+j*.057;line(c,[X,.014,z],[X+(X<1?-.047:.047),.014,z],'#aaab96',.8);
    }
    sunPatch(c,.02,[[l,.02,b],[r,.02,b],[r,.02,f],[l,.02,f]],.39);
  }
  function tables(c) {
    shadow(c,1.05,.84,123,21);feet(c,-.10,.44,2.35,.79,1.22);
    plank(c,-.17,.32,.37,2.48,.10,.92);plank(c,-.19,1.19,.33,2.51,.102,.96);
    for(const x of [.10,1.26]){
      box(c,x,.425,.53,.61,.16,.53,'#bbae94','#aa9a7e','#91836e');
      line(c,[x+.22,.52,1.062],[x+.39,.52,1.062],'#7e7567',2.6);
    }
    shadow(c,4.60,.86,190,26,.18);feet(c,2.50,.37,4.20,.86,1.25);
    box(c,2.42,.76,.33,4.41,.52,.91,'#77847a','#465e54','#43574e');
    for(let i=0;i<4;i++){
      const X=2.49+i*1.07;
      box(c,X,.81,1.244,.98,.37,.018,'#718176','#62766b','#394e45');
      line(c,[X+.07,.864,1.265],[X+.9,.864,1.265],'#738478',.9);
      box(c,X+.37,1.03,1.27,.24,.055,.018,'#c7b799','#a29174','#82745d');
      line(c,[X+.423,1.054,1.29],[X+.56,1.054,1.29],'#6f6a5d',1);
    }
    plank(c,2.36,1.268,.25,4.55,.096,1.07);
    sunPatch(c,1.365,[[2.36,1.365,.25],[6.91,1.365,.25],[6.91,1.365,1.32],[2.36,1.365,1.32]],.28);
    box(c,2.65,1.365,.52,.90,.015,.61,'#657b6e','#53695e','#52695e');
    for(const Z of [.552,1.1])line(c,[2.69,1.382,Z],[3.505,1.382,Z],'#94a18c',.75);
    box(c,5.52,1.365,.50,.82,.027,.69,'#465d5a','#6a7770','#4b5a55');
    box(c,5.575,1.396,.54,.71,.003,.58,'#9ebeb4','#7e9c90','#758f87');
    // Monitor behind the optical glass.
    box(c,5.86,1.368,.43,.17,.30,.09,'#75847c','#52605a','#394b46');
    box(c,5.61,1.58,.35,.75,.47,.10,'#51625b','#43534d','#36453f');
    face(c,[[5.66,1.63,.454],[6.32,1.63,.454],[6.32,2,.454],[5.66,2,.454]],'#c3d0b5');
    for(let i=0;i<10;i++)line(c,[5.77+i*.046,1.73,.457],[5.77+i*.046,1.91,.457],'#64796b',i%3===0?2:1);
    // A brass-and-jade reading lamp; equipment is deliberately secondary to the two books.
    const [lx,ly]=P(4.45,1.365,.63);
    c.save();c.translate(lx,ly);c.rotate(.11);c.scale(38,10);
    const pool=c.createRadialGradient(0,0,.08,0,0,1);pool.addColorStop(0,'rgba(255,229,166,.49)');pool.addColorStop(1,'rgba(255,229,166,0)');oval(c,0,0,1,1,pool);c.restore();
    oval(c,lx,ly,12,4,'#7b7157');oval(c,lx,ly-1,10,3,'#c8ad70');
    line(c,[4.45,1.36,.63],[4.45,2.14,.63],'#aa8956',3.5);
    c.save();c.translate(lx,ly-51);c.rotate(.12);c.beginPath();c.moveTo(-22,1);c.quadraticCurveTo(-22,-13,-12,-13);c.lineTo(14,-13);c.quadraticCurveTo(22,-12,22,1);c.closePath();c.fillStyle=grad(c,0,-13,0,2,'#658c73','#315847');c.fill();oval(c,0,1,22,3,'#e6d9a4');c.restore();
  }
  function castFurniture(c,x,z,w,d,h) {
    // Cast toward the reader, away from the windows. The table footprints stay
    // separate from the soft contact shadows directly beneath their feet.
    const dx=-.43*h,dz=.70*h;
    const corner=(u,v)=>[u,.026,v];
    const a=pt(corner(x,z+d-.15)),b=pt(corner(x+dx,z+d+dz));
    face(c,[corner(x+dx,z+dz),corner(x+w+dx,z+dz),corner(x+w+dx,z+d+dz),corner(x+dx,z+d+dz)],
      grad(c,...a,...b,'rgba(77,76,65,.13)','rgba(86,85,73,.04)'));
    for(const X of [x+.09,x+w-.09])for(const Z of [z+.09,z+d-.09]){
      line(c,corner(X,Z),corner(X+dx,Z+dz),'rgba(96,93,80,.12)',2.5);
    }
  }
  function trolley(c) {
    // Foreground station participates in the painter's order with agent and books.
    const x=6.17,z=2.89,w=1.20,d=.88;
    for(const X of [x+.10,x+w-.12])for(const Z of [z+.07,z+d-.12]){let p=P(X,.11,Z);oval(c,...p,5.2,7,'#505852');oval(c,p[0]+.8,p[1],2,3,'#a5977e');post(c,X,Z,1.06,brass,.19,.045);}
    function rail(X,Z,Y,x2,z2,y2){line(c,[X,Y,Z],[x2,y2,z2],'#887858',3.6);line(c,[X,Y+.014,Z],[x2,y2+.014,z2],'#cdb990',1.15);}
    const end=x+w-.10;
    rail(end,z+.06,1.34,end,z+.06,1.65);rail(end,z+d-.10,1.34,end,z+d-.10,1.65);
    rail(end,z+.06,1.65,end,z+d-.10,1.65);
    plank(c,x,.30,z,w,.08,d);
    box(c,x+.12,.39,z+.21,.52,.09,.39,'#c1ae85','#b4aa8d','#826f5e');
    box(c,x+.16,.48,z+.22,.56,.08,.40,'#748780','#c1b6a1','#5f736b');
    plank(c,x-.035,1.245,z-.025,w+.07,.11,d+.06);
    line(c,[x+.14,1.295,z+d+.04],[x+w-.14,1.295,z+d+.04],'#b89c70',1);
  }
  function volume(c,b) {
    const [x,y,z]=b.pos, atlas=b.id==='atlas',w=.55,d=.50,h=.083;
    const l=x-w/2,r=x+w/2,B=z-d/2,F=z+d/2,by=y-h/2,Y=y+h/2;
    const cover=atlas?'#214e83':'#ab423b', shade=atlas?'#183d66':'#783733', foil=atlas?'#f4d391':'#f7d3a1';
    if(b.at!=='hand'&&b.at!=='transit'){
      const p=P(x+.015,by-.012,z+.035);oval(c,...p,27,5.4,'rgba(49,40,32,.15)');
    }
    box(c,l,by,B,w,.018,d,shade,shade,shade);box(c,l+.010,by+.018,B+.01,w-.02,.046,d-.022,'#e9dcb7','#ede3c9','#d5c9a9');
    box(c,l,Y-.017,B,w,.018,d,cover,shade,shade);
    const top=(dx,dz)=>[x+.022+dx,Y+.006,z+dz];
    line(c,[l+.047,Y+.003,B+.012],[l+.047,Y+.003,F-.012],atlas?'#6389af':'#ce7770',1.15);
    for(const Z of [B+.038,F-.038])line(c,[l+.082,Y+.003,Z],[r-.035,Y+.003,Z],foil,.83);
    if(atlas){
      const ring=Array.from({length:17},(_,i)=>top(.132*Math.cos(i*Math.PI/8),.132*Math.sin(i*Math.PI/8)));
      c.beginPath();ring.map(pt).forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.strokeStyle=foil;c.lineWidth=.8;c.stroke();
      const A=[[0,-.175],[.025,-.032],[.123,0],[.026,.023],[0,.173],[-.029,.03],[-.123,0],[-.024,-.034]];
      face(c,A.map(([dx,dz])=>top(dx,dz)),foil);
      face(c,[top(0,0),top(0,-.175),top(.025,-.032)],'#aa8c58');
    }else{
      face(c,[[-.17,.102],[-.054,-.10],[.02,-.022],[.073,-.077],[.166,.102]].map(([dx,dz])=>top(dx,dz)),foil);
      face(c,[[-.054,-.10],[-.025,.048],[.02,-.022]].map(([dx,dz])=>top(dx,dz)),'#c3996d');
      const [sx,sy]=pt(top(.113,-.102));oval(c,sx,sy,2.8,1.5,'#f3ca92');
    }
    if(b.band>.001){
      const half=.055*b.band;
      face(c,[[x+.083-half,Y+.009,B],[x+.083+half,Y+.009,B],[x+.083+half,Y+.009,F],[x+.083-half,Y+.009,F]],'#ebdbb2');
      face(c,[[x+.083-half,by,F+.002],[x+.083+half,by,F+.002],[x+.083+half,Y,F+.002],[x+.083-half,Y,F+.002]],'#c9b88f');
    }
  }
  function glimpse(c,s,b){
    if(s.focus===b.id && (s.effect==='scan'||s.effect==='void')){
      const [x,y,z]=b.pos,Z=z-.23+.46*Math.abs(Math.sin(s.effectProgress*Math.PI*2));
      line(c,[x-.26,y+.055,Z],[x+.26,y+.055,Z],s.effect==='scan'?'#b7eed3':'#f6bc91',2.8);
    }
  }
  function base(c){
    c.save();c.lineCap='round';c.lineJoin='round';roomShell(c);
    c.save();c.beginPath();
    [[-.38,0,-.22],[7.64,0,-.22],[7.64,0,4.40],[-.38,0,4.40]].map(pt)
      .forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.clip();
    castFurniture(c,-.16,.35,2.48,.91,1.28);castFurniture(c,2.36,.25,4.55,1.07,1.36);
    castFurniture(c,6.15,2.89,1.23,.88,1.33);c.restore();
    tables(c);shadow(c,6.82,3.52,70,18);c.restore();
  }
  function frame(c,s) {
    c.save();c.lineJoin='round';c.lineCap='round';
    const depth=(x,z)=>x*43/89+z;
    const items=[
      [depth(6.58,3.19)-.06,()=>trolley(c)],
      [depth(s.pose.x,s.pose.z),()=>window.KitchenActor.draw(c,s.pose)]
    ];
    for(const b of Object.values(s.books)){
      const [x,,z]=b.pos;
      items.push([depth(x,z)+(b.at==='pickup'?.06:0),()=>{volume(c,b);glimpse(c,s,b);}]);
    }
    items.sort((a,b)=>a[0]-b[0]);for(const [,draw] of items)draw();c.restore();
  }
  window.LibraryArt={base,frame};
})();
