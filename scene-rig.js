/* Shared axonometric projection and articulated robot locomotion. */
(() => {
  'use strict';
  const pi=Math.PI;
  const project=(x,y,z)=>[235+89*x-43*z,265+11*x+33*z-68*y];
  const deltaAngle = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
  const decay = (a, b, rate, dt) => a + (b - a) * -Math.expm1(-rate * dt);
  function motor(pose) {
    let vx=0, vz=0;
    function reset() { vx=0; vz=0; }
    function steer(angle,dt) {
      const d=deltaAngle(pose.yaw,angle);
      pose.yaw+=Math.sign(d)*Math.min(Math.abs(d)*-Math.expm1(-8*dt),4.65*dt);
    }
    function tick(dt,a,holding) {
      pose.t+=dt;
      let tx=0, tz=0, reach=a?.reach ?? 0, look=a?.look ?? 0;
      if (a) {
        if (a.type==='walk') {
          const dx=a.x-pose.x, dz=a.z-pose.z, dist=Math.hypot(dx,dz);
          if (dist>.016) {
            const angle=Math.atan2(dx,dz);
            steer(a.sideways?pi:angle,dt);
            const alignment=a.sideways?1:Math.max(0,Math.cos(deltaAngle(pose.yaw,angle)));
            const speed=Math.min(1.62,dist*3.6)*(.12+.88*alignment);
            tx=speed*dx/dist; tz=speed*dz/dist;
          }
          pose.mode=holding?'carry':'walk'; look=.12;
        } else if (a.type==='face') {
          steer(a.angle,dt);
        } else if (a.type==='pass') {
          pose.mode='reach'; reach=1; look=.4;
        } else {
          pose.mode=a.mode ?? (holding?'carry':'idle');
        }
      }
      vx=decay(vx,tx,10,dt); vz=decay(vz,tz,10,dt);
      pose.x+=vx*dt; pose.z+=vz*dt;
      const speed=Math.hypot(vx,vz);
      pose.stride=decay(pose.stride,Math.min(1,speed/1.5),9,dt);
      pose.gait+=speed*dt*5.6;
      pose.reach=decay(pose.reach,reach,9,dt);
      pose.look=decay(pose.look,look,7,dt);
      if (a?.type==='walk') return Math.hypot(pose.x-a.x,pose.z-a.z)<.025 && speed<.10;
      if (a?.type==='face') return Math.abs(deltaAngle(pose.yaw,a.angle))<.04;
      return false;
    }
    return {reset,tick};
  }

  window.SceneRig={project,motor};
})();
