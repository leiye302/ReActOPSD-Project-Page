/* Authored probabilities for the Library illustration, not inference or research
   measurements. The episode supplies the decision identity and its own clock. */
(() => {
  'use strict';
  const labels={read:'Read the hold request', browse:'Search the returns cart', titles:'Check the book titles',
    inspect:'Inspect the barcode', setAside:'Set the book aside', checkBand:'Check the pickup band',
    other:'Other actions'};
  const profiles=new Map();
  function add(id,label,station,ids,start,end,runner=.62){
    labels[id]=label;profiles.set(id,{station,ids,start,end,runner});
  }
  const selection=['guide.pick','atlas.pick','titles'];
  add('read',labels.read,'Hold request',['read','browse','titles'],57,72);
  add('browse',labels.browse,'Returns cart',['browse','titles','read'],60,77);
  add('titles',labels.titles,'Returns cart',['titles','guide.pick','atlas.pick'],57,68,.67);
  for(const book of ['guide','atlas']){
    const key=verb=>book+'.'+verb, guide=book==='guide';
    const n=guide?'red guide':'blue atlas',short=guide?'guide':'atlas';
    add(key('pick'),'Pick up the '+n,'Returns cart',selection,guide?77:85,guide?87:94,.74);
    add(key('toScan'),'Take '+short+' to scanner','To the scanner',[key('toScan'),'inspect','read'],69,85);
    add(key('scan'),'Scan the '+n,'Scanner',[key('scan'),'inspect','read'],77,91);
    add(key('liftScanned'),'Lift the scanned '+short,'Scanner',['inspect',key('liftScanned'),'setAside'],70,85);
    add(key('toBind'),'Carry '+short+' to binding mat','To the binding mat',[key('toBind'),'inspect','setAside'],72,88);
    add(key('band'),'Band the '+n,'Binding mat',[key('band'),'checkBand','read'],78,92);
    add(key('liftBanded'),'Lift the banded '+short,'Binding mat',['checkBand',key('liftBanded'),'read'],71,85);
    add(key('toPickup'),'Deliver the '+n,'To the pickup trolley',[key('toPickup'),'checkBand','read'],76,90);
    add(key('verify'),'Verify the '+short+' hold','Pickup trolley',[key('verify'),'titles','inspect'],72,87,.58);
  }
  add('undo.toBind','Take guide back to binding','Back to the binding mat',['guide.toPickup','undo.toBind','checkBand'],80,92);
  add('undo.unband','Remove the guide’s band','Binding mat',['guide.band','undo.unband','checkBand'],83,94);
  add('undo.toScan','Take guide back to scanner','Back to the scanner',['guide.toBind','undo.toScan','inspect'],78,90);
  add('undo.void','Void the red guide hold','Scanner',['guide.scan','undo.void','inspect'],84,95);
  add('undo.return','Reshelve the red guide','Back to the returns cart',['guide.toScan','undo.return','titles'],77,91);

  function scores(id,age){
    const p=profiles.get(id), other=p.ids.filter(k=>k!==id);
    // The commitment settles as this same walk, grasp or workstation operation
    // progresses. A suspended room or a terminal pose has no independent clock.
    const lead=p.start+(p.end-p.start)*(-Math.expm1(-Math.max(0,age)/1.05)),rest=100-lead;
    return {[id]:lead,[other[0]]:rest*p.runner,[other[1]]:rest*(.87-p.runner),other:rest*.13};
  }
  function project(weights,ids){
    const explicit=ids.map(id=>weights[id]||0);
    return [...explicit,Math.max(0,100-explicit.reduce((a,b)=>a+b,0))];
  }
  function percents(values){
    const ints=values.map(Math.floor),left=100-ints.reduce((a,b)=>a+b,0);
    const order=values.map((v,i)=>({i,f:v-ints[i]})).sort((a,b)=>b.f-a.f||a.i-b.i);
    for(let k=0;k<left;k++)ints[order[k].i]++;
    return ints;
  }
  function sample(s){
    const id=s.decision,p=profiles.get(id),weights=scores(id,s.pose.t-s.decisionAt),cut=s.intervention;
    let ids=p.ids,previous=null,prior=null,blend=1;
    if(cut){
      const old=profiles.get(cut.from),was=scores(cut.from,cut.age);
      previous={id:cut.from,label:labels[cut.from],value:percents(project(was,old.ids))[old.ids.indexOf(cut.from)]};
      if((id===cut.to && s.decisionAt===cut.time) || (s.phase==='correcting' && s.pose.t-cut.time<1.25)){
        // Some repairs start right at the scanner: the approach can end in one
        // frame. Keep the comparison visible while following the next real cue.
        const keep=ids.slice();
        if(!keep.includes(cut.from)){
          const weakest=keep.filter(k=>k!==id).sort((a,b)=>weights[a]-weights[b])[0];
          // Keep a small tail on the abandoned choice instead of making the
          // illustration jump to absolute certainty. Other absorbs the rest.
          weights[cut.from]=weights[weakest]*.65;
          keep[keep.indexOf(weakest)]=cut.from;
        }
        ids=[...old.ids.filter(k=>keep.includes(k)),...keep.filter(k=>!old.ids.includes(k))];
        prior=project(was,ids);
        blend=1-(1-Math.min(1,Math.max(0,s.pose.t-cut.time)/.32))**3;
      }
    }
    const goal=project(weights,ids),values=percents(prior?goal.map((v,i)=>prior[i]+(v-prior[i])*blend):goal);
    const mode=s.phase==='success'?'done':s.phase==='correcting'?'repair':s.firstMistake?'wrong':'plan';
    const status=s.phase==='failed'?'Wrong hold':({done:'Complete',repair:'After Rethink',wrong:'Wrong book',plan:'Original plan'})[mode];
    const keys=[...ids,'other'];
    return {id,mode,status,station:p.station,previous,rows:keys.map((key,i)=>({
      id:key,label:labels[key],value:values[i],selected:key===id,
      before:prior&&key===cut.from?previous.value:null
    }))};
  }

  function mount(panel){
    const list=panel.querySelector('.lp-rows'),state=panel.querySelector('.lp-state-text');
    const footKey=panel.querySelector('.lp-note-key'),footValue=panel.querySelector('.lp-note-value');
    const nodes=new Map();let order='',last=null,lastT=-1;
    const make=(tag,cls)=>Object.assign(document.createElement(tag),{className:cls});
    const put=(el,text)=>{if(el.textContent!==text)el.textContent=text;};
    function row(d){
      const el=make('li','lp-row'),head=make('div','lp-row-head'),name=make('span','lp-name'),value=make('span','lp-value');
      const selected=make('span','sr'),num=make('span','lp-number');
      const track=make('span','lp-track'),fill=make('i','lp-fill'),mark=make('i','lp-mark');
      selected.textContent='Chosen action: ';name.textContent=d.label;el.dataset.option=d.id;
      value.append(num,'%');head.append(selected,name,value);
      track.setAttribute('aria-hidden','true');track.append(fill,mark);el.append(head,track);
      return {el,selected,num,fill,mark};
    }
    return {draw(s,force=false){
      if(!force&&last&&last.id===s.decision&&last.phase===s.phase&&last.cut===s.intervention&&
        last.mistake===s.firstMistake&&s.pose.t>=lastT&&s.pose.t-lastT<1/24)return;
      last={id:s.decision,phase:s.phase,cut:s.intervention,mistake:s.firstMistake};lastT=s.pose.t;
      const view=sample(s),next=view.rows.map(d=>d.id).join('|');
      if(next!==order){
        list.replaceChildren(...view.rows.map(d=>{if(!nodes.has(d.id))nodes.set(d.id,row(d));return nodes.get(d.id).el;}));
        order=next;
      }
      if(panel.dataset.mode!==view.mode)panel.dataset.mode=view.mode;
      put(state,view.status);
      for(const d of view.rows){
        const n=nodes.get(d.id);
        n.el.classList.toggle('lp-chosen',d.selected);n.selected.hidden=!d.selected;
        if(n.num.textContent!==String(d.value)){n.num.textContent=String(d.value);n.fill.style.transform='scaleX('+d.value/100+')';}
        n.mark.hidden=d.before===null;if(d.before!==null)n.mark.style.left=d.before+'%';
      }
      put(footKey,view.previous?'Before Rethink':s.phase==='failed'?'Last station':'Station');
      put(footValue,view.previous?view.previous.label+' · '+view.previous.value+'%':view.station);
    }};
  }
  window.LibraryPolicy={sample,mount};
})();
