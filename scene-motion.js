/* Shared motion for authored tabletop scenes. Only the episode owns the plan
   and object identity; switching a plan does not change the physical state. */
(() => {
  'use strict';
  function pose(x, z, yaw=0) {
    return {x,z,yaw,gait:0,stride:0,reach:0,look:0,t:0,mode:'idle'};
  }
  function step(seconds,tick) {
    if (!Number.isFinite(seconds) || seconds<=0) return;
    // A dropped frame and a high-refresh display should reach the same joints.
    const limit=1/120;
    for(let left=Math.min(seconds,120); left>1e-8;) {
      const dt=Math.min(left,limit);
      if (tick(dt)===false) return;
      left-=dt;
    }
  }
  function create(p,handFn) {
    const motor=window.SceneRig.motor(p);
    const reach={type:'pass'};
    let active=null,elapsed=0,from=null;
    function cancel() { active=null;elapsed=0;from=null; }
    function reset() { cancel();motor.reset(); }
    function sync(item) {
      if (item.at!=='hand') return;
      const h=handFn(p);
      for(let k=0;k<3;k++) item.pos[k]=h[k];
    }
    // Pass the same command object each frame until this returns true.
    function run(c,dt,holding=false) {
      if (active!==c) {
        cancel();active=c;
        if(c.type==='transfer') {
          // Relaunch a cancelled transfer from the actual location in flight.
          from=c.item.pos.slice();c.item.at='transit';
        }
      }
      const arrived=motor.tick(dt,c.type==='transfer'?reach:c,holding);
      if(c.type==='walk' || c.type==='face') {
        if(arrived) cancel();
        return arrived;
      }
      const duration=c.duration ?? .6, before=elapsed;
      elapsed=Math.min(duration,elapsed+dt);
      const f=duration>0 ? elapsed/duration : 1;
      if(c.type==='transfer') {
        const dest=c.to==='hand'?handFn(p):c.target;
        const u=f*f*(3-2*f);
        for(let k=0;k<3;k++) c.item.pos[k]=f===1 ? dest[k] : from[k]+(dest[k]-from[k])*u;
        if(f!==1) c.item.pos[1]+=(c.arc ?? .085)*Math.sin(Math.PI*u);
        else c.item.at=c.to;
      }
      c.onProgress?.(f,elapsed-before);
      if(f===1) cancel();
      return f===1;
    }
    return {reset,cancel,run,sync};
  }
  // These cues describe motor commands; they never drive the motion. Capture
  // the old decision before announcing the first command of a corrected plan.
  function cue(id,commands){for(const c of commands)c.decision=id;return commands;}
  function announce(s,c){
    if(s.decision!==c.decision){s.decision=c.decision;s.decisionAt=s.pose.t;}
    s.action=c.action;
  }
  function redirect(s,c){
    s.intervention={time:s.pose.t,from:s.decision,age:s.pose.t-s.decisionAt,to:c.decision};
    announce(s,c);
  }
  window.SceneMotion={pose,step,create,cue,announce,redirect};
})();
