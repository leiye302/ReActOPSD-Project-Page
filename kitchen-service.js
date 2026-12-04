/* An authored ALFWorld-style composite task. Object ownership, temperature and
   cleanliness are world state; a new intention never resets those facts. */
(() => {
  'use strict';
  const places = {
    counter: [.65, 1.69, .88], sink: [3.2, 1.65, .65],
    fridge: [5.70, 1.50, .84], plate: [1.70, 1.70, .85]
  };
  const washTime = 2.65, chillTime = 3.15;
  const move = (x, z, action, sideways = false) => ({type:'walk', x, z, action, sideways});
  const face = action => ({type:'face', angle:Math.PI, action});
  const hold = (duration, action, reach = 0) => ({type:'pose', duration, action, reach, mode:reach ? 'reach' : 'idle'});
  const pass = (to, action, duration = .65) => ({type:'pass', to, action, duration});
  const approach = (place, action) => [move(places[place][0], place === 'sink' ? 1.68 : 1.74, action), face(action)];
  const pick = (place, action) => [...approach(place, action), hold(.30, action, 1), pass('hand', action)];
  const park = action => move(1.09, 2.14, action, true);
  const smooth = t => t*t*(3-2*t);

  function create(handFn) {
    const pose = {}, pos = [0,0,0], s = {pose, applePos:pos};
    const doors = window.KitchenDoor;
    const motor = window.KitchenPolicy.motor(pose);
    let queue, current, warmBranch;
    function setPos(p) { for (let i=0; i<3; i++) pos[i]=p[i]; }
    function serve(cold) {
      const line = cold ? 'Serving the chilled apple.' : 'Serving the apple without chilling it.';
      return [...approach('plate', line), hold(.35, line, 1), pass('plate', line),
        park(cold ? 'The chilled apple is on the plate.' : 'Checking the plate.')];
    }
    function coldService() {
      return [
        ...doors.open(), hold(.35, 'Setting the apple on the fridge shelf.', 1),
        pass('fridge', 'Setting the apple on the fridge shelf.'),
        ...doors.close(),
        {type:'chill', action:'Chilling the apple with the door closed.'},
        hold(.32, 'The apple is chilled.'),
        ...doors.open(), hold(.35, 'Taking the cold apple from the shelf.', 1),
        pass('hand', 'Taking the cold apple from the shelf.'),
        ...doors.close(), ...serve(true)
      ];
    }
    function reset() {
      motor.reset();
      Object.assign(pose, {x:3.65,z:3.38,yaw:-.27,gait:0,stride:0,reach:0,look:0,t:0,mode:'idle'});
      Object.assign(s, {phase:'running', appleAt:'counter', door:0, water:0,
        rinseProgress:0, coolProgress:0, cooling:false, rinsed:false, chilled:false, served:false,
        action:'Finding an apple on the counter.'});
      setPos(places.counter);
      current=null; warmBranch=false;
      queue=[
        hold(.55, s.action), ...pick('counter','Picking up the apple.'),
        ...approach('sink','Taking it to the sink.'), hold(.28,'Lowering it under the tap.',1),
        pass('sink','Lowering it under the tap.'), {type:'wash', action:'Rinsing the apple.'},
        pass('hand','Lifting the clean apple out of the sink.'),
        {type:'choose'}
      ];
      return s;
    }
    function rethink() {
      if (s.phase!=='running' && s.phase!=='failed') return false;
      s.phase='correcting';
      // Finding/picking up/washing (including any *partial* wash) remains
      // useful. Keep the active movement and change just the upcoming choice.
      if (!warmBranch) return true;
      warmBranch=false; current=null;
      if (s.appleAt==='plate') {
        s.action='Picking the warm apple back up.';
        queue=pick('plate',s.action);
      } else if (s.appleAt==='transit') {
        s.action='Taking the apple back before serving.';
        queue=[pass('hand',s.action,.47)];
      } else {
        s.action='Taking the clean apple to the fridge.';
        queue=[];
      }
      queue.push(...coldService());
      return true;
    }
    function begin() {
      let a=queue.shift();
      if (a?.type==='choose') {
        warmBranch=s.phase==='running';
        queue=warmBranch ? serve(false) : coldService();
        a=queue.shift();
      }
      if (!a) {
        // Merely arriving at the serving plate is not success.
        s.served=s.appleAt==='plate' && s.rinsed && s.chilled && s.door===0 &&
          pos.every((v,i)=>Math.abs(v-places.plate[i])<1e-5);
        s.phase=s.served?'success':'failed';
        s.action=s.served?'Served: a clean, chilled apple.':'The apple is clean, but it was served warm.';
        pose.mode=s.phase; return;
      }
      current=a; a.elapsed=0; s.action=a.action;
      if (a.type==='pass') {a.from=pos.slice();s.appleAt='transit';}
      if (a.type==='door') a.from=s.door;
    }
    function advance(dt) {
      if (!current) begin();
      const a=current; if (!a) return;
      a.elapsed+=dt;
      // The same motor and door movements drive both episodes.
      let driver=a;
      if (a.type==='wash') driver={type:'pose',mode:'reach',reach:.91+.065*Math.sin(a.elapsed*4)};
      if (a.type==='chill') driver={type:'pose',mode:'idle',reach:0};
      const arrived=motor.tick(dt,driver,s.appleAt==='hand');
      if (s.appleAt==='hand') setPos(handFn(pose));
      if (a.type==='walk' || a.type==='face') {
        if (arrived) current=null;
        return;
      }
      if (a.type==='wash') {
        if (s.appleAt!=='sink') return;
        s.rinseProgress=Math.min(1,s.rinseProgress+dt/washTime);
        const elapsed=s.rinseProgress*washTime;
        s.water=Math.min(1,elapsed/.16,(washTime-elapsed)/.20);
        if (s.rinseProgress===1) {s.water=0;s.rinsed=true;current=null;}
        return;
      }
      if (a.type==='chill') {
        s.cooling=s.appleAt==='fridge' && s.door===0;
        if (s.cooling) s.coolProgress=Math.min(1,s.coolProgress+dt/chillTime);
        if (s.coolProgress===1) {s.cooling=false;s.chilled=true;current=null;}
        return;
      }
      const f=Math.min(1,a.elapsed/a.duration), u=smooth(f);
      if (a.type==='door') s.door=f===1?a.to:a.from+(a.to-a.from)*u;
      if (a.type==='pass') {
        const to=a.to==='hand'?handFn(pose):places[a.to];
        for (let i=0;i<3;i++) pos[i]=a.from[i]+(to[i]-a.from[i])*u;
        pos[1]+=.09*Math.sin(Math.PI*u);
        if (f===1) {setPos(to);s.appleAt=a.to;}
      }
      if (f===1) current=null;
    }
    function step(seconds) {
      if (Number.isFinite(seconds)) {
        let left=Math.min(90,seconds);
        while (left>1e-8 && (s.phase==='running' || s.phase==='correcting')) {
          const dt=Math.min(1/120,left); advance(dt); left-=dt;
        }
      }
      return s;
    }
    reset();
    return {state:s,step,rethink,reset};
  }
  window.KitchenService={create};
})();
