/* Two physical volumes and one pickup request. Scanning, wrapping and undoing
   a hold always operate on the item at the corresponding work surface. */
(() => {
  'use strict';
  const PI=Math.PI;
  // World-space centres on the returns cart, scanner, binding mat and collection trolley.
  const stations={
    guideSlot:{pos:[.48,1.36,.85], dock:[.48,1.64], face:PI},
    atlasSlot:{pos:[1.59,1.36,.85], dock:[1.59,1.64], face:PI},
    scanner:{pos:[5.92,1.44,.87], dock:[5.92,1.71], face:PI},
    bindery:{pos:[3.08,1.43,.83], dock:[3.08,1.7], face:PI},
    pickup:{pos:[6.58,1.42,3.19], dock:[5.75,3.19], face:PI/2}
  };
  const title=id=>id==='atlas'?'blue atlas':'red guide';
  function create(handFn) {
    const engine=window.SceneMotion, pose=engine.pose(3.48,3.28,-1.9);
    const motor=engine.create(pose,handFn);
    const s={pose,books:{},milestones:[false,false,false,false],target:'atlas'};
    let queue,active;
    // A semantic decision can span several motor commands (walk, turn, grasp).
    // The side panel reads this cue; it never advances or selects a command.
    function cue(id,commands){for(const c of commands)c.decision=id;return commands;}
    function select(id){if(id!==s.decision){s.decision=id;s.decisionAt=pose.t;}}
    const walk=(x,z,action)=>({type:'walk',x,z,action});
    const face=(angle,action)=>({type:'face',angle,action});
    const hold=(duration,reach,action)=>({type:'pose',duration,reach,action,mode:reach?'reach':'idle'});
    function to(place,action){
      const d=stations[place];
      return [walk(d.dock[0],d.dock[1],action),face(d.face,action)];
    }
    const transfer=(item,end,action)=>({type:'transfer',item,to:end,target:stations[end]?.pos,duration:.72,action,
      start:()=>{
        if(s.phase==='running'&&!s.firstMistake&&item.id==='guide'&&item.at==='guideSlot'&&end==='hand'){
          s.intent='guide';
          s.firstMistake=Object.freeze({time:pose.t,target:'guide',label:'Wrong book',detail:'Picked the red guide, not the blue atlas.'});
        }
      },
      finish:()=>{if(end==='hand')item.selected=true;}});
    const lift=(b,action)=>[hold(.32,1,action),transfer(b,'hand',action)];
    function take(b,at,line){return [...to(at,line),...lift(b,line)];}
    function put(b,at,line){return [...to(at,line),hold(.31,1,line),transfer(b,at,line)];}
    function work(b,op,at,key,dest,seconds,line) {
      let from=0;
      return {type:'pose',mode:'reach',reach:.85,look:.4,duration:seconds,action:line,
        start:()=>{from=b[key];s.effect=op;s.focus=b.id;s.effectProgress=0;},
        onProgress:f=>{
          if(b.at!==at) return;
          b[key]=f===1?dest:from+(dest-from)*f;
          s.effectProgress=f;
        },
        finish:()=>{s.effect='';s.focus=null;s.effectProgress=0;}
      };
    }
    function prepare(b) {
      const n=title(b.id), key=op=>b.id+'.'+op;
      return [
        ...(b.id==='guide'
          ? [...cue('browse',to('guideSlot','Looking through the returns cart.')),
             ...cue('titles',[hold(.32,1,'Checking the returned titles.')]),
             ...cue(key('pick'),[transfer(b,'hand','Picking up the red travel guide.')])]
          : cue(key('pick'),take(b,'atlasSlot','Fetching the blue atlas from returns.'))),
        ...cue(key('toScan'),put(b,'scanner','Taking the '+n+' to the scanner.')),
        ...cue(key('scan'),[work(b,'scan','scanner','scan',1,2.10,'Scanning the '+n+' into the hold.')]),
        ...cue(key('liftScanned'),lift(b,'Lifting the scanned '+n+'.')),
        ...cue(key('toBind'),put(b,'bindery','Carrying the '+n+' to the binding mat.')),
        ...cue(key('band'),[work(b,'band','bindery','band',1,2.35,'Fitting a pickup band to the '+n+'.')]),
        ...cue(key('liftBanded'),lift(b,'Lifting the banded '+n+'.')),
        ...cue(key('toPickup'),put(b,'pickup','Placing the '+n+' on the pickup trolley.')),
        ...cue(key('verify'),[walk(5.12,3.38,'Checking the pickup request against the volume.')])
      ];
    }
    function wrongUndo(b) {
      if(b.at==='guideSlot' && !b.band && !b.scan) return [];
      const q=[];let at=b.at;
      // Track where the guide will be after queued operations. If interrupted
      // at a workstation, use it there instead of lifting and putting it back.
      function moveTo(place,line,id) {
        if(at===place){q.push(...cue(id,to(place,line)));return;}
        const fetch=at==='hand'?[]:at==='transit'?[transfer(b,'hand',line)]:take(b,at,line);
        q.push(...cue(id,[...fetch,...put(b,place,line)]));at=place;
      }
      if(b.band>0){
        moveTo('bindery','Taking back the red guide to remove its band.','undo.toBind');
        q.push(...cue('undo.unband',[work(b,'unband','bindery','band',0,.45+1.2*b.band,'Removing the red guide’s pickup band.')]));
      }
      if(b.scan>0){
        moveTo('scanner','Returning the red guide to the scanner.','undo.toScan');
        q.push(...cue('undo.void',[work(b,'void','scanner','scan',0,.45+1.05*b.scan,'Voiding the hold on the red guide.')]));
      }
      moveTo('guideSlot','Returning the red guide to its original slot.','undo.return');
      return q;
    }
    function reset(){
      Object.assign(pose,engine.pose(3.48,3.28,-1.9));motor.reset();
      for(const id of ['atlas','guide'])s.books[id]={id,at:id+'Slot',pos:stations[id+'Slot'].pos.slice(),scan:0,band:0,selected:false};
      Object.assign(s,{phase:'running',intent:null,firstMistake:null,decision:'read',decisionAt:0,intervention:null,action:'Reading the hold request for the blue atlas.',effect:'',focus:null,effectProgress:0});
      s.milestones.fill(false);queue=[...cue('read',[hold(1.55,0,s.action)]),...prepare(s.books.guide)];active=null;return s;
    }
    function rethink(){
      if(s.phase!=='running'&&s.phase!=='failed')return false;
      motor.cancel();active=null;
      queue=[...wrongUndo(s.books.guide),...prepare(s.books.atlas)];
      s.intervention={time:pose.t,from:s.decision,age:pose.t-s.decisionAt,to:queue[0].decision};
      Object.assign(s,{phase:'correcting',intent:'atlas',action:queue[0].action,effect:'',focus:null,effectProgress:0});
      select(queue[0].decision);return true;
    }
    function terminal(){
      const a=s.books.atlas,g=s.books.guide;
      const ok=a.at==='pickup' && a.scan===1 && a.band===1 && g.at==='guideSlot' && g.scan===0 && g.band===0;
      s.phase=ok?'success':'failed';
      s.action=ok?'The blue atlas is ready for pickup.':'Wrong hold: the red guide is waiting instead of the atlas.';
      s.milestones[3]=ok;pose.mode=s.phase;
    }
    function step(seconds){
      engine.step(seconds,dt=>{
        if(s.phase==='success'||s.phase==='failed')return false;
        if(!active){
          active=queue.shift();
          if(!active){terminal();return false;}
          select(active.decision);s.action=active.action;active.start?.();
        }
        const a=s.books.atlas,g=s.books.guide;
        const done=motor.run(active,dt,a.at==='hand'||g.at==='hand');
        motor.sync(a);motor.sync(g);
        if(done){active.finish?.();active=null;}
        s.milestones[0]=a.selected;s.milestones[1]=a.scan===1;s.milestones[2]=a.band===1;
      });return s;
    }
    reset();return {state:s,step,rethink,reset};
  }
  window.LibraryEpisode={create,drawBase:(ctx,base)=>window.LibraryArt.base(ctx,base),drawFrame:(ctx,s)=>window.LibraryArt.frame(ctx,s)};
})();
