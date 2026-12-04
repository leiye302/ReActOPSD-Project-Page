// Run with Node.js; the site itself has no build or runtime dependency on Node.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const browser = {};
for (const asset of ['kitchen-door.js', 'kitchen-room.js', 'kitchen-actor.js', 'kitchen-policy.js', 'kitchen-service.js']) {
  vm.compileFunction(fs.readFileSync(path.join(__dirname, '..', asset), 'utf8'), ['window'], {filename:asset})(browser);
}
const {KitchenActor, KitchenPolicy, KitchenDoor, KitchenService} = browser;
const minima = {body:Infinity, hands:Infinity, apple:Infinity};
// Derive the signed distance from the four corners of the *rendered* floor
// footprint, including its thickness. This does not call the planner's guard.
function checkSwing(s) {
  const g = KitchenDoor.geometry(s.door), A = g.point(0,0), B = g.point(g.width,0), C = g.point(0,0,g.thickness);
  function check(name, x, z, radius) {
    const dx=x-A[0], dz=z-A[2];
    const u=(dx*(B[0]-A[0])+dz*(B[2]-A[2]))/g.width;
    const v=(dx*(C[0]-A[0])+dz*(C[2]-A[2]))/g.thickness;
    const du=Math.max(-u,u-g.width), dv=Math.max(-v,v-g.thickness);
    const gap=Math.hypot(Math.max(du,0),Math.max(dv,0))+Math.min(Math.max(du,dv),0)-radius;
    minima[name]=Math.min(minima[name],gap);
    assert(gap>.025, name+' intersects the door or leaves no visible clearance');
  }
  // A cylinder encloses head/base/feet; a separate cap around the renderer's
  // hand socket bounds *both* grippers at the sensor, even while holding fruit.
  check('body',s.pose.x,s.pose.z,.43);
  const h=KitchenActor.hand(s.pose);
  check('hands',h[0],h[2],.25);
  if(s.appleAt==='hand') check('apple',s.applePos[0],s.applePos[2],.18);
}
const make = () => KitchenPolicy.create(KitchenActor.hand);
const position = s => [s.pose.x, s.pose.z, s.pose.yaw, s.pose.reach, ...s.applePos, s.door];
const seen = new Set();
for (const hz of [30, 60, 120]) {
  for (let k = 0; k <= 50; k++) {
    const w = make(), s = w.state;
    const dt = 1 / hz;
    for (let i = 0; i < Math.round(k * .20 * hz); i++) w.step(dt);
    seen.add(s.phase + '/' + s.appleAt);
    const before = position(s);
    assert.equal(w.rethink(), true);
    assert.deepEqual(position(s), before, 'Changing the plan must not reset the physical state');
    assert.equal(w.rethink(), false, 'Repeated input must not restart recovery');
    let deposited = false;
    for (let i = 0; s.phase === 'correcting' && i < 25 * hz; i++) {
      const oldDoor=s.door;
      w.step(dt);
      if(s.door!==oldDoor) checkSwing(s);
      if (!deposited && s.appleAt === 'fridge') {
        assert.equal(s.door, 1, 'The apple must pass through an open door');
        deposited = true;
      }
    }
    assert(deposited);
    assert.deepEqual([s.phase, s.appleAt, s.door], ['success', 'fridge', 0]);
    assert.deepEqual(Array.from(s.applePos), [5.7, 1.50, .84]);
    w.reset();
    assert.deepEqual([s.phase, s.appleAt, s.door], ['running', 'hand', 0]);
  }
}
for (const checkpoint of ['running/hand', 'running/transit', 'running/counter', 'failed/counter']) {
  assert(seen.has(checkpoint), 'Missing intervention case: ' + checkpoint);
}
// Fail independently first; a warm apple on the plate is an incorrect result.
const service = () => KitchenService.create(KitchenActor.hand);
const unassisted = service();
unassisted.step(65);
assert.deepEqual([unassisted.state.phase, unassisted.state.rinsed, unassisted.state.chilled,
  unassisted.state.appleAt, unassisted.state.served], ['failed',true,false,'plate',false]);

// Trigger from semantic states rather than relying on delays or caption text.
const serviceCuts = [
  s=>s.pose.t===0,
  s=>s.appleAt==='transit' && !s.rinsed && s.pose.x<1,
  s=>s.appleAt==='hand' && !s.rinsed,
  s=>s.rinseProgress>.25 && s.rinseProgress<.8,
  s=>s.appleAt==='transit' && s.rinsed && s.pose.x>3,
  s=>s.appleAt==='hand' && s.rinsed && s.pose.x<2.8,
  s=>s.appleAt==='transit' && s.rinsed && s.pose.x<2.1,
  s=>s.appleAt==='plate' && s.phase==='running',
  s=>s.phase==='failed',
];
for(const hz of [30,60,120]) for(const cut of serviceCuts) {
  const w=service(), s=w.state, dt=1/hz;
  for(let i=0; !cut(s) && i<25*hz; i++) w.step(dt);
  assert(cut(s),'The selected intervention state must be reachable');
  const physical = () => [...position(s),s.appleAt,s.rinsed,s.chilled,s.served,s.rinseProgress,s.coolProgress,s.water];
  const before=physical();
  assert.equal(w.rethink(),true);
  assert.deepEqual(physical(),before,'Rethink must preserve the active handoff and all accumulated work');
  assert.equal(w.rethink(),false);
  let opens=0, closes=0, stored=false, retrieved=false;
  for(let i=0; s.phase==='correcting' && i<65*hz; i++) {
    const d=s.door, at=s.appleAt, rinse=s.rinseProgress, cool=s.coolProgress;
    w.step(dt);
    assert(s.rinseProgress>=rinse && s.coolProgress>=cool, 'A completed or partial subgoal must never be redone');
    if(s.water>.01) assert.equal(s.appleAt,'sink');
    if(s.coolProgress>cool) assert(s.rinsed && s.appleAt==='fridge' && s.door===0);
    if(d!==s.door) {
      checkSwing(s);
      if(s.door===1) opens++;
      if(s.door===0) closes++;
    }
    if(at!=='fridge' && s.appleAt==='fridge') {
      assert(s.rinsed && !s.chilled && s.door===1); stored=true;
    }
    if(at==='fridge' && s.appleAt!=='fridge') {
      assert(stored && s.chilled && s.door===1); retrieved=true;
    }
  }
  assert.deepEqual([s.phase, stored, retrieved, opens, closes, s.rinsed, s.chilled, s.appleAt, s.served, s.door],
    ['success',true,true,2,2,true,true,'plate',true,0]);
  assert.deepEqual(s.applePos,[1.70,1.70,.85]);
  w.reset();
  assert.deepEqual([s.phase,s.appleAt,s.rinseProgress,s.coolProgress,s.rinsed,s.chilled,s.served],
    ['running','counter',0,0,false,false,false]);
}
console.log('Kitchen: 153 quick-task and '+(3*serviceCuts.length)+' long-task interventions passed.');
console.log('Minimum moving-door clearance (world units): '+Object.entries(minima).map(([k,v])=>k+' '+v.toFixed(3)).join(', '));
