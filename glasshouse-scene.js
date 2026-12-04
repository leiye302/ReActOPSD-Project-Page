/* Two real pots, one wrong bench. A change of destination never replaces the plants. */
(() => {
  'use strict';
  const {pose, create:makeMotion, step:substeps, cue, announce, redirect}=window.SceneMotion;
  const art=window.GlasshouseArt;
  const pi=Math.PI, DOCK=1.80, WATER_SECONDS=2.65;
  const slot=(where,i)=>art.slots[where][i];
  const walk=(x,z,action)=>({type:'walk',x,z,action});
  const face=(action,angle=pi)=>({type:'face',angle,action});
  const hold=(duration,action,reach=0)=>({type:'pose',duration,action,mode:reach?'reach':'idle',reach});
  function approach(p, action) {return [walk(p[0],DOCK,action),face(action)];}
  function create(handFn) {
    const body=pose(3.95,3.10,1.1), motion=makeMotion(body,handFn);
    const plants=[{id:'lace',name:'lace fern',pos:[]},{id:'sword',name:'sword fern',pos:[]}];
    const s={pose:body,plants,milestones:[false,false,false]};
    let current=null,queue=[],finish=false;
    const enqueue=(id,...commands)=>queue.push(...cue(id,commands));
    function transfer(item,to,action,duration=.68) {
      return {type:'transfer',item,to,target:to==='hand'?undefined:slot(to,plants.indexOf(item)),duration,action};
    }
    function update() {
      s.milestones[0]=plants[0].at==='shade';
      s.milestones[1]=plants[1].at==='shade';
      s.milestones[2]=plants.every(v=>v.water===1);
    }
    function reset() {
      Object.assign(body,pose(3.95,3.10,1.1)); motion.reset();
      plants.forEach((p,i)=>{p.at='nursery';p.water=0;p.pos.splice(0,3,...slot('nursery',i));});
      Object.assign(s,{phase:'running',target:null,firstMistake:null,watering:null,decision:'care',decisionAt:0,intervention:null,action:'Reading the care instructions for the ferns.'});
      current=null;finish=false;queue=[];
      enqueue('care',hold(1.55,s.action));
      enqueue('controls',...approach([6.58,0,0],'Locating the irrigation controls.'));
      enqueue('line.sun',{...hold(.55,'Selecting the sunny irrigation line.',.85),start:()=>{
          s.target='sun';
          s.firstMistake=Object.freeze({time:body.t,target:'sun',label:'Wrong bench',detail:'Selected direct sun for shade-loving ferns.'});
        }});
      update();return s;
    }
    function rethink() {
      if (s.phase!=='running'&&s.phase!=='failed') return false;
      Object.assign(s,{phase:'correcting',target:'shade',watering:null});
      // Keep pose, velocity, grip, any partial handoff, and every drop already delivered.
      motion.cancel();current=null;queue=[];finish=false;
      next();redirect(s,queue[0]);return true;
    }
    function next() {
      if (finish) {
        update(); const ok=s.milestones.every(Boolean);
        s.phase=ok?'success':'failed';
        s.action=ok?'Both ferns are watered in the shade.':'Both ferns are watered, but on the sunny bench.';
        body.mode=s.phase;return;
      }
      const destination=s.target, bench=destination==='sun'?'sunny bench':'shaded bench';
      const moving=plants.find(p=>p.at==='hand'||p.at==='transit') || plants.find(p=>p.at!==destination);
      if (moving) {
        const i=plants.indexOf(moving), to=slot(destination,i), source=moving.at, n=moving.name;
        const key=moving.id+'.'+destination+'.';
        if (source==='transit') enqueue(moving.id+'.steady',transfer(moving,'hand','Securing the '+n+' before turning.',.36));
        else if (source!=='hand') {
          const pickup=source==='sun'?'Recovering the '+n+' from direct sun.':'Picking up the '+n+'.';
          enqueue(source==='sun'?moving.id+'.recover':key+'pick',...approach(slot(source,i),pickup),hold(.33,pickup,1),transfer(moving,'hand',pickup));
        }
        enqueue(key+'carry',...approach(to,'Carrying the '+n+' to the '+bench+'.'));
        enqueue(key+'set',hold(.35,'Aligning the pot beneath its dripper.',1),transfer(moving,destination,'Setting the '+n+' on the '+bench+'.'));
        return;
      }
      const dry=plants.find(p=>p.water<1);
      if (dry) {
        const p=slot(destination,plants.indexOf(dry)), valve='Opening the valve for the '+dry.name+'.';
        const key=dry.id+'.'+destination+'.';
        enqueue(key+'valve',...approach(p,valve),hold(.42,valve,.96));
        enqueue(key+'water',
          {type:'water',plant:dry,action:'Watering the '+dry.name+' on the '+bench+'.',
            // Props, the moisture display, and real completion all read the same volume.
            anim:hold((1-dry.water)*WATER_SECONDS,'',.55)});
        return;
      }
      enqueue('check.'+destination,walk(slot(destination,1)[0]+.38,2.52,'Stepping back to check both plants.'),
        face('Checking the bench.',-2.64),hold(.32,'Checking the bench.'));
      finish=true;
    }
    function tick(dt) {
      if(s.phase!=='running'&&s.phase!=='correcting')return;
      if(!current) {
        if (!queue.length)next();
        if (!queue.length)return;
        current=queue.shift();announce(s,current);current.start?.();
      }
      const c=current;let done;
      if(c.type==='water') {
        const p=c.plant;s.watering=p.id;
        // A valve only delivers water to a pot actually on the selected bench.
        if (p.at!==s.target)throw new Error('Irrigation valve has no pot');
        done=motion.run(c.anim,dt,false);
        p.water=done?1:Math.min(1,p.water+dt/WATER_SECONDS);
      } else done=motion.run(c,dt,plants.some(p=>p.at==='hand'));
      plants.forEach(p=>{if (p.at==='hand')motion.sync(p);});
      if (done){current=null;s.watering=null;}
      update();
    }
    function step(seconds){substeps(seconds,tick);return s;}
    reset();return {state:s,step,rethink,reset};
  }
  window.GlasshouseEpisode={create,drawBase:art.drawBase,drawFrame:art.drawFrame};
})();
