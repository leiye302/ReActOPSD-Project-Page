/* Authored action distributions for scripted robot scenes, not model measurements.
   Each scene owns its candidate vocabulary and the clock for its decisions. */
(() => {
  'use strict';
  function catalog(aliases,failed){
    const data={labels:{...aliases,other:'Other actions'},profiles:new Map(),failed};
    return {
      add(id,label,station,ids,start,end,runner=.62){
        data.labels[id]=label;data.profiles.set(id,{station,ids,start,end,runner});
      },
      sample:s=>sample(data,s)
    };
  }

  function scores(profiles,id,age){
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
  function sample({labels,profiles,failed},s){
    const id=s.decision,p=profiles.get(id),weights=scores(profiles,id,s.pose.t-s.decisionAt),cut=s.intervention;
    let ids=p.ids,previous=null,prior=null,blend=1;
    if(cut){
      const old=profiles.get(cut.from),was=scores(profiles,cut.from,cut.age);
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
    const status=s.phase==='failed'?failed:({done:'Complete',repair:'After Rethink',wrong:s.firstMistake?.label,plan:'Original plan'})[mode];
    const keys=[...ids,'other'];
    return {id,mode,status,station:p.station,previous,rows:keys.map((key,i)=>({
      id:key,label:labels[key],value:values[i],selected:key===id,
      before:prior&&key===cut.from?previous.value:null
    }))};
  }

  function mount(panel){
    const list=panel.querySelector('.lp-rows'),state=panel.querySelector('.lp-state-text');
    const footKey=panel.querySelector('.lp-note-key'),footValue=panel.querySelector('.lp-note-value');
    const nodes=new Map();let activePolicy,order='',last=null,lastT=-1;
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
    return {draw(policy,s,force=false){
      if(activePolicy!==policy){activePolicy=policy;nodes.clear();order='';last=null;}
      if(!force&&last&&last.id===s.decision&&last.phase===s.phase&&last.cut===s.intervention&&
        last.mistake===s.firstMistake&&s.pose.t>=lastT&&s.pose.t-lastT<1/30-1e-6)return;
      last={id:s.decision,phase:s.phase,cut:s.intervention,mistake:s.firstMistake};lastT=s.pose.t;
      const view=policy.sample(s),next=view.rows.map(d=>d.id).join('|');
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
  window.ActionDistribution={catalog,mount};
})();
