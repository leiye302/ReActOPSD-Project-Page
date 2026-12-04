/* A letterpress atelier in afternoon light. Wall print, proof and edition
   share the same one-colour woodcut; all moving marks read the episode state. */
(() => {
  'use strict';
  const P=(x,y,z)=>window.SceneRig.project(x,y,z), TAU=2*Math.PI;
  const BLUE='#2358a3', CORAL='#c55448', PAPER='#fcf5dd';
  const path=(c,points)=>{c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();};
  const flat=(c,p,col)=>{path(c,p.map(v=>P(...v)));c.fillStyle=col;c.fill();};
  const seg=(c,p,q,col,w=1)=>{c.beginPath();c.moveTo(...p);c.lineTo(...q);c.strokeStyle=col;c.lineWidth=w;c.stroke();};
  const rod=(c,p,q,col,w=1)=>seg(c,P(...p),P(...q),col,w);
  const oval=(c,x,y,a,b,col,tilt=0)=>{c.beginPath();c.ellipse(x,y,a,b,tilt,0,TAU);c.fillStyle=col;c.fill();};
  function grad(c,p,q,...colors){const g=c.createLinearGradient(...p,...q);colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;}
  function block(c,x,y,z,w,h,d,up,front,side){
    const X=x+w,Y=y+h,Z=z+d;
    flat(c,[[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]],front);
    flat(c,[[X,y,z],[X,y,Z],[X,Y,Z],[X,Y,z]],side);
    flat(c,[[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]],up);
  }
  function layer(c,a,b,d,draw){const o=P(...a),u=P(...b),v=P(...d);c.save();
    c.transform((u[0]-o[0])/100,(u[1]-o[1])/100,(v[0]-o[0])/100,(v[1]-o[1])/100,...o);
    draw();c.restore();
  }
  function shadow(c,x,z,rx,ry,alpha=.19){c.save();c.translate(...P(x,.02,z));c.rotate(.10);c.scale(rx,ry);
    const g=c.createRadialGradient(0,0,.03,0,0,1);g.addColorStop(0,'rgba(44,47,48,'+alpha+')');g.addColorStop(1,'rgba(44,47,48,0)');
    oval(c,0,0,1,1,g);c.restore();}
  // The tide design is cut from a single block. Foam and sun are uninked paper.
  function tide(c,ink,paper,progress=1){
    if(progress<=0)return;c.save();c.beginPath();c.rect(0,0,100,100*progress);c.clip();
    c.fillStyle=ink;c.beginPath();c.moveTo(7,77);c.bezierCurveTo(26,76,29,53,44,44);
    c.bezierCurveTo(55,37,56,17,77,13);c.bezierCurveTo(88,11,93,19,91,28);
    c.bezierCurveTo(89,24,87,22,83,22);c.bezierCurveTo(78,21,72,27,72,34);
    c.bezierCurveTo(71,55,80,57,94,60);c.lineTo(94,92);c.lineTo(7,92);c.closePath();c.fill();
    oval(c,26,24,8,8,ink);
    c.lineCap='round';c.strokeStyle=paper;
    for(let i=0;i<3;i++){c.beginPath();c.moveTo(11,84+i*2.8);c.bezierCurveTo(34,84+i*2,43,55+i*7,55,48+i*8);
      c.bezierCurveTo(50,57+i*6,43,69+i*5,45,75+i*3);c.lineWidth=i?1.15:1.6;c.stroke();}
    for(let i=0;i<3;i++){c.beginPath();c.moveTo(54+i*3.1,84+i*1.3);c.quadraticCurveTo(71,61+i*5,92,67+i*5);c.lineWidth=1.65;c.stroke();}
    for(const [x,y,r] of [[80,17,1.05],[83,17.6,1.25],[86,19,1.10],[77.5,18.5,.85],[74,21,.8]])oval(c,x,y,r,r,paper);
    c.restore();
  }
  function factoryWindow(c,x,w){
    const z=-.075,b=1.50,h=1.77;
    block(c,x-.045,b-.06,z-.035,w+.09,h+.12,.07,'#a79984','#a89987','#918674');
    layer(c,[x,b+h,z+.045],[x+w,b+h,z+.045],[x,b,z+.045],()=>{
      c.fillStyle=grad(c,[0,0],[56,100],'#a8c0bf','#d4ded3','#f3e4c8');c.fillRect(0,0,100,100);
      // One quiet roofline beyond ribbed workshop glass.
      c.fillStyle='#b8c2b9';c.beginPath();c.moveTo(0,100);c.lineTo(0,78);c.lineTo(19,68);c.lineTo(32,73);c.lineTo(39,73);c.lineTo(64,60);c.lineTo(64,71);c.lineTo(84,58);c.lineTo(100,64);c.lineTo(100,100);c.fill();
      for(let i=1;i<22;i++){c.fillStyle=i%2?'#fffcf024':'#7b938b18';c.fillRect(i*4.55,0,.45,100);}
      c.fillStyle='#657576';for(const k of [0,33,66,99])c.fillRect(k,0,1.35,100);
      for(const k of [0,49,98])c.fillRect(0,k,100,1.9);
    });
    block(c,x-.075,b-.08,z-.01,w+.15,.075,.23,'#d6c8ab','#ae9c80','#998975');
  }
  function artOnWall(c){
    const x=5.33,y=1.63,z=-.09,w=1.34,h=1.72;
    block(c,x-.045,y-.05,z,w+.09,h+.09,.068,'#b49a79','#88755f','#736451');
    block(c,x,y,z+.065,w,h,.018,PAPER,'#e7dec4','#e1d6bd');
    layer(c,[x,y+h,z+.087],[x+w,y+h,z+.087],[x,y,z+.087],()=>{
      c.fillStyle=PAPER;c.fillRect(0,0,100,100);c.save();c.translate(7,10);c.scale(.86,.77);tide(c,BLUE,PAPER);c.restore();
      c.fillStyle='#343e45';c.font='bold 6px Georgia,serif';c.textBaseline='middle';c.fillText('T I D E',13,87);
      c.fillStyle='#787564';c.font='4px sans-serif';c.fillText('02',81,87);
    });
  }
  function shell(c){
    const x=-.42,X=7.55,z=-.22,Z=4.22;
    c.save();c.shadowColor='#3e405638';c.shadowBlur=17;c.shadowOffsetY=9;
    block(c,x,-.14,z,X-x,.14,Z-z,'#cbc5b8','#b3ad9f','#9f998c');c.restore();
    const floor=[[x,.003,z],[X,.003,z],[X,.003,Z],[x,.003,Z]];
    flat(c,floor,grad(c,P(x,0,z),P(X,0,Z),'#c4c2b8','#ded9cc','#e4daca'));
    c.save();path(c,floor.map(v=>P(...v)));c.clip();
    for(let k=0;k<6;k++)rod(c,[x+k*1.6,0,z],[x+k*1.6,0,Z],'#989b932b',1);
    for(const f of [1.35,3.0])rod(c,[x,0,f],[X,0,f],'#989b932b',1);
    // Three bright panes spread over the aisle without competing with the action.
    for(let i=0;i<3;i++)for(const [near,far] of [[1.37,2.44],[2.51,3.60]]){
      const u=-.12+i*1.05,v=u+.98,V=(a,b)=>[a+.26*b,.009,b];
      flat(c,[V(u,near),V(v,near),V(v,far),V(u,far)],'#fff5cf67');
    }
    c.restore();
    block(c,x,0,z,X-x,3.55,.125,'#e8d8bf',grad(c,P(x,2,z),P(X,1,z),'#ddd0bc','#f3e9d6','#e3d9c8'),'#c1b3a1');
    block(c,x,.03,z+.12,X-x,.94,.045,'#a9aaa2','#b4b6aa','#95998e');
    block(c,x,.96,z+.12,X-x,.055,.075,'#c0bca7','#a6a48e','#8f907c');
    factoryWindow(c,-.20,2.83);artOnWall(c);
    // Two enamel pendants silhouetted against plaster, above the machinery.
    for(const [X0,Y,r] of [[3.12,2.82,18],[4.48,3.03,15]]){
      rod(c,[X0,3.54,-.045],[X0,Y+.13,-.045],'#5e625d',1.55);
      const [u,v]=P(X0,Y,-.03);c.save();c.translate(u,v);c.rotate(.10);
      c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(-r*.83,-r*.4,-r*.21,-r*.53);c.lineTo(-r*.18,-r*.65);
      c.lineTo(r*.18,-r*.65);c.lineTo(r*.2,-r*.53);c.quadraticCurveTo(r*.70,-r*.45,r,0);c.closePath();
      c.fillStyle=grad(c,[-r,-r*.50],[r,2],'#778982','#52645f','#394c4a');c.fill();
      oval(c,0,0,r,2.7,'#d5c8a1');c.restore();
    }
  }
  function cylinder(c,x,y,z,rx,ry,h,body,rim,content){
    const [u,v]=P(x,y,z); c.fillStyle=body;c.fillRect(u-rx,v,2*rx,h);oval(c,u,v+h,rx,ry,body,.07);
    oval(c,u,v,rx,ry,rim,.07);oval(c,u,v-.10,rx*.83,ry*.71,content,.07);
  }
  function supply(c){
    shadow(c,1.34,.74,139,26);
    block(c,-.06,.08,.24,2.69,1.10,.95,'#a98a68',grad(c,P(0,.8,1.22),P(2.7,.3,1.22),'#ac9279','#917969'),'#846e5e');
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      const X=.01+i*.86,Y=.15+j*.32;block(c,X,Y,1.191,.80,.28,.018,'#c3aa8d','#bba085','#907b69');
      rod(c,[X+.30,Y+.17,1.217],[X+.51,Y+.17,1.217],'#5f6459',2.55);
    }
    block(c,-.15,1.16,.13,2.90,.095,1.16,'#d2b491','#a98c71','#91775f');
    for(const [X,col,dark] of [[.45,CORAL,'#8e423c'],[1.25,BLUE,'#284c78']]){
      const [u,v]=P(X,1.32,.83);cylinder(c,X,1.32,.83,17.5,6,5.1,dark,'#d2cec1',col);
      c.save();c.translate(u,v);c.rotate(.09);c.beginPath();c.ellipse(-3,.4,8.4,2.2,0,.18,2.75);c.strokeStyle='#fff0d85e';c.lineWidth=1;c.stroke();c.restore();
    }
    block(c,1.78,1.255,.43,.82,.014,.78,'#a79e88','#9c927b','#857c68');
    // Brayer and palette knife lie behind the wells, not over a pickup point.
    rod(c,[.37,1.29,.28],[.71,1.29,.28],'#48514a',5.6);rod(c,[.71,1.29,.28],[.89,1.29,.36],'#b7aa89',2.4);
    rod(c,[1.0,1.28,.29],[1.45,1.28,.26],'#837461',2.7);
  }
  function pressBase(c){
    shadow(c,4.02,.82,105,24,.29);
    block(c,3.12,.06,.30,1.88,.12,.90,'#69746d','#465551','#394945');
    // The two cast columns narrow towards their waist, then flare at the bed.
    for(const X of [3.17,4.69]){
      const silhouette=[[X,.15],[X+.25,.15],[X+.19,.58],[X+.23,.99],[X+.32,1.11],[X-.07,1.11],[X+.045,.87],[X+.075,.55]];
      flat(c,silhouette.map(([u,v])=>[u,v,1.15]),'#36544f');
      rod(c,[X+.11,.20,1.157],[X+.12,.82,1.157],'#688076',2);
    }
    block(c,3.30,.43,.43,1.54,.12,.63,'#799082','#516b5d','#3d5b50');
    for(const [u,v] of [[3.31,4.65],[4.77,3.44]]){
      rod(c,[u,.29,1.09],[v,.97,1.09],'#415c52',6.5);
      rod(c,[u,.31,1.099],[v,.98,1.099],'#718477',1.35);
    }
    block(c,3.02,1.07,.15,2.15,.14,1.15,'#758a7d','#416259','#344f4b');
    block(c,3.05,1.205,.24,2.07,.044,1.01,'#aeb6a5','#87988a','#758879');
    block(c,3.72,1.25,.40,.91,.022,.93,'#c7bba6','#aba18d','#9b927f');
    // Rear cast arch and spindle behind the paper; no upright in the robot aisle.
    for(const X of [3.38,4.81]){
      block(c,X-.10,1.248,.215,.19,.61,.20,'#779287','#4f6d60','#3c584f');
      block(c,X-.14,1.25,.185,.27,.065,.27,'#7c9586','#526e61','#455e55');
    }
    // The crown has a concave underside; the two locking screws adjust cylinder pressure.
    const outline=[[3.26,1.72],[3.26,1.91],[3.43,1.96],[3.66,2.01],[4.54,2.01],
      [4.81,1.97],[5.00,1.90],[5.00,1.72],[4.84,1.72],[4.72,1.80],[4.49,1.84],[3.74,1.84],[3.52,1.80],[3.44,1.72]];
    flat(c,outline.map(([u,v])=>[u,v,.20]),'#829989');
    for(let i=0;i<7;i++){const a=outline[i],b=outline[i+1];flat(c,[[a[0],a[1],.20],[b[0],b[1],.20],[b[0],b[1],.44],[a[0],a[1],.44]],i<6?'#83978a':'#3a554c');}
    flat(c,outline.map(([u,v])=>[u,v,.44]),grad(c,P(3.26,2,.44),P(4.65,1.72,.44),'#49695b','#34564c','#426656'));
    for(const X of [3.48,4.78]){
      const screwZ=.32;
      rod(c,[X,1.93,screwZ],[X,2.28,screwZ],'#53685e',4.7);
      for(let n=0;n<6;n++)rod(c,[X-.019,2.015+.031*n,screwZ],[X+.026,2.033+.031*n,screwZ],'#b8b4a0',.95);
      cylinder(c,X,2.255,screwZ,8.7,2.65,2,'#7d826d','#c3ac79','#8c805f');
      rod(c,[X-.125,2.30,screwZ],[X+.125,2.30,screwZ],'#62796a',2.8);
      for(const dx of [-.125,.125]){const tip=P(X+dx,2.30,screwZ);oval(c,...tip,2.4,2.4,'#98a18a');}
    }
    // The flywheel is keyed to the drive shaft, with an ochre bearing cap.
    rod(c,[3.08,1.31,.55],[3.45,1.31,.55],'#69776b',7);
    block(c,3.25,1.25,.44,.14,.125,.22,'#aa9d7e','#8c816a','#766e5b');
    const [x,y]=P(4.14,1.935,.449);
    c.save();c.translate(x,y);c.rotate(.115);c.fillStyle='#c2ac7b';c.fillRect(-22,-3,44,6);
    c.fillStyle='#685e47';c.font='600 4px Georgia,serif';c.textAlign='center';c.fillText('A T E L I E R',0,1.2);c.restore();
  }
  function rack(c){
    const x=5.30,z=.36,w=2.06,d=.96;shadow(c,6.34,.91,112,21);
    for(const X of [x+.08,x+w-.14])for(const Z of [z+.05,z+d-.13]){
      block(c,X,.05,Z,.075,1.23,.07,'#a19982','#827f70','#696d61');
      const p=P(X+.037,.085,Z+.05);oval(c,...p,4.5,5.1,'#595c55');
    }
    for(const Y of [.36,.53,.70,.87,1.04,1.235]){
      for(const Z of [z+.05,z+d-.08])rod(c,[x+.02,Y,Z],[x+w-.005,Y,Z],'#807f6c',2);
      for(let k=0;k<9;k++){const X=x+.035+k*(w-.07)/8;rod(c,[X,Y,z+.03],[X,Y,z+d-.035],'#a5a293',1.15);}
    }
    for(const X of [5.83,6.83]){
      block(c,X-.39,1.24,.44,.78,.04,.85,'#c5c2ac','#a6a38d','#919582');
      rod(c,[X-.38,1.278,1.283],[X+.38,1.278,1.283],'#9b9b85',1.7);
    }
  }
  function bin(c){
    const x=-.18,z=2.72,w=.99,d=.88;
    for(const X of [x+.11,x+w-.14])for(const Z of [z+.10,z+d-.14]){
      const p=P(X,.095,Z);oval(c,...p,4.7,5.7,'#545b58');
    }
    block(c,x,.14,z,w,.62,d,'#89989a','#859490','#667f7b');
    block(c,x+.04,.745,z+.035,w-.08,.06,d-.07,'#a1a9a0','#7f918c','#697f79');
    block(c,x+.095,.800,z+.095,w-.19,.012,d-.19,'#5e736c','#647970','#657c72');
    const p=P(x+w*.50,.58,z+d+.003);c.save();c.translate(...p);c.transform(1,.123,0,1,0,0);
    c.strokeStyle='#e0ddca';c.lineWidth=1.7;c.beginPath();c.moveTo(-7,-2);c.lineTo(-3,-5);c.lineTo(3,-5);c.quadraticCurveTo(8,-5,8,0);
    c.moveTo(6,4);c.lineTo(3,6);c.lineTo(-3,6);c.quadraticCurveTo(-8,6,-8,1);c.stroke();
    seg(c,[-7,-2],[-7,-6],'#e0ddca',1.5);seg(c,[6,4],[7,8],'#e0ddca',1.5);c.restore();
  }
  const inkOf=id=>id==='blue'?BLUE:CORAL;
  function sheet(c,s){
    const [x,y,z]=s.pos, w=.70,d=.72, X=x-w/2,Z=z-d/2;
    const shade=s.id%2?'#faf3da':'#fff7df';
    flat(c,[[X+.014,y-.009,Z+.035],[X+w+.014,y-.009,Z+.035],[X+w+.014,y-.009,Z+d+.035],[X+.014,y-.009,Z+d+.035]],'#4d4b4329');
    block(c,X,y-.009,Z,w,.012,d,shade,'#bba98b','#c6b59b');
    if(!s.ink||!s.impression)return;
    layer(c,[X,y+.005,Z],[X+w,y+.005,Z],[X,y+.005,Z+d],()=>tide(c,inkOf(s.ink),shade,s.impression));
  }
  function mechanisms(c,s){
    const f=s.effect==='pull'?Math.sin(Math.PI*s.effectProgress):0;
    const wheel=P(3.10,1.31,.55),[u,v]=wheel;const ink=s.rollerInk?inkOf(s.rollerInk):'#686e64';
    c.save();c.translate(u,v);c.transform(.80,.08,0,1,0,0);
    function ring(r,col,w){c.beginPath();c.arc(0,0,r,0,TAU);c.strokeStyle=col;c.lineWidth=w;c.stroke();}
    ring(24,'#394b46',5);ring(24,'#8a998a',1.0);
    for(let k=0;k<5;k++){const a=k*TAU/5+.7+f*1.8;
      c.beginPath();c.moveTo(Math.cos(a)*4,Math.sin(a)*4);
      c.quadraticCurveTo(Math.cos(a+.28)*14,Math.sin(a+.28)*14,Math.cos(a)*22,Math.sin(a)*22);
      c.strokeStyle='#536c5d';c.lineWidth=3.7;c.stroke();
    }oval(c,0,0,4.3,4.3,'#c5ae7d');
    const a=.7+f*1.8;oval(c,Math.cos(a)*21,Math.sin(a)*21,3.15,3.15,'#c8aa79');c.restore();
    // The cylinder makes a return trip, revealing the impression behind it.
    const Z=.32+.75*f, Y=1.42;
    for(const X of [3.66,4.65])rod(c,[X,1.315,.26],[X,1.315,1.24],'#8e9790',2.3);
    rod(c,[3.66,Y,Z],[4.65,Y,Z],'#555f56',6.7);
    rod(c,[3.78,Y,Z],[4.54,Y,Z],'#394a44',12);
    rod(c,[3.78,Y+.016,Z-.025],[4.54,Y+.016,Z-.025],'#838980',7.1);
    if(s.rollerLoad>.001){c.save();c.globalAlpha=Math.min(1,s.rollerLoad);rod(c,[3.79,Y-.025,Z+.019],[4.53,Y-.025,Z+.019],ink,5.6);c.restore();}
    for(const X of [3.69,4.62]){const p=P(X,Y,Z);oval(c,...p,3.6,5.7,'#c4b28a',-.42);}
  }
  function drawBase(c){
    c.save();c.lineCap='round';c.lineJoin='round';shell(c);supply(c);pressBase(c);rack(c);shadow(c,.38,3.24,52,17);c.restore();
  }
  function drawFrame(c,s){
    c.save();c.lineCap='round';c.lineJoin='round';
    const dep=(x,z)=>x*43/89+z;
    // Sort independently carried sheets against the arm and each piece of equipment.
    const items=[[dep(.34,3.14)-.14,()=>bin(c)],[dep(s.pose.x,s.pose.z),()=>window.SceneActor.draw(c,s.pose)],
      [dep(4.15,.90)+.08,()=>mechanisms(c,s)]];
    for(const p of s.sheets){
      const [x,,z]=p.pos;
      const order= p.at==='bin'?dep(.34,3.14)+.01+p.id*.003 : p.at==='press'?dep(4.15,.90)+.02:dep(x,z)+p.id*.002;
      items.push([order,()=>sheet(c,p)]);
    }
    items.sort((a,b)=>a[0]-b[0]);for(const entry of items)entry[1]();c.restore();
  }
  window.PrintArt={drawBase,drawFrame};
})();
