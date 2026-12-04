(() => {
  'use strict';
  const dialog=document.getElementById('paper-reader');
  if(!dialog || !dialog.showModal) return; // The links still open the original files.
  const view=dialog.querySelector('.reader-view'), image=view.querySelector('img');
  const scale=dialog.querySelector('.reader-scale'), close=dialog.querySelector('.reader-close');
  let origin=null, source=null;
  function size(actual, point) {
    dialog.classList.toggle('actual-size',actual);
    scale.setAttribute('aria-pressed',String(actual));
    scale.textContent=actual?'Fit to screen':'Actual size';
    if(!actual){view.scrollTo(0,0);return;}
    if(!point){view.scrollTo(0,0);return;}
    const r=view.getBoundingClientRect();
    view.scrollTo(point.x*source.width-(point.clientX-r.left),point.y*source.height-(point.clientY-r.top));
  }
  for(const entry of document.querySelectorAll('a[data-plate]')){
    entry.addEventListener('click',e=>{
      if(e.button || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      e.preventDefault();
      const sec=document.getElementById(entry.dataset.plate), thumb=sec.querySelector('.plate-image img');
      origin=entry;source={width:Number(thumb.getAttribute('width')),height:Number(thumb.getAttribute('height'))};
      image.src=thumb.getAttribute('src');image.alt=thumb.alt;
      dialog.style.setProperty('--native-width',source.width+'px');
      dialog.querySelector('h2').textContent=sec.id==='method'?'Method overview':'Full results';
      dialog.showModal();document.documentElement.classList.add('paper-reading');
      // On a phone the inline figure already gives the overview. Open on readable pixels.
      size(view.clientWidth < 680);close.focus({preventScroll:true});
    });
  }
  scale.addEventListener('click',()=>size(!dialog.classList.contains('actual-size')));
  image.addEventListener('click',e=>{
    if(dialog.classList.contains('actual-size')){size(false);return;}
    const r=image.getBoundingClientRect(), ratio=Math.min(r.width/source.width,r.height/source.height);
    const w=source.width*ratio,h=source.height*ratio;
    const x=(e.clientX-r.left-(r.width-w)/2)/w,y=(e.clientY-r.top-(r.height-h)/2)/h;
    if(x<0||x>1||y<0||y>1)return;
    size(true,{x,y,clientX:e.clientX,clientY:e.clientY});
  });
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{document.documentElement.classList.remove('paper-reading');origin?.focus({preventScroll:true});});
})();
