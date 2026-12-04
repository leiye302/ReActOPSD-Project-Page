// The probabilities are authored illustrations. Check them against the actual
// motor decisions, including interruptions where no object may be teleported.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const w={};
for(const name of ['scene-rig','scene-actor','scene-motion','glasshouse-art','glasshouse-scene',
  'print-art','print-scene','action-distribution','workshop-policies']){
  vm.compileFunction(fs.readFileSync(path.join(__dirname,'..',name+'.js'),'utf8'),['window'])(w);
}
const chosen=v=>v.rows.find(r=>r.selected);
const at=id=>s=>s.decision===id,fail=s=>s.phase==='failed';
const transit=(id,at)=>s=>s.plants[id].at===at;
const paper=where=>s=>s.sheets[0].at===where&&!s.sheets[0].ink;
const glass={
  start:'care',policy:w.GlasshousePolicy,episode:w.GlasshouseEpisode,wrong:'Wrong bench',failed:'Ferns in direct sun',vocabulary:29,
  cases:[
    [at('care'),'lace.shade.pick'],[at('controls'),'lace.shade.pick'],[at('line.sun'),'lace.shade.pick'],
    [at('lace.sun.pick'),'lace.shade.pick'],[transit(0,'transit'),'lace.steady'],[transit(0,'hand'),'lace.shade.carry'],
    [at('sword.sun.pick'),'lace.recover'],[transit(1,'transit'),'sword.steady'],[transit(1,'hand'),'sword.shade.carry'],
    [s=>s.plants[0].water>.23,'lace.recover'],[s=>s.plants[1].water>.23,'lace.recover'],[fail,'lace.recover']
  ],
  check(s,water){
    for(let i=0;i<2;i++){assert(s.plants[i].water>=water[i]);water[i]=s.plants[i].water;}
    if(s.watering){const p=s.plants.find(p=>p.id===s.watering);assert.equal(s.decision,p.id+'.'+p.at+'.water');}
    if(s.decision.endsWith('.recover'))assert.equal(s.phase,'correcting');
  },
  late(ids){
    assert(ids.includes('lace.recover')&&ids.includes('sword.recover'));
    assert(!ids.some(id=>id.endsWith('.water')||id.endsWith('.valve')),'Never rewater two already watered ferns');
  }
};
const press={
  start:'ticket',policy:w.PrintPolicy,episode:w.PrintEpisode,wrong:'Wrong ink',failed:'Wrong edition',vocabulary:25,
  cases:[
    [at('ticket'),'blue.well'],[at('coral.well'),'blue.well'],[at('coral.swatch'),'blue.well'],
    [s=>s.rollerInk==='coral'&&s.rollerLoad>.2&&s.rollerLoad<.8,'wash'],[at('stock'),'wash'],
    [paper('transit'),'steady'],[paper('hand'),'preserve'],[at('coral.align'),'wash'],
    [s=>s.effect==='pull'&&s.effectProgress>.1&&!s.sheets[0].ink,'release'],
    [s=>s.effect==='pull'&&s.sheets[0].impression>.2&&s.sheets[0].impression<.7,'release'],
    [s=>s.sheets[0].ink==='coral'&&s.sheets[0].at==='hand','recycle'],
    [s=>s.sheets[0].ink==='coral'&&s.sheets[0].at==='transit','steady'],[fail,'collect']
  ],
  check(s){
    if(s.effect==='ink')assert.equal(s.decision,s.rollerInk+'.ink');
    if(s.effect==='pull')assert(['release',s.rollerInk+'.pull'].includes(s.decision));
    if(s.effect==='clean')assert.equal(s.decision,'wash');
    if(s.decision==='collect'||s.decision==='recycle')assert(s.sheets.some(p=>p.ink==='coral'));
  },
  late(ids){
    const order=['collect','recycle','collect','recycle','wash','blue.well','blue.ink','blue.pull','blue.rack','blue.check'];
    let i=0;for(const id of ids)if(id===order[i])i++;
    assert.equal(i,order.length,'Recover both misprints before printing the replacement edition');
  }
};
function run(set){
  const seen=new Set();
  for(const [when,first] of set.cases){
    const e=set.episode.create(w.SceneActor.hand),s=e.state,water=[0,0],path=[];
    function observe(){
      const v=set.policy.sample(s),lead=chosen(v);assert.equal(lead.id,s.decision);
      assert.equal(v.rows.length,4);assert.equal(new Set(v.rows.map(r=>r.id)).size,4);
      assert(v.station&&v.rows.every(r=>r.label&&Number.isInteger(r.value)&&r.value>=0&&r.value<=100));
      assert.equal(v.rows.reduce((a,r)=>a+r.value,0),100);
      if(!s.intervention||s.pose.t-s.intervention.time>=.32)assert.equal(lead.value,Math.max(...v.rows.map(r=>r.value)));
      if(s.phase==='running'&&s.firstMistake)assert.equal(v.status,set.wrong);
      if(s.phase==='failed')assert.equal(v.status,set.failed);
      if(s.phase==='correcting')assert.equal(v.status,'After Rethink');
      if(path.at(-1)!==s.decision)path.push(s.decision);
      set.check(s,water);seen.add(s.decision);return v;
    }
    function until(stop){let frames=0;while(!stop(s)&&frames++<120*60){e.step(1/60);observe();}assert(stop(s));}
    until(when);const old=chosen(observe()),missed=s.phase==='failed';
    assert(e.rethink());path.length=0;
    const instant=observe();assert.equal(s.decision,first);
    assert.deepEqual(instant.previous,{id:old.id,label:old.label,value:old.value});
    assert.equal(instant.rows.find(r=>r.id===old.id).before,old.value);
    assert(!e.rethink());e.step(.35);const pivot=observe();assert.equal(pivot.previous.value,old.value);
    if(pivot.id!==old.id)assert(pivot.rows.find(r=>r.id===old.id).value<old.value);
    until(s=>s.phase==='success');if(missed)set.late(path);
    const final=observe();assert.equal(final.status,'Complete');e.step(2);assert.deepEqual(set.policy.sample(s),final);
    e.reset();const reset=set.policy.sample(s);assert.equal(reset.id,set.start);assert.equal(reset.previous,null);
  }
  assert.equal(seen.size,set.vocabulary,'Every reachable decision has a verified profile: '+[...seen].join(', '));
  return seen.size+' actions / '+set.cases.length+' intervention points';
}
console.log('Glasshouse: '+run(glass)+'. Print studio: '+run(press)+'. Verified timed reweighting, recovery, frozen endpoints and clean replay.');
