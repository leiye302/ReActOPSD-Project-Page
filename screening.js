/* The two policy outputs are separate generations of the same benchmark prompt. */
(() => {
  'use strict';
  function mount() {
    const host=document.querySelector('#studio');
    if (!host || host.dataset.cscReady) return;
    host.dataset.cscReady='1';
    host.setAttribute('aria-labelledby','csc-heading');
    const scenes=[
      [88,'The Lycurgus Cup, lit from within.','Lycurgus Cup','a Roman cup illuminated from within'],
      [275,'Casa Batlló in stained glass.','Casa Batlló','Casa Batlló rendered in stained glass'],
      [54,'Antikythera fragments in a notebook.','Antikythera','the Antikythera mechanism in a notebook sketch'],
      [497,'A fossa in watercolor and ink.','Field journal','a fossa climbing a tree, in watercolor and ink'],
      [505,'A confocal microscope schematic.','Microscope','a confocal microscope schematic']
    ];
    const prints=[['sdl','GenEvolve'],['ours','ReActOPSD']];
    const source=(id,key,plate=false)=>'assets/studio/'+(plate?'underprint/':'')+id+'-'+key+'.webp';
    const marks={expand:'<path d="M3 8V3h5m4 0h5v5m0 4v5h-5m-4 0H3v-5"/>',close:'<path d="m5 5 10 10M15 5 5 15"/>'};
    const icon=k=>'<svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+marks[k]+'</svg>';
    host.innerHTML='<div class="csc-inner"><header class="csc-head"><h2 id="csc-heading"><span>Same prompt.</span> <span>Different images.</span></h2></header>'+
      '<div class="csc-caption"><p class="csc-prompt"></p><div class="csc-controls"><button class="csc-expand" type="button" aria-label="Enlarge both images" title="Enlarge both images">'+icon('expand')+'</button></div></div>'+
      '<div class="csc-projection" tabindex="0" role="group" aria-label="GenEvolve and ReActOPSD on the same prompt. Use the arrow keys to change the case."><div class="csc-pair"></div></div>'+
      '<div class="csc-strip" role="group" aria-label="Choose a case">'+scenes.map(([,title,short],i)=>'<button type="button" class="csc-frame" data-n="'+i+'" aria-label="Show '+title+'" aria-pressed="'+(i===0)+'">'+short+'</button>').join('')+'</div>'+
      '<dialog class="csc-dialog" aria-label="Full image pair"><header><strong></strong><button class="csc-close" type="button" aria-label="Close enlarged pair">'+icon('close')+'</button></header><div class="csc-originals"></div></dialog><span class="csc-sr" aria-live="polite"></span></div>';
    const q=s=>host.querySelector(s),qq=s=>[...host.querySelectorAll(s)];
    const pair=q('.csc-pair'),projection=q('.csc-projection'),dialog=q('.csc-dialog');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const dwell=5000;
    let requested=0,active=0,serial=0,swipe=null,onscreen=false,loading=false;
    let remaining=dwell,started=null,timer=null,paused=document.documentElement.dataset.motion==='paused';
    const supported=()=>!paused&&!reduced.matches;
    const ready=(img,url)=>new Promise(resolve=>{img.onload=()=>{if(img.decode)img.decode().then(()=>resolve(true),()=>resolve(false));else resolve(true);};img.onerror=()=>resolve(false);img.src=url;});

    function syncClock(){
      if(timer!==null){
        clearTimeout(timer);timer=null;
        remaining=Math.max(0,remaining-(performance.now()-started));
      }
      const visible=onscreen&&!document.hidden&&supported()&&!dialog.open;
      host.classList.toggle('csc-lit',visible);
      if(!visible||loading)return;
      started=performance.now();
      timer=setTimeout(()=>{timer=null;show(requested+1);},remaining);
    }
    function full(){
      const [id,title,,subject]=scenes[active];q('.csc-dialog strong').textContent=title;
      const out=q('.csc-originals');out.replaceChildren();
      for(const [key,name] of prints){
        const f=document.createElement('figure'),pic=new Image(),caption=document.createElement('figcaption'),a=document.createElement('a');
        pic.src=source(id,key);pic.alt=name+' rendition of '+subject;
        a.href=source(id,key);a.target='_blank';a.rel='noopener';a.textContent='Original size ↗';a.setAttribute('aria-label','Open '+name+' image at original size');
        caption.append(name+' · ',a);f.append(pic,caption);out.append(f);
      }
    }
    async function show(index,manual=false){
      requested=(index+scenes.length)%scenes.length;
      const n=requested,[id,title,,subject]=scenes[n],ticket=++serial;
      loading=true;syncClock();
      const frames=await Promise.all(prints.map(async ([key,name])=>{
        const f=document.createElement('figure'),stage=document.createElement('div'),img=new Image(),cap=document.createElement('figcaption');
        stage.className='csc-print';img.alt=name+' rendition of '+subject;cap.textContent=name;
        const plate=new Image(),files=await Promise.all([ready(img,source(id,key)),supported()?ready(plate,source(id,key,true)):false]);
        if(!files[0])return null;
        stage.append(img);
        if(files[1]){plate.alt='';plate.setAttribute('aria-hidden','true');plate.className='csc-plate';stage.append(plate);}
        f.append(stage,cap);return f;
      }));
      if(ticket!==serial)return;
      loading=false;remaining=dwell;
      if(frames.some(f=>!f)){syncClock();return;}
      active=n;const next=document.createElement('div');next.className='csc-diptych';next.dataset.scene=String(id);next.append(...frames);
      const old=pair.lastElementChild;pair.append(next);
      if(old&&supported()&&next.animate&&onscreen){
        const a=next.animate([{opacity:0},{opacity:1}],{duration:390,easing:'ease-out'});a.onfinish=()=>old.remove();
      }else if(old)old.remove();
      q('.csc-prompt').textContent=title;
      qq('.csc-frame').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
      if(manual)q('.csc-sr').textContent=title+', GenEvolve and ReActOPSD.';
      if(dialog.open)full();syncClock();
    }
    qq('.csc-frame').forEach(b=>b.onclick=()=>show(+b.dataset.n,true));
    host.addEventListener('keydown',e=>{if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;e.preventDefault();show(requested+(e.key==='ArrowLeft'?-1:1),true);});
    projection.addEventListener('pointerdown',e=>{if(e.button===0)swipe=[e.clientX,e.clientY];});
    projection.addEventListener('pointercancel',()=>{swipe=null;});
    projection.addEventListener('pointerup',e=>{if(!swipe)return;const dx=e.clientX-swipe[0],dy=e.clientY-swipe[1];swipe=null;if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)*1.3)show(requested+(dx<0?1:-1),true);});
    q('.csc-expand').onclick=()=>{full();dialog.showModal();syncClock();};q('.csc-close').onclick=()=>dialog.close();
    dialog.addEventListener('close',syncClock);
    dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();});
    document.addEventListener('visibilitychange',syncClock);window.addEventListener('page-motion',e=>{paused=!!e.detail?.paused;syncClock();});reduced.addEventListener('change',syncClock);
    if('IntersectionObserver'in window)new IntersectionObserver(([e])=>{onscreen=e.isIntersecting&&e.intersectionRatio>=.12;syncClock();},{threshold:.12}).observe(projection);else{onscreen=true;}
    show(0);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
