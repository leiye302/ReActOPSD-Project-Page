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
  function lettering(c,txt,x,y,z,size=9,col='#38463d'){
    frontArt(c,x,y,z,()=>{c.font='600 '+size+'px Georgia, serif';c.textAlign='center';c.fillStyle=col;c.fillText(txt,0,0);});
  }
  const wood=['#af7956','#915f44','#694637'],brass=['#e4c68a','#ac8e5d','#7a654b'];
  function plank(c,x,y,z,w,h,d){box(c,x,y,z,w,h,d,...wood);}
  function post(c,x,z,h,col=['#686453','#494d44','#363e39'],y=.07,width=.065){box(c,x,y,z,width,h,width,...col);}
  function feet(c,x,z,w,d,top){for(const i of [0,w-.075])for(const j of [0,d-.075])post(c,x+i,z+j,top,undefined,.07,.075);}
  function shadow(c,x,z,w,d,opacity=.13){const p=P(x,.01,z);c.save();c.translate(...p);c.rotate(.10);c.scale(w,d);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(48,43,35,'+opacity+')');g.addColorStop(1,'rgba(48,43,35,0)');oval(c,0,0,1,1,g);c.restore();}
  function windowArch(c,x,y,z,w,h) {
    frontArt(c,x,y,z,()=>{
      const r=w/2;
      function shape(){c.beginPath();c.moveTo(-r,h);c.lineTo(-r,r);c.arc(0,r,r,Math.PI,Math.PI*2);c.lineTo(r,h);c.closePath();}
      shape();c.fillStyle=grad(c,0,10,0,h,'#b6d0c9','#f7e9c7');c.fill();c.save();c.clip();
      for(let i=0;i<6;i++){let X=i*18-r-10;const yy=h-14-(i*13%30);c.fillStyle=i%2?'#a1b0a0':'#aabbad';c.fillRect(X,yy,19,h-yy);poly(c,[[X-3,yy],[X+10,yy-10],[X+20,yy]],'#8c9d91');}
      c.strokeStyle='#d8c7a8';c.lineWidth=3;for(const off of [-r*.35,r*.35]){c.beginPath();c.moveTo(off,0);c.lineTo(off,h);c.stroke();}
      for(const yy of [r,h*.65]){c.beginPath();c.moveTo(-r,yy);c.lineTo(r,yy);c.stroke();}c.restore();
      shape();c.strokeStyle='#ac9c81';c.lineWidth=6;c.stroke();shape();c.strokeStyle='#e8d9bb';c.lineWidth=2;c.stroke();
    });
  }
  const spines=['#466b61','#a15848','#576b7a','#c1a26a','#68546a','#8d885c','#8c654b','#b28e76','#4c5d59'];
  function shelving(c) {
    const x=-.30,z=-.12,w=4.41,y=.40;
    box(c,x,y,z,w,3.06,.22,'#97775f','#5b4b42','#56463d');
    for(let row=0;row<4;row++){
      const B=y+.07+row*.73;
      for(let bay=0;bay<3;bay++){
        let bx=x+.13+bay*1.43;
        for(let k=0;k<12;k++){
          const seed=(13*k+11*bay+7*row)%23;
          const bw=.072+seed*.0034,h=.38+(seed%6)*.046;
          if(bx+bw>x+.10+(bay+1)*1.43-.09)break;
          const col=spines[(row*3+bay*2+k*5)%spines.length];
          box(c,bx,B,.075,bw,h,.24,'#d5c9a9',col,col);
          const stripe=(yy,color)=>line(c,[bx+.009,B+yy,.317],[bx+bw-.009,B+yy,.317],color,1.1);
          if(seed%3!==0)stripe(h*.76,'rgba(230,206,155,.75)');
          if(seed%2===0){stripe(.09,'#d3c5a2');stripe(.12,'rgba(221,206,174,.55)');}
          bx+=bw+.014+(seed===0?.055:0);
        }
      }
      box(c,x-.01,B-.075,.07,w+.02,.075,.30,'#b29270','#89674c','#69523f');
    }
    for(let v=0;v<4;v++){const X=x+v*1.43;box(c,X,y,.09,.095,2.98,.29,'#c29e74','#98785a','#755a46');}
    box(c,x-.07,3.41,z-.03,w+.16,.15,.63,'#b59370','#8b684d','#74553e');
    line(c,[x-.05,3.49,.46],[x+w+.07,3.49,.46],'#d9b98b',1.5);
  }
  function roomShell(c) {
    const l=-.38,r=7.64,b=-.22,f=4.40;
    c.save();c.shadowColor='#544a352e';c.shadowBlur=13;c.shadowOffsetY=9;box(c,l,-.13,b,r-l,.13,f-b,'#cdb494','#b39578','#987b65');c.restore();
    // Oak parquet with dark inlay at the perimeter.
    for(let j=0;j<13;j++){let z=b+j*.36;for(let i=-1;i<9;i++){
      const x=l+i*1.07+(j%2)*.52,A=Math.max(l,x),X=Math.min(r,x+1.06),Z=Math.min(f,z+.35);
      if(X<=A||Z<=z)continue;face(c,[[A,.005,z],[X,.005,z],[X,.005,Z],[A,.005,Z]],['#cfb99a','#d9c5aa','#d5bea0','#dbc8ac','#cfb594'][(i+2*j+20)%5]);
    }}
    box(c,l,0,b,r-l,3.52,.12,'#eae1cc',grad(c,0,0,0,350,'#eee7d4','#d1c3a7'),'#bdac91');
    box(c,l,0,b+.11,r-l,1.19,.03,'#727263','#647267','#4c5c54');
    box(c,l,1.17,b+.10,r-l,.07,.09,'#ad9670','#8d785a','#7b6d53');
    windowArch(c,5.15,3.39,b+.14,83,113);windowArch(c,6.54,3.39,b+.14,83,113);
    shelving(c);
    // Inlaid runners lead from the returns folios to the pickup station.
    face(c,[[.12,.012,1.85],[5.07,.012,1.85],[5.07,.012,2.72],[.12,.012,2.72]],'#a88c73');
    face(c,[[.16,.014,1.88],[5.02,.014,1.88],[5.02,.014,2.69],[.16,.014,2.69]],'#a4a795');
    for(const z of [1.95,2.61])line(c,[.2,.015,z],[4.99,.015,z],'#d6ccb2',1.3);
  }
  function tables(c) {
    shadow(c,1.05,.84,123,21);feet(c,-.10,.44,2.35,.79,1.22);
    plank(c,-.17,.32,.37,2.48,.10,.92);plank(c,-.19,1.19,.33,2.51,.102,.96);
    for(const [x,z] of [[.12,.6],[.58,.59],[1.61,.59]]){box(c,x,.42,z,.35,.115,.4,'#c4baa4','#b19c80','#b4a385');}
    lettering(c,'RETURNS',1.06,1.204,1.30,6.6,'#f6e8c8');
    shadow(c,4.60,.84,187,22);feet(c,2.50,.37,4.20,.86,1.25,['#534e43','#494339','#39382d']);
    box(c,2.42,.83,.33,4.41,.45,.91,'#91a398','#71877c','#52695f');
    for(let i=0;i<4;i++){box(c,2.50+i*1.06,.91,1.246,.95,.28,.013,'#a1afa3','#87998d','#6f8176');line(c,[2.84+i*1.06,1.12,1.27],[3.03+i*1.06,1.12,1.27],'#dac89e',2);}
    plank(c,2.36,1.268,.25,4.55,.096,1.07);
    box(c,2.65,1.365,.52,.90,.015,.61,'#677e70','#53695e','#52695e');
    box(c,5.52,1.365,.50,.82,.027,.69,'#465d5a','#6a7770','#4b5a55');
    box(c,5.575,1.396,.54,.71,.003,.58,'#9ebeb4','#7e9c90','#758f87');
    // Monitor behind the optical glass.
    box(c,5.86,1.368,.43,.17,.30,.09,'#75847c','#52605a','#394b46');
    box(c,5.61,1.58,.35,.75,.47,.10,'#51625b','#43534d','#36453f');
    face(c,[[5.66,1.63,.454],[6.32,1.63,.454],[6.32,2,.454],[5.66,2,.454]],'#c3d0b5');
    for(let i=0;i<10;i++)line(c,[5.77+i*.046,1.73,.457],[5.77+i*.046,1.91,.457],'#64796b',i%3===0?2:1);
    // A brass-and-jade reading lamp; equipment is deliberately secondary to the two books.
    const [lx,ly]=P(4.45,1.365,.63);oval(c,lx,ly,12,4,'#7b7157');oval(c,lx,ly-1,10,3,'#c8ad70');
    line(c,[4.45,1.36,.63],[4.45,2.14,.63],'#aa8956',3.5);
    c.save();c.translate(lx,ly-51);c.rotate(.12);c.beginPath();c.moveTo(-22,1);c.quadraticCurveTo(-22,-13,-12,-13);c.lineTo(14,-13);c.quadraticCurveTo(22,-12,22,1);c.closePath();c.fillStyle=grad(c,0,-13,0,2,'#658c73','#315847');c.fill();oval(c,0,1,22,3,'#e6d9a4');c.restore();
  }
  function trolley(c) {
    // Foreground station participates in the painter's order with agent and books.
    const x=6.17,z=2.89,w=1.20,d=.88;
    for(const X of [x+.10,x+w-.12])for(const Z of [z+.07,z+d-.12]){let p=P(X,.11,Z);oval(c,...p,5.2,7,'#5a564b');oval(c,p[0]+.8,p[1],2,3,'#a5977e');post(c,X,Z,1.06,brass,.19,.045);}
    plank(c,x,.30,z,w,.08,d);
    box(c,x+.12,.39,z+.21,.52,.09,.39,'#c1ae85','#b4aa8d','#826f5e');
    box(c,x+.16,.48,z+.22,.56,.08,.40,'#748780','#c1b6a1','#5f736b');
    plank(c,x-.035,1.245,z-.025,w+.07,.11,d+.06);
    lettering(c,'PICKUP',x+w*.51,1.266,z+d+.04,6.8,'#f3ddae');
  }
  function volume(c,b) {
    const [x,y,z]=b.pos, atlas=b.id==='atlas',w=.55,d=.50,h=.083;
    const l=x-w/2,r=x+w/2,B=z-d/2,F=z+d/2,by=y-h/2,Y=y+h/2;
    const cover=atlas?'#3261a3':'#bb5347', shade=atlas?'#24477a':'#873a34', foil=atlas?'#e7ce87':'#f1ce91';
    box(c,l,by,B,w,.018,d,shade,shade,shade);box(c,l+.010,by+.018,B+.01,w-.02,.046,d-.022,'#e9dcb7','#ede3c9','#d5c9a9');
    box(c,l,Y-.017,B,w,.018,d,cover,shade,shade);
    line(c,[l+.04,Y+.003,B+.02],[l+.04,Y+.003,F-.02],foil,.85);
    for(const Z of [B+.04,F-.04])line(c,[l+.085,Y+.003,Z],[r-.035,Y+.003,Z],foil,.9);
    const A=atlas?[[0,-.155],[.025,-.039],[.119,0],[.026,.027],[0,.155],[-.029,.03],[-.115,0],[-.024,-.034]]:[[-.14,.066],[-.045,-.092],[.028,-.014],[.06,-.043],[.139,.066]];
    face(c,A.map(([dx,dz])=>[x+dx+.027,Y+.006,z+dz]),foil);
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
    if(b.id!==s.intent || !/Slot$/.test(b.at)||s.phase==='success')return;
    const [x,y,z]=b.pos;const col=s.intent==='guide'?'#bc7f51':'#699ecb';
    for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
      const X=x+sx*.33,Z=z+sz*.31;
      line(c,[X-sx*.09,y-.031,Z],[X,y-.031,Z],col,1.7);
      line(c,[X,y-.031,Z],[X,y-.031,Z-sz*.095],col,1.7);
    }
  }
  function base(c){c.save();c.lineCap='round';c.lineJoin='round';roomShell(c);tables(c);shadow(c,6.82,3.52,70,18);c.restore();}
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
