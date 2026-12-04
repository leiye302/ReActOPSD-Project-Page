/* Original axonometric kitchen. All furniture, materials and light are drawn locally. */
(() => {
  'use strict';
  const project = (x, y, z) => [235 + 89 * x - 43 * z, 265 + 11 * x + 33 * z - 68 * y];
  const point = v => project(...v);
  function polygon(c, vertices, fill) {
    c.beginPath();
    vertices.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p));
    c.closePath(); c.fillStyle = fill; c.fill();
  }
  const face = (c, vs, paint) => polygon(c, vs.map(point), paint);
  function line(c, a, b, paint, width = 1) {
    c.beginPath(); c.moveTo(...point(a)); c.lineTo(...point(b)); c.strokeStyle = paint; c.lineWidth = width; c.stroke();
  }
  function gradient(c, a, b, ...stops) {
    const g = c.createLinearGradient(...a, ...b);
    stops.forEach(([pos, col]) => g.addColorStop(pos, col));
    return g;
  }
  function box(c, x, y, z, w, h, d, top, front, side) {
    const X=x+w, Y=y+h, Z=z+d;
    face(c, [[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]], front);
    face(c, [[X,y,z],[X,y,Z],[X,Y,Z],[X,Y,z]], side);
    face(c, [[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]], top);
  }
  // Paint artwork in the plane of a vertical surface, including a swinging door.
  function panel(c, upperLeft, upperRight, lowerLeft, w, h, draw) {
    const a=point(upperLeft), b=point(upperRight), d=point(lowerLeft);
    c.save(); c.transform((b[0]-a[0])/w,(b[1]-a[1])/w,(d[0]-a[0])/h,(d[1]-a[1])/h,...a);
    draw(c); c.restore();
  }
  function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
  function rounded(c,x,y,w,h,r,color){
    c.beginPath(); c.roundRect(x,y,w,h,r); c.fillStyle=color;c.fill();
  }
  function curve(c, a, b, d, e, color, width) {
    c.beginPath();c.moveTo(...a);c.bezierCurveTo(...b,...d,...e);c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function oval(c, x, y, rx, ry, color, angle=0) {
    c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);c.fillStyle=color;c.fill();
  }
  // A tapered circular vessel with an elliptic rim; also used by the herb planter.
  function pot(c,x,y,z,r,h,colors){
    const [cx,cy]=project(x,y,z), top=cy-h, ry=r*.30;
    c.beginPath();c.moveTo(cx-r,top);c.lineTo(cx-r*.77,cy);
    c.bezierCurveTo(cx-r*.70,cy+ry,cx+r*.70,cy+ry,cx+r*.77,cy);
    c.lineTo(cx+r,top);c.closePath();
    c.fillStyle=gradient(c,[cx-r,top],[cx+r,top],[0,colors[0]],[.42,colors[1]],[1,colors[2]]);c.fill();
    oval(c,cx,top,r,ry,colors[0]); oval(c,cx,top,r*.86,ry*.73,colors[2]);
    return [cx,top];
  }
  function shadow(c,x,y,z,rx,ry,alpha) {
    const p=project(x,y,z);
    c.save();c.translate(...p);c.rotate(.12);c.scale(rx,ry);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'rgba(62,51,42,'+alpha+')');g.addColorStop(.55,'rgba(65,56,48,'+(alpha*.5)+')');g.addColorStop(1,'rgba(65,56,48,0)');
    oval(c,0,0,1,1,g);c.restore();
  }
  function floor(c) {
    const A=[-.47,0,-.18], B=[7.55,0,-.18], D=[-.47,0,4.35], C=[7.55,0,4.35];
    // A ground-contact shadow, light enough to work on the page's neutral backdrop.
    c.save(); c.shadowColor='rgba(79,64,47,.22)'; c.shadowBlur=22; c.shadowOffsetY=10;
    face(c,[A,B,C,D],'#c3b19a');c.restore();
    face(c,[D,C,[7.55,-.165,4.35],[-.47,-.165,4.35]],gradient(c,[0,360],[0,512],[0,'#c6b8a5'],[1,'#b6a491']));
    face(c,[B,C,[7.55,-.165,4.35],[7.55,-.165,-.18]],'#ae9e89');
    face(c,[A,B,C,D],gradient(c,point(A),point(C),[0,'#cebea7'],[.39,'#ded2bd'],[1,'#f0dfc6']));
    c.save();
    c.beginPath();[A,B,C,D].map(point).forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.closePath();c.clip();
    // Large honed limestone flags; long quiet seams at miniature scale.
    for(let j=0;j<6;j++){
      const z=-.22+j*.92;
      for(let i=-1;i<8;i++){
        const x=-.48+i*1.14+(j%2)*.57;
        const v=((i+10)*13+j*37)%19;
        if(v%3===0)face(c,[[x,0,z],[x+1.14,0,z],[x+1.14,0,z+.92],[x,0,z+.92]],v%2?'rgba(255,254,242,.085)':'rgba(149,130,102,.035)');
        line(c,[x,0,z],[x,0,z+.92],'rgba(153,132,107,.30)',.72);
      }
      line(c,[-1.8,0,z],[8.4,0,z],'rgba(149,129,101,.34)',.85);
    }
    // Sun through the window, including two softened mullion shadows.
    c.save(); c.filter='blur(3px)';
    const sun=[[2.4,0,1.60],[4.55,0,1.60],[3.25,0,4.04],[1.11,0,4.04]];
    face(c,sun,gradient(c,point(sun[0]),point(sun[2]),[0,'rgba(255,246,205,.54)'],[1,'rgba(255,250,220,.14)']));
    line(c,[3.46,0,1.60],[2.16,0,4.04],'rgba(177,154,110,.22)',3.6);
    line(c,[1.77,0,2.75],[3.93,0,2.75],'rgba(177,154,110,.18)',2);c.restore();
    c.restore();
    line(c,D,C,'rgba(255,249,225,.87)',1.3);
  }
  function walls(c){
    const x=-.43, z=-.16, X=7.52, Y=3.57;
    box(c,x-.075,0,z-.09,X-x+.075,Y,.09,'#eee8dd','#eae3d7','#c7bdad');
    face(c,[[x,0,z],[X,0,z],[X,Y,z],[x,Y,z]],gradient(c,[260,25],[295,300],[0,'#f1e9d8'],[.5,'#eee7da'],[1,'#d4c6b4']));
    // Buttermilk tile backsplash; fine grout and slim timber skirting.
    face(c,[[x,.10,z],[X,.10,z],[X,1.94,z],[x,1.94,z]],'#d8d9cb');
    for(let n=0;n<6;n++){
      const yy=.14+n*.34;
      line(c,[x,yy,z],[X,yy,z],'rgba(250,248,230,.9)',1.45);
      if(n<5)for(let i=0;i<13;i++){
        const xx=x+i*.64+(n%2)*.32;
        if(xx<X)line(c,[xx,yy,z],[xx,yy+.34,z],'rgba(248,246,231,.9)',1.2);
      }
    }
    line(c,[x,1.94,z],[X,1.94,z],'#c6cabb',1.0);
    box(c,x,.02,z,X-x,.115,.037,'#c3b49c','#c5b9a4','#b8a98f');
    // A short return wall opens toward the viewer rather than hiding the work area.
    face(c,[[x,0,z],[x,0,1.42],[x,Y,1.42],[x,Y,z]],gradient(c,[140,70],[205,290],[0,'#e7dbca'],[1,'#d5c6b0']));
    face(c,[[x,Y,z],[x,Y,1.42],[x-.075,Y,1.42],[x-.075,Y,z-.09]],'#f2e9d8');
    face(c,[[x,0,1.42],[x,Y,1.42],[x-.075,Y,1.42],[x-.075,0,1.42]],'#cabba4');
    line(c,[x,.10,1.42],[x,.10,z],'#d4c3ad',3);
    line(c,[x,Y,z],[X,Y,z],'#fff9e9',1.55);
  }
  function windowPane(c) {
    const x=1.28, z=-.092, y=3.37, w=2.69, h=1.47;
    // A recessed oak reveal and cast shadow put real depth into the wall.
    c.save();c.shadowColor='rgba(97,82,65,.31)';c.shadowBlur=5;c.shadowOffsetX=2;c.shadowOffsetY=4;
    face(c,[[x,y,z],[x+w,y,z],[x+w,y-h,z],[x,y-h,z]],'#a88e70');c.restore();
    panel(c,[x,y,z],[x+w,y,z],[x,y-h,z],240,100,()=>{
      rect(c,0,0,240,100,'#c7a684');rect(c,4,3,232,94,'#f8ecce');
      rect(c,7,6,226,88,gradient(c,[0,5],[2,95],[0,'#a7c7cb'],[.7,'#deeadf'],[1,'#f6e6b7']));
      c.save();c.beginPath();c.rect(7,6,226,88);c.clip();
      const sky=c.createRadialGradient(56,48,0,56,48,51);
      sky.addColorStop(0,'rgba(255,246,198,.62)');sky.addColorStop(1,'rgba(255,250,209,0)');rect(c,0,0,240,100,sky);
      c.beginPath();c.moveTo(5,76);c.bezierCurveTo(23,63,44,81,67,67);c.bezierCurveTo(116,42,126,86,167,68);
      c.bezierCurveTo(193,56,199,57,235,68);c.lineTo(235,98);c.lineTo(5,98);c.fillStyle='#aabda7';c.fill();
      c.beginPath();c.moveTo(5,80);c.bezierCurveTo(33,57,58,72,80,78);c.bezierCurveTo(115,91,135,75,160,69);
      c.bezierCurveTo(201,54,219,75,235,65);c.lineTo(235,98);c.lineTo(5,98);c.fillStyle='#8fa799';c.fill();
      // Edge of a garden tree, softly out of focus behind the glass.
      for(let i=0;i<19;i++){
        const px=209+(i*23%43), py=21+(i*17%61);
        oval(c,px,py,9+i%6,7+i%8,i%3===0?'rgba(94,129,104,.31)':'rgba(121,153,125,.33)',-.6);
      }
      polygon(c,[[11,6],[37,6],[83,94],[65,94]],'rgba(255,255,238,.14)');
      polygon(c,[[150,6],[164,6],[209,94],[200,94]],'rgba(255,255,238,.11)');
      c.restore();
      rect(c,117,5,6,90,'#ecdfc5');rect(c,117,5,1.2,90,'#c2b69f');
      rect(c,6,48,227,3.5,'#eee4cf');rect(c,6,51,227,.8,'#c5bba6');
    });
    box(c,x-.07,y-h-.075,z-.02,w+.14,.078,.235,'#efe3c9','#c5ac8c','#a58f75');
  }
  function cabinetry(c){
    const x=-.20,z=-.10,X=4.27,Z=1.17,top=1.52;
    shadow(c,2.0,.006,1.16,229,27,.20);
    box(c,x+.05,.05,z+.07,X-x-.10,.12,Z-z-.13,'#786b55','#8c7b61','#776d56');
    box(c,x,.16,z,X-x,1.245,Z-z,'#c4a482','#b69772','#a58a6c');
    // Five inset oak fronts, each with a slightly different book-matched grain.
    const widths=[.81,.81,.80,.90,.99];
    let left=x+.055;
    widths.forEach((width,i)=>{
      const x0=left,x1=left+width;left=x1+.025;
      panel(c,[x0,1.36,Z+.008],[x1,1.36,Z+.008],[x0,.22,Z+.008],72,78,()=>{
        const board=gradient(c,[0,0],[73,0],[0,'#c39f75'],[.27,'#dab88c'],[.70,'#cba780'],[1,'#c4a07b']);
        rect(c,0,0,72,78,board);
        for(let j=1;j<16;j++){
          const sx=j*4.72+Math.sin(j*2.9+i);
          curve(c,[sx,1],[sx+Math.cos(j+i)*4,22],[sx-Math.sin(j)*3,63],[sx+.5,77],
            j%3?'rgba(121,91,58,.13)':'rgba(255,234,186,.29)',j%4===0?1.1:.63);
        }
        rect(c,0,0,72,1.5,'rgba(255,232,191,.73)');
        rect(c,71,1,1,77,'rgba(115,89,60,.27)');
        if(i<3) {
          rect(c,3,24,66,.85,'rgba(111,85,59,.49)');
          rect(c,3,25,66,1,'rgba(253,229,181,.55)');
        }
        rounded(c,24.5,6.2,23,3.0,1.4,'#716753');rounded(c,25.5,6.2,21,1.1,.4,'#d6c5a6');
      });
    });
    box(c,x-.065,1.405,z-.025,X-x+.13,top-1.405,Z-z+.095,'#f2eddd','#e6decb','#c9c3b3');
    line(c,[x-.065,1.504,Z+.07],[X+.065,1.504,Z+.07],'rgba(255,254,243,.95)',1.2);
    // Natural stone cutting board under the wrong landing position.
    box(c,1.30,1.521,.62,.71,.030,.51,'#c39768','#ac855f','#977957');
    line(c,[1.34,1.553,.68],[1.96,1.553,.68],'#d3ac7d',.7);
    // Under-mount sink and a bent brushed steel swan-neck faucet.
    face(c,[[2.68,1.524,.19],[3.77,1.524,.19],[3.77,1.524,.91],[2.68,1.524,.91]],'#a4aaa1');
    face(c,[[2.73,1.525,.24],[3.72,1.525,.24],[3.72,1.525,.85],[2.73,1.525,.85]],gradient(c,[460,207],[528,238],[0,'#879793'],[.6,'#b4c1b8'],[1,'#d7dbcd']));
    line(c,[2.71,1.525,.88],[3.74,1.525,.88],'#fcfae9',1.5);
    const [drx,dry]=project(3.27,1.53,.57);oval(c,drx,dry,4.1,1.9,'#798782');oval(c,drx,dry,2.1,1,'#b2bfb7');
    const [fx,fy]=project(3.24,1.53,.08);
    c.lineCap='round';
    curve(c,[fx,fy],[fx,fy-22],[fx-3,fy-25],[fx-11,fy-23],'#727f79',4.3);
    curve(c,[fx-11,fy-23],[fx-18,fy-22],[fx-19,fy-18],[fx-19,fy-12],'#727f79',4.3);
    curve(c,[fx-.6,fy-1],[fx-.6,fy-22],[fx-5,fy-24],[fx-10,fy-23.7],'#d8dfd3',1.15);
    // Small crock and timber utensils at the far end; leave the apple and sink clear.
    const [ux,uy]=pot(c,.22,1.53,.32,9.5,16,['#ded7c3','#f5ecdc','#b8b49f']);
    for(let j=0;j<3;j++){
      const dx=[-6,2,8][j], dy=[-22,-26,-19][j];
      curve(c,[ux,uy+1],[ux+dx*.4,uy-6],[ux+dx*.8,uy-13],[ux+dx,uy+dy],'#a37e55',1.8);
      oval(c,ux+dx,uy+dy,2.7,4.1,j%2?'#aa865a':'#c39b6b',j*.2-.28);
    }
  }
  function fridge(c) {
    const x=4.90, X=6.61, z=-.10, Z=1.16, Y=2.98;
    shadow(c,5.88,.006,1.03,101,31,.28);
    box(c,x+.075,.035,z+.06,X-x-.15,.11,Z-z-.10,'#4b5b59','#66736d','#56635e');
    box(c,x,.145,z,X-x,Y-.145,Z-z,'#c6d4c9','#9aaea3','#93a69c');
    line(c,[x,Y,Z],[X,Y,Z],'#e9ece0',2);
    // Recessed liner with warm shelf lighting, independent of door state.
    panel(c,[x,Y-.03,Z],[X,Y-.03,Z],[x,.18,Z],152,188,()=>{
      rounded(c,1,0,150,188,4,'#899b92');rounded(c,3,2,146,184,3,'#e8eee2');
      rounded(c,6,5,140,178,3,gradient(c,[0,0],[120,179],[0,'#b9c9c3'],[.4,'#dee5d4'],[1,'#bbcabe']));
      rect(c,10,9,131,5,'#fff5c8');
      for(let i=0;i<7;i++)rounded(c,57+i*5,18,2,5,1,'rgba(113,133,126,.45)');
    });
    // Back, inner side and glass shelf lips. The middle surface is the target.
    const back=.47, innerL=x+.085, innerR=X-.09;
    c.save();c.beginPath();
    [[innerL,.235,Z],[innerR,.235,Z],[innerR,Y-.098,Z],[innerL,Y-.098,Z]].map(point)
      .forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));
    c.closePath();c.clip();
    face(c,[[innerL,.25,back],[innerR,.25,back],[innerR,Y-.22,back],[innerL,Y-.22,back]],gradient(c,[650,124],[720,286],[0,'#d8e4d9'],[.63,'#e7ebd8'],[1,'#b7c8bf']));
    [0.58,1.48,2.15].forEach(yy=>{
      box(c,innerL,yy-.048,back,innerR-innerL,.048,Z-back-.065,'#e4ede1','#c2d4ca','#9aafa8');
      line(c,[innerL,yy,Z-.066],[innerR,yy,Z-.066],'rgba(255,255,237,.96)',1.55);
    });
    // Small squat preserves, separated from the middle shelf so the red apple reads.
    const jar=(jx,jy,jz,r,h,body,lid)=>{
      const uv=pot(c,jx,jy,jz,r,h,body); oval(c,...uv,r,2.1,lid);
      rounded(c,uv[0]-r*.57,uv[1]+h*.27,r*1.14,h*.42,1.4,'#eee8c8');
    };
    jar(5.22,2.16,.78,6.0,9,['#bfaf70','#d6c98a','#9c955f'],'#c0a273');
    jar(5.44,2.16,.74,5,11,['#8b9a7e','#bac196','#89967d'],'#e1cfaa');
    box(c,innerL+.055,.29,back+.03,innerR-innerL-.11,.23,.48,'#e3e5d1','#c6d7cc','#adbfba');
    c.restore();
  }
  function leaf(c,x,y,dx,dy,w,col) {
    const len=Math.hypot(dx,dy),nx=-dy/len*w,ny=dx/len*w;
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+dx*.35+nx,y+dy*.35+ny,x+dx,y+dy);
    c.quadraticCurveTo(x+dx*.55-nx,y+dy*.55-ny,x,y);c.fillStyle=col;c.fill();
  }
  function figTree(c){
    shadow(c,7.06,.005,.53,31,9,.18);
    const [cx,cy]=pot(c,7.07,.02,.46,17.5,35,['#cc9473','#d9a483','#aa795e']);
    oval(c,cx,cy,14,3.4,'#76654c');
    curve(c,[cx+1,cy],[cx-4,cy-25],[cx+4,cy-55],[cx+3,cy-81],'#837a54',2.8);
    const leaves=[[-1,12,-24,-9,8],[-1,23,24,-16,7.5],[1,32,-26,-19,8],[2,41,26,-17,8],[3,51,-20,-23,8],[3,60,17,-19,7],[3,73,-9,-23,6]];
    leaves.forEach(([xx,yy,dx,dy,w],i)=>{
      const x=cx+xx,y=cy-yy;
      leaf(c,x,y,dx,dy,w,['#77927b','#68866e','#8ba087','#738d75'][i%4]);
      curve(c,[x,y],[x+dx*.25,y+dy*.21],[x+dx*.6,y+dy*.63],[x+dx*.83,y+dy*.85],'rgba(211,214,160,.5)',.8);
    });
  }
  function sensorPad(c) {
    const {x,z}=window.KitchenDoor.sensor;
    // Inset, nonslip pressure plate for the powered door, clear of its swing.
    // The curved contact marks are etched into the surface, not screen labels.
    const plane = (y,w,d) => [
      [x-w,y,z-d],[x+w,y,z-d],[x+w,y,z+d],[x-w,y,z+d]
    ];
    shadow(c,x+.025,.004,z+.015,42,9,.17);
    face(c,plane(.016,.36,.24),'#838e87');
    face(c,plane(.026,.35,.229),'#b8c1b8');
    face(c,plane(.028,.32,.198),'#889b93');
    line(c,[x-.27,.033,z+.162],[x+.27,.033,z+.162],'#c4e3d8',1.5);
    for(let i=0;i<3;i++){
      const xx=x-.17+i*.12;
      line(c,[xx,.031,z-.07],[xx+.05,.031,z+.04],'#6f837d',1.15);
    }
  }
  function drawServiceBase(c) {
    c.save();
    // A low fluted stoneware fruit saucer and a separate glazed serving plate.
    const [cx,cy]=project(.65,1.53,.88);
    shadow(c,.65,1.525,.9,33,9,.21);
    oval(c,cx,cy+1,28,8.4,'#9d8160',-.025);
    oval(c,cx,cy-1,29,8.1,'#ccae86',-.025);
    oval(c,cx,cy-1.8,26.3,6.3,gradient(c,[cx,cy-7],[cx,cy+5],[0,'#b3936a'],[.58,'#dec29a'],[1,'#edd4ac']),-.025);
    for(let i=0;i<13;i++){
      const a=(i+.3)*Math.PI/13;
      const u=cx+Math.cos(a)*27.6, v=cy+Math.sin(a)*7.8;
      curve(c,[u,v],[u+.4,v-.45],[u-.6,v-1],[u-.9,v-1.5],'rgba(127,96,63,.41)',.7);
    }
    const [px,py]=project(1.70,1.556,.85);
    shadow(c,1.7,1.552,.88,37,10,.29);
    oval(c,px,py+.6,32,9.2,'#8c9891',-.045);
    oval(c,px,py-1.6,33,9.2,gradient(c,[px-10,py-10],[px+14,py+7],[0,'#fbfaf1'],[.62,'#e7ece2'],[1,'#b9c7c2']),-.045);
    c.beginPath();c.ellipse(px,py-1.8,29.9,7.5,-.045,0,Math.PI*2);
    c.strokeStyle='#6d9491';c.lineWidth=1.15;c.stroke();
    oval(c,px,py-1.45,23,5.8,'#d7e2d9',-.045);
    oval(c,px+.6,py-.85,21.8,5,gradient(c,[px-15,py-5],[px+9,py+5],[0,'#edf0e6'],[1,'#dce6dd']),-.045);
    c.restore();
  }
  function drawWater(c,s) {
    const amount=s.water; if(!(amount>.01))return;
    const t=s.pose.t;
    const [fx,fy]=project(3.24,1.53,.08);
    const x=fx-19,y=fy-12, hitX=x-1.9, hitY=y+33;
    c.save();c.globalAlpha*=Math.min(1,amount);c.lineCap='round';
    const w=.28*Math.sin(t*15);
    curve(c,[x,y],[x-.6,y+9],[hitX+w,hitY-9],[hitX,hitY],'rgba(100,158,175,.74)',3.0);
    curve(c,[x-.5,y+.2],[x-.35,y+9],[hitX+w-.5,hitY-7],[hitX-.45,hitY],'rgba(226,249,250,.94)',1.2);
    // Highlights move down with the stream. Ripples stay clipped to the sink.
    for(let i=0;i<3;i++){
      const f=(t*1.28+i/3)%1;
      const tx=x-1.9*f,ty=y+32*f;
      oval(c,tx+.7,ty,1.15,1.8,'rgba(232,251,252,.92)');
    }
    c.beginPath();
    [[2.74,1.53,.25],[3.7,1.53,.25],[3.7,1.53,.84],[2.74,1.53,.84]].map(point)
      .forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));
    c.closePath();c.clip();
    for(let i=0;i<2;i++){
      const f=(t*.93+i/2)%1;
      c.beginPath();c.ellipse(hitX,hitY,3+11*f,1.1+3.7*f,.08,0,Math.PI*2);
      c.lineWidth=1;c.strokeStyle='rgba(221,247,248,'+(.83*(1-f))+')';c.stroke();
    }
    c.restore();
  }
  function drawCooling(c,s) {
    if(!(s.coolProgress>0&&s.coolProgress<1&&s.door<.005&&s.appleAt==='fridge'))return;
    const {top,bottom,width,thickness,point:P}=window.KitchenDoor.geometry(s.door);
    // Illuminate the fridge's physical indicator, only while cooling with the door shut.
    panel(c,P(width,top,thickness),P(0,top,thickness),P(width,bottom,thickness),154,192,()=>{
      const glow=.78+.17*Math.sin(s.pose.t*4.2);
      rounded(c,111.6,14.2,24,9.3,3.8,'#779c9d');
      rounded(c,112.8,15.1,21.5,7.1,2.5,'#547a80');
      for(let i=0;i<3;i++){
        const lit=i/3<=s.coolProgress;
        rounded(c,115+i*5.8,17.0,4.3,2.7,.9,lit?'rgba(198,247,249,'+glow+')':'#6c9192');
      }
    });
  }
  function drawBase(c) {
    c.save(); c.lineJoin='round';c.lineCap='round';
    floor(c);sensorPad(c);walls(c);windowPane(c);cabinetry(c);fridge(c);figTree(c);
    c.restore();
  }
  function drawDoor(c, openFraction=0) {
    const {angle:a,width:w,top,bottom,thickness,point:P}=window.KitchenDoor.geometry(openFraction);
    const b0=P(0,bottom),bt=P(0,top),bf=P(w,bottom),tf=P(w,top);
    const bt2=P(0,top,thickness),tf2=P(w,top,thickness);
    c.save();c.lineCap='round';c.lineJoin='round';
    const frontVisible=89*Math.cos(a)+43*Math.sin(a)>0;
    if (!frontVisible) {
      face(c,[tf,bt,b0,bf],'#d8e0d3');
      panel(c,bt,tf,b0,150,188,()=>{
        rounded(c,3,2,144,184,4,'#eff0e0'); rounded(c,8,9,134,168,5,'#dce5d7');
        [40,94,150].forEach(yy=>{rounded(c,13,yy,124,14,3,'#bfcdc2');rounded(c,13,yy,124,4,2,'#f7f5e0');});
      });
    } else {
      face(c,[tf2,bt2,P(0,bottom,thickness),P(w,bottom,thickness)],'#aec1b7');
      panel(c,tf2,bt2,P(w,bottom,thickness),154,192,()=>{
        rounded(c,0,0,154,192,4,gradient(c,[0,12],[157,159],[0,'#d1dcd0'],[.29,'#c3d2c6'],[.75,'#abbeaf'],[1,'#9caf9f']));
        rounded(c,2,2,150,188,3,gradient(c,[0,0],[151,175],[0,'rgba(255,252,226,.25)'],[.36,'rgba(255,253,226,.04)'],[1,'rgba(114,143,128,.05)']));
        rect(c,6,3,141,1,'rgba(250,251,228,.78)');
        // Low freezer drawer, recessed metal pulls and a barely visible badge.
        rect(c,0,139,154,1.8,'#8a9c91');rect(c,1,141,152,1.2,'#dce2d0');
        rounded(c,12.0,56,5.1,45,2,'rgba(79,96,85,.35)');
        rounded(c,10,54,4.9,45,2.3,'#8d9b91');rounded(c,10.5,54,2.0,44,1,'#f0eee0');
        rounded(c,47,147,57,4.5,2.1,'#8f9e95');rounded(c,47,147,57,1.65,.8,'#dfe3d5');
        rounded(c,112,15,23,8,3,'#8a9e93');rect(c,118,18,4.5,1,'#e4eee2');rect(c,125,18,5,1,'#d5e7d4');
      });
    }
    face(c,[tf,tf2,bt2,bt],'#d1dcce');
    const right = Math.cos(a)*43-Math.sin(a)*89>0;
    if(right)face(c,[bt,bt2,P(0,bottom,thickness),b0],'#8c9f94');
    else face(c,[tf,tf2,P(w,bottom,thickness),bf],frontVisible?'#a7b6ab':'#b4c1b6');
    c.restore();
  }
  window.KitchenRoom = {project,drawBase,drawDoor,drawServiceBase,drawWater,drawCooling};
})();
