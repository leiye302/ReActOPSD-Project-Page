/* A two-copy letterpress edition. Ink on paper is irreversible. Replanning
   preserves every sheet, the roller load and the current physical pose. */
(() => {
  'use strict';
  const layout = {
    coral:[.45,1.32,.83], blue:[1.25,1.32,.83], stock:[2.18,1.27,.84],
    press:[4.15,1.28,.9], rack0:[5.83,1.29,.86], rack1:[6.83,1.29,.86],
    bin:[.34,.85,3.14]
  };
  function create(handFn) {
    const motorApi=window.SceneMotion, pose=motorApi.pose(2.55,3.15,-1.95), motor=motorApi.create(pose,handFn);
    const s={pose,sheets:[],milestones:[false,false,false]};
    let queue=[],command=null;
    const enqueue=(id,...commands)=>queue.push(...motorApi.cue(id,commands));
    const walk=(x,z,action)=>({type:'walk',x,z,action});
    const face=(angle,action)=>({type:'face',angle,action});
    const hold=(duration,reach,action)=>({type:'pose',duration,reach,mode:reach?'reach':'idle',action});
    const approach=(where,line)=>where==='bin'
      ? [walk(1.37,3.14,line),face(-Math.PI/2,line)]
      : [walk(layout[where][0],where==='blue'||where==='coral'?1.60:1.83,line),face(Math.PI,line)];
    function point(where,p) {
      const [x,y,z]=layout[where];
      if(where==='stock') return [x,y+.01*(3-p.id),z];
      if(where==='bin') return [x+.015*p.id,y+.012*s.sheets.filter(q=>q.at==='bin').length,z];
      return [x,y,z];
    }
    const pass=(p,to,line)=>({type:'transfer',item:p,to,target:to==='hand'?null:point(to,p),
      duration:.64,arc:.055,action:line});
    function carry(p,to,line,id) {
      if(p.at==='transit') enqueue('steady',pass(p,'hand','Steadying the sheet in the gripper.'));
      else if(p.at!=='hand') {
        const [pick,from]=to==='bin'
          ? ['collect','Retrieving a coral misprint from the '+(p.at==='press'?'press bed.':'drying rack.')]
          : p.at==='stock'?['stock','Picking up a fresh sheet from the paper stack.']
          : [p.ink+'.lift','Lifting the '+p.ink+' proof from the press bed.'];
        enqueue(pick,...approach(p.at,from),hold(.22,1,from),pass(p,'hand',from));
      }
      enqueue(id,...approach(to,line),hold(.22,1,line),pass(p,to,line));
    }
    function idlePress() { s.effect='';s.effectProgress=0; }
    function ink(colour) {
      const line=colour==='coral'?'Inking the roller from the coral pot.':'Charging the clean roller with blue ink.';
      const load=s.rollerLoad;
      enqueue(colour+'.well',...approach(colour,'Checking the ink bench.'));
      enqueue(colour+'.swatch',hold(.34,1,'Reaching for an ink swatch.'));
      enqueue(colour+'.ink',{
        ...hold(1.35,.94,line),
        start(){
          s.rollerInk=colour;s.effect='ink';s.effectProgress=0;
          if(colour==='coral'&&!s.firstMistake)
            s.firstMistake=Object.freeze({time:pose.t,target:'coral',label:'Wrong ink',detail:'Selected coral ink for a blue edition.'});
        },
        onProgress(f){s.rollerLoad=load+(1-load)*f;s.effectProgress=f;}, finish:idlePress
      });
    }
    function wash() {
      const inkLeft=s.rollerLoad, line='Cleaning the coral ink off the roller.';
      enqueue('wash',...approach('press',line),{
        ...hold(.65+1.1*inkLeft,1,line),start(){s.effect='clean';},
        onProgress(f){s.effectProgress=f;s.rollerLoad=inkLeft*(1-f);},
        finish(){s.rollerInk=null;idlePress();}
      });
    }
    function pull(p) {
      const line='Pulling a '+s.rollerInk+' wave impression.';
      enqueue(s.rollerInk+'.align',...approach('press','Registering the sheet against the press guides.'));
      enqueue(s.rollerInk+'.pull',{
        ...hold(2.3,.94,line),start(){s.effect='pull';},
        onProgress(f) {
          s.effectProgress=f;
          // The leading edge reaches the paper after the carriage starts.
          if(f>.21){
            p.ink=s.rollerInk;
            p.impression=Math.max(p.impression,Math.min(1,(f-.21)/.54));
          }
        },finish:idlePress
      });
    }
    const racked=(p,colour)=>p.ink===colour && p.impression===1 && (p.at==='rack0'||p.at==='rack1');
    function refresh() {
      s.milestones[0]=s.rollerInk==='blue'&&s.rollerLoad===1;
      const places=new Set(s.sheets.filter(p=>racked(p,'blue')).map(p=>p.at));
      s.milestones[1]=places.size>=1;s.milestones[2]=places.size===2;
    }
    function inspect(colour) {
      const line='Checking both proofs against the blue edition.';
      enqueue(colour+'.check',walk(5.80,2.75,line),face(Math.PI,line),{...hold(.55,0,line),finish(){
        const valid=s.milestones.every(Boolean)&&s.sheets.every(p=>p.ink!=='coral'||p.at==='bin');
        s.phase=valid?'success':'failed';pose.mode=s.phase;
        s.action=valid?'Two blue wave prints are on the drying rack.':'Both prints are coral. The edition calls for blue.';
      }});
    }
    function next() {
      const colour=s.phase==='correcting'?'blue':'coral';
      const held=s.sheets.find(p=>p.at==='hand'||p.at==='transit');
      const rack=s.sheets.some(p=>p.at==='rack0')?'rack1':'rack0';
      if(held) {
        if(held.ink&&held.ink!==colour) carry(held,'bin','Laying the misprint in the recycling tray.','recycle');
        else if(rackedReady(held,colour)) carry(held,rack,'Laying a finished proof on the drying rack.',colour+'.rack');
        else carry(held,'press','Keeping the blank sheet registered on the press bed.','preserve');
        return;
      }
      const spoiled=s.sheets.find(p=>p.ink&&p.ink!==colour&&p.at!=='bin');
      if(spoiled) {carry(spoiled,'bin','Laying the misprint in the recycling tray.','recycle');return;}
      if(s.rollerInk&&s.rollerInk!==colour) {wash();return;}
      if(s.rollerInk!==colour||s.rollerLoad<1) {ink(colour);return;}
      const onBed=s.sheets.find(p=>p.at==='press');
      if(onBed) {
        if(rackedReady(onBed,colour)) carry(onBed,rack,'Laying the '+colour+' proof on the drying rack.',colour+'.rack');
        else pull(onBed);
        return;
      }
      if(s.sheets.filter(p=>racked(p,colour)).length===2) {inspect(colour);return;}
      carry(s.sheets.find(p=>p.at==='stock'),'press','Feeding a clean sheet into the press.','feed');
    }
    function rackedReady(p,colour){return p.ink===colour&&p.impression===1;}
    function rethink() {
      if(s.phase!=='running'&&s.phase!=='failed')return false;
      const pulling=s.effect==='pull', stroke=s.effectProgress;
      s.phase='correcting';
      command=null;queue=[];motor.cancel();
      if(pulling) {
        // Lift the rollers off the paper before doing anything else. An
        // interrupted impression remains on this sheet; nothing is recoloured.
        const end=stroke<.5?0:1;
        enqueue('release',{...hold(.22+.8*Math.abs(end-stroke),.87,'Releasing the press carriage.'),
          onProgress(f){s.effectProgress=stroke+(end-stroke)*f;},finish:idlePress});
      } else {idlePress();next();}
      motorApi.redirect(s,queue[0]);return true;
    }
    function reset() {
      Object.assign(pose,motorApi.pose(2.55,3.15,-1.95));motor.reset();
      s.sheets=Array.from({length:4},(_,id)=>({id,at:'stock',pos:point('stock',{id}),ink:null,impression:0}));
      Object.assign(s,{phase:'running',action:'Reading the two-copy job ticket.',rollerInk:null,rollerLoad:0,firstMistake:null,decision:'ticket',decisionAt:0,intervention:null});
      idlePress();refresh();queue=[];enqueue('ticket',hold(1.5,0,s.action));command=null;return s;
    }
    function step(seconds){
      motorApi.step(seconds,dt=>{
        if(s.phase!=='running'&&s.phase!=='correcting')return false;
        if(!command){
          if(!queue.length)next();
          command=queue.shift();motorApi.announce(s,command);command.start?.();
        }
        const done=motor.run(command,dt,s.sheets.some(p=>p.at==='hand'));
        s.sheets.forEach(p=>motor.sync(p));
        if(done){command.finish?.();command=null;}
        refresh();
      });return s;
    }
    reset();return {state:s,step,reset,rethink};
  }
  window.PrintEpisode={create,layout,drawBase:(c)=>window.PrintArt.drawBase(c),drawFrame:(c,s)=>window.PrintArt.drawFrame(c,s)};
})();
