// These are checks of the scripted visualization; none of the values is a model measurement.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const w={};
for(const name of ['scene-rig','scene-actor','scene-motion','library-scene','action-distribution','library-policy']){
  vm.compileFunction(fs.readFileSync(path.join(__dirname,'..',name+'.js'),'utf8'),['window'])(w);
}
const sample=w.LibraryPolicy.sample, seen=new Map();
const row=(v,id)=>v.rows.find(r=>r.id===id);
function check(s){
  const v=sample(s); seen.set(s.decision,s.action);
  assert.equal(v.rows.length,4);assert.equal(new Set(v.rows.map(r=>r.id)).size,4);
  assert.equal(v.rows.reduce((n,r)=>n+r.value,0),100);
  assert(v.rows.every(r=>r.label&&Number.isInteger(r.value)&&r.value>=0&&r.value<=100));
  assert.deepEqual(v.rows.filter(r=>r.selected).map(r=>r.id),[s.decision]);
  if(!s.intervention||s.pose.t-s.intervention.time>.32)
    assert.equal(row(v,s.decision).value,Math.max(...v.rows.map(r=>r.value)));
  if (s.decision.startsWith('atlas.'))assert(s.phase==='correcting'||s.phase==='success');
  if (s.decision.startsWith('undo.'))assert.equal(s.phase,'correcting');
  return v;
}
const trials=[
  ['before moving',s=>s.pose.t===0,'atlas.pick'],
  ['reading titles',s=>s.decision==='titles','atlas.pick'],
  ['wrong grasp in flight',s=>s.books.guide.at==='transit','undo.return'],
  ['on the way to scan',s=>s.decision==='guide.toScan','undo.return'],
  ['partly scanned',s=>s.books.guide.scan>.3&&s.books.guide.scan<.8,'undo.toScan'],
  ['partly banded',s=>s.books.guide.band>.3&&s.books.guide.band<.8,'undo.toBind'],
  ['after failure',s=>s.phase==='failed','undo.toBind']
];
for(const [name,cut,first] of trials){
  const ep=w.LibraryEpisode.create(w.SceneActor.hand),s=ep.state;
  function advance(){ep.step(1/60);return check(s);}
  for(let i=0;!cut(s)&&i<2100;i++)advance();
  assert(cut(s),name);const before=check(s),old=row(before,s.decision);
  assert(ep.rethink());const instant=check(s);
  assert.equal(s.decision,first);assert.equal(instant.mode,'repair');
  assert.deepEqual(instant.previous,{id:old.id,label:old.label,value:old.value});
  assert.equal(row(instant,old.id).before,old.value);
  assert.equal(s.action.startsWith('The request is'),false);
  for(let i=0;i<20;i++)advance();
  const pivot=check(s);assert.equal(pivot.previous.value,old.value);
  assert.equal(pivot.rows.reduce((a,b)=>a.value>b.value?a:b).id,s.decision);
  assert(row(pivot,old.id).value<old.value,'Abandoned choice should lose weight');
  for(let i=0;s.phase==='correcting'&&i<6000;i++)advance();
  assert.equal(s.phase,'success');const end=check(s);assert.equal(end.mode,'done');assert(end.previous);
  ep.step(8);assert.deepEqual(sample(s),end,'No background drift');
  ep.reset();const again=check(s);assert.equal(again.id,'read');assert.equal(again.previous,null);
}
assert.equal(seen.size,3+2*9+5,'Every library command must have a covered decision cue');
console.log('26 Library decisions, seven rethink times, before/after weights, 100% totals, terminal freeze and replay verified.');
