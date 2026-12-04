// All proofs are distinct physical pieces of paper. This is a simulation
// regression check, not a benchmark score or a model-inference test.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const w={};
for(const name of ['scene-rig','scene-actor','scene-motion','print-art','print-scene']){
  const p=path.join(__dirname,'..',name+'.js');
  vm.compileFunction(fs.readFileSync(p,'utf8'),['window'],{filename:name+'.js'})(w);
}
const episode=()=>w.PrintEpisode.create(w.SceneActor.hand);
const cuts=[
  s=>s.pose.t===0,s=>s.pose.t>2&&!s.firstMistake,
  s=>s.rollerInk==='coral'&&s.rollerLoad>0&&s.rollerLoad<.9,
  s=>s.sheets[0].at==='transit'&&!s.sheets[0].ink,
  s=>s.sheets[0].at==='hand',s=>s.sheets[0].at==='press'&&!s.sheets[0].ink,
  s=>s.effect==='pull'&&s.effectProgress>.11&&!s.sheets[0].ink,
  s=>s.sheets[0].impression>.1&&s.sheets[0].impression<.7,
  s=>s.sheets[0].impression===1&&s.effect==='pull',s=>s.sheets[0].at==='transit'&&s.sheets[0].ink==='coral',
  s=>s.sheets[0].at==='rack0'&&s.sheets[1].at==='hand',
  s=>s.sheets[1].impression>.15&&s.sheets[1].impression<.8,s=>s.sheets[1].at==='rack1',
  s=>s.phase==='failed'
];
const physically=s=>[...Object.values(s.pose),s.rollerInk,s.rollerLoad,
  ...s.sheets.flatMap(p=>[p.id,p.at,...p.pos,p.ink,p.impression])];
function trace(hz,cut) {
  const e=episode(),s=e.state,ids=[...s.sheets];let event=null;
  function tick() {
    const before=s.sheets.map(p=>({ink:p.ink,pos:[...p.pos],imp:p.impression,at:p.at})),time=s.pose.t;
    e.step(1/hz);
    assert.deepEqual(s.sheets.map(p=>p.id),[0,1,2,3]);
    assert(s.sheets.filter(p=>p.at==='hand'||p.at==='transit').length<=1,'Only one physical gripper');
    assert(s.sheets.filter(p=>p.at==='press').length<=1,'Only one bed');
    for(const slot of ['rack0','rack1'])assert(s.sheets.filter(p=>p.at===slot).length<=1,'Unique drying slots');
    assert(s.rollerLoad>=0 && s.rollerLoad<=1);
    if(!event&&s.firstMistake){
      event=s.firstMistake;assert(Object.isFrozen(event));assert.equal(event.target,'coral');
      assert(event.time>=time-1e-8&&event.time<=s.pose.t&&event.time>1.5);
      assert(Math.hypot(s.pose.x-w.PrintEpisode.layout.coral[0],s.pose.z-1.60)<.045);
      assert(s.pose.reach>.85,'Label the actual selection, not the approach');
      assert.equal(s.phase,'running');assert.equal(s.effect,'ink');assert.equal(s.rollerInk,'coral');
    }
    assert.equal(s.firstMistake,event);
    s.sheets.forEach((p,i)=>{
      assert.equal(p,ids[i],'A printed sheet must never be replaced in-place');
      const prev=before[i];if(prev.ink)assert.equal(p.ink,prev.ink,'Printing on a sheet is irreversible');
      if(prev.at==='bin')assert.equal(p.at,'bin');
      assert(p.impression>=prev.imp&&p.impression<=1);
      if(p.impression>prev.imp) {
        assert.equal(p.at,'press');assert.equal(s.effect,'pull');assert.equal(p.ink,s.rollerInk);
      }
      assert(Math.hypot(...p.pos.map((v,k)=>v-prev.pos[k]))<9/hz+.005,'No object snapping');
      if(p.at==='hand')assert.deepEqual(p.pos,w.SceneActor.hand(s.pose));
    });
  }
  let i=0;while(!cut(s)&&i++<hz*110)tick();
  assert(cut(s),'Missing cut: '+cut);
  const start=s.pose.t, fail=s.phase==='failed', prior=physically(s);
  if(fail){
    assert.deepEqual(s.sheets.filter(p=>p.at.startsWith('rack')).map(p=>[p.ink,p.impression]),
      [['coral',1],['coral',1]]);assert(!s.milestones.some(Boolean));
  }
  assert(e.rethink());assert.deepEqual(physically(s),prior);assert.equal(s.firstMistake,event);assert(!e.rethink());
  i=0;while(s.phase==='correcting'&&i++<hz*105)tick();
  assert.equal(s.phase,'success');assert(s.milestones.every(Boolean));
  assert.equal(s.rollerInk,'blue');assert.equal(s.rollerLoad,1);
  for(const slot of ['rack0','rack1']){
    const sheet=s.sheets.find(p=>p.at===slot); assert.equal(sheet.ink,'blue');assert.equal(sheet.impression,1);
  }
  const rejects=s.sheets.filter(p=>p.ink==='coral');assert(rejects.every(p=>p.at==='bin'));
  if(!event)assert.equal(rejects.length,0);
  if(fail)assert.equal(rejects.length,2);
  const end=s.pose.t;e.reset();assert.equal(s.firstMistake,null);assert.equal(s.pose.t,0);assert.equal(s.phase,'running');
  assert(s.sheets.every(p=>p.at==='stock'&&!p.ink&&p.impression===0));
  return {event,end,start};
}
let first;
for(const hz of [30,60,120]) {
  const runs=cuts.map(c=>trace(hz,c)),late=runs.at(-1);assert(!runs[0].event&&!runs[1].event);
  assert(late.start>=25&&runs[0].end>=20&&late.end>late.start+25);
  if(first==null)first=late.event.time;assert(Math.abs(first-late.event.time)<1e-7,'Frame-rate independent first mistake');
  if(hz===60)console.log('Print studio: wrong ink at '+first.toFixed(1)+'s, failure '+late.start.toFixed(1)
    +'s, early correction completes '+runs[0].end.toFixed(1)+'s, late completion '+late.end.toFixed(1)+'s total.');
}
console.log('Verified all '+cuts.length+' intervention points at 30/60/120 Hz; misprints stay inked and are recovered for recycling.');
