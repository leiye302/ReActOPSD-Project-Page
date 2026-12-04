// These are tests of the authored simulations, not model evaluations.
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const w={};
for(const name of ['kitchen-room','kitchen-actor','kitchen-policy','scene-motion',
  'library-art','library-scene','glasshouse-art','glasshouse-scene']) {
  const file=path.join(__dirname,'..',name+'.js');
  vm.compileFunction(fs.readFileSync(file,'utf8'),['window'],{filename:name+'.js'})(w);
}
const library={
  name:'Library',episode:w.LibraryEpisode, items:s=>[s.books.atlas,s.books.guide],
  facts:s=>[s.books.atlas.scan,s.books.atlas.band,s.books.guide.scan,s.books.guide.band],
  marker:'guide',
  onMistake(s,priorPlaces){
    assert.equal(priorPlaces[1],'guideSlot');assert.equal(s.books.guide.at,'transit');
    assert.equal(s.intent,'guide');assert.equal(s.action,'Picking up the red travel guide.');
  },
  wrong(s){const {atlas,guide}=s.books;
    assert.equal(s.intent,'guide');
    assert.deepEqual([atlas.at,atlas.scan,atlas.band],['atlasSlot',0,0]);
    assert.deepEqual([guide.at,guide.scan,guide.band],['pickup',1,1]);},
  success(s){const {atlas,guide}=s.books;
    assert.equal(s.intent,'atlas');
    assert.deepEqual([atlas.at,atlas.scan,atlas.band],['pickup',1,1]);
    assert.deepEqual([guide.at,guide.scan,guide.band],['guideSlot',0,0]);},
  observe(s,previous,priorPlaces){
    const b=s.books;
    for(const volume of [b.atlas,b.guide]) {
      assert(volume.scan>=0&&volume.scan<=1&&volume.band>=0&&volume.band<=1);
      if(volume.band>.001) assert(volume.scan>.999,'A volume needs its own scan before banding');
    }
    [b.atlas,b.guide].forEach((v,i)=>{
      const near=station=>v.at===station||priorPlaces[i]===station;
      if(v.scan!==previous[2*i]) assert(near('scanner'),'Registry changes require the book to be on the scanner');
      if(v.band!==previous[2*i+1]) assert(near('bindery'),'A band can only be changed at the binding mat');
    });
    assert(b.atlas.scan>=previous[0]&&b.atlas.band>=previous[1],'Valid atlas work must persist');
    if(s.phase==='running') {
      assert.equal(s.intent,s.firstMistake?'guide':null);
      if(!s.firstMistake)assert.equal(b.guide.at,'guideSlot');
      assert.deepEqual([b.atlas.at,b.atlas.scan,b.atlas.band],['atlasSlot',0,0]);
    }
  },
  cuts:[
    s=>s.pose.t===0,s=>s.pose.t>=1,s=>s.pose.t>=3.5,s=>Boolean(s.firstMistake),
    s=>s.books.guide.at==='transit',
    s=>s.books.guide.at==='hand',
    s=>s.books.guide.scan>.15&&s.books.guide.scan<.85,
    s=>s.books.guide.scan===1&&s.books.guide.band===0,
    s=>s.books.guide.band>.15&&s.books.guide.band<.85,
    s=>s.books.guide.at==='pickup',s=>s.phase==='failed'
  ]
};
const greenhouse={
  name:'Glasshouse',episode:w.GlasshouseEpisode,items:s=>s.plants,facts:s=>s.plants.map(p=>p.water),
  marker:'sun',
  onMistake(s){
    assert.equal(s.target,'sun');assert.equal(s.action,'Selecting the sunny irrigation line.');
    assert(Math.hypot(s.pose.x-6.58,s.pose.z-1.80)<.04,'First mistake occurs at the valve');
    assert(s.plants.every(p=>p.at==='nursery'&&p.water===0));
  },
  wrong(s){assert.equal(s.target,'sun');for(const p of s.plants) assert.deepEqual([p.at,p.water],['sun',1]);},
  success(s){assert.equal(s.target,'shade');for(const p of s.plants) assert.deepEqual([p.at,p.water],['shade',1]);},
  observe(s,previous){
    for(const [i,p] of s.plants.entries()) {
      assert(p.water>=previous[i]&&p.water<=1,'Correction must not discard or repeat watering');
      if(p.water>previous[i]) assert.equal(p.at,s.target,'Drippers can only water at the selected bench');
      if(s.phase==='running') {assert.equal(s.target,s.firstMistake?'sun':null);assert.notEqual(p.at,'shade');}
    }
  },
  cuts:[
    s=>s.pose.t===0,s=>s.pose.t>=1,s=>s.pose.t>=3.5,s=>Boolean(s.firstMistake),s=>s.plants[0].at==='transit',s=>s.plants[0].at==='hand',
    s=>s.plants[0].at==='sun'&&s.plants[1].at==='nursery',
    s=>s.plants[1].at==='transit',
    s=>s.plants.every(p=>p.at==='sun')&&s.plants[0].water===0,
    s=>s.plants[0].water>.15&&s.plants[0].water<.85,
    s=>s.plants[0].water===1&&s.plants[1].water>.15&&s.plants[1].water<.85,
    s=>s.phase==='failed'
  ]
};
function trace(d,hz,cut) {
  const ep=d.episode.create(w.KitchenActor.hand), s=ep.state, items=d.items(s);
  assert.equal(s.firstMistake,null);let event=null;
  const physical=()=>[s.pose.x,s.pose.z,s.pose.yaw,s.pose.gait,s.pose.reach,
    ...items.flatMap(p=>[p.at,...p.pos]), ...d.facts(s)];
  function advance(){
    const before=items.map(p=>p.pos.slice()),prev=d.facts(s), priorPlaces=items.map(p=>p.at), t0=s.pose.t;
    ep.step(1/hz);d.observe(s,prev,priorPlaces);
    if(!event&&s.firstMistake){
      assert.equal(s.phase,'running','An early correction must not create a historical error');
      event=s.firstMistake;assert(Object.isFrozen(event));assert.equal(event.target,d.marker);
      assert(event.time>=t0-1e-8&&event.time<=s.pose.t&&event.time>1.55,'Time must be the start of the commitment, after the neutral intro');
      d.onMistake(s,priorPlaces);
    }
    assert.equal(s.firstMistake,event,'The original decision must not be restamped');
    assert(items.filter(p=>p.at==='hand'||p.at==='transit').length<=1,'One gripper cannot carry two objects');
    items.forEach((p,i)=>{
      const displacement=Math.hypot(...p.pos.map((v,k)=>v-before[i][k]));
      assert(displacement<9/hz+.005,'Object jumped instead of moving continuously');
      if(p.at==='hand')assert.deepEqual(p.pos,w.KitchenActor.hand(s.pose));
    });
  }
  for(let f=0;!cut(s)&&f<90*hz;f++)advance();
  assert(cut(s),'Intervention point did not occur');
  if(s.phase==='failed'){d.wrong(s);assert(event,'Failure must point back to a real decision');}
  const trigger=s.pose.t,before=physical(), priorMistake=s.firstMistake;
  assert.equal(ep.rethink(),true);
  assert.equal(s.firstMistake,priorMistake);
  assert.deepEqual(physical(),before,'An intervention must not move the robot or replace either prop');
  assert.equal(ep.rethink(),false,'A second click must not discard the ongoing correction');
  for(let f=0;s.phase==='correcting'&&f<100*hz;f++){
    advance();
    if(trigger===0) {
      if(d===library) assert.equal(s.books.guide.at,'guideSlot','Early correction should bypass all wrong-volume work');
      else assert(!s.plants.some(p=>p.at==='sun'),'Early correction should avoid the sunny bench entirely');
    }
  }
  assert.equal(s.phase,'success');assert(s.milestones.every(Boolean));d.success(s);
  const finish=s.pose.t;
  ep.reset();assert.equal(s.phase,'running');assert.equal(s.pose.t,0);assert.equal(s.firstMistake,null);
  return {trigger,finish,event};
}
for(const domain of [library,greenhouse]){
  let firstTime=null;
  for(const hz of [30,60,120]) {
    const trials=domain.cuts.map(cut=>trace(domain,hz,cut));
    const early=trials[0],late=trials.at(-1);
    for(const trial of trials.slice(0,3))assert.equal(trial.event,null);
    if(firstTime===null) firstTime=late.event.time;
    assert(Math.abs(firstTime-late.event.time)<1e-7,'Timestamp must be independent of screen refresh');
    assert(late.trigger>20,'The wrong plan should actually perform downstream work before failing');
    assert(early.finish>20,'Solving the right task should involve multiple real steps');
    assert(late.finish>early.finish+4,'Late intervention should have consequences absent from early intervention');
    if(hz===60) console.log(domain.name+': first mistake '+late.event.time.toFixed(1)+'s; unassisted failure '+late.trigger.toFixed(1)+'s; correct at start '+early.finish.toFixed(1)+'s; correct after failure '+late.finish.toFixed(1)+'s total');
  }
  const replay=domain.episode.create(w.KitchenActor.hand);
  replay.step(firstTime+.1);const original=replay.state.firstMistake;assert(original);
  replay.reset();replay.step(firstTime-.05);assert.equal(replay.state.firstMistake,null);
  replay.step(.1);assert.equal(replay.state.firstMistake.time,original.time);
  assert.notEqual(replay.state.firstMistake,original,'Each replay owns its own event');
}
console.log('Interruption, object identity, wrong-work propagation, cleanup, prior work, and replay checked at 30/60/120 Hz.');
