/* A small authored, deterministic episode, not an inference client. All positions are
   in the room's coordinates. The renderer supplies the robot's animated hand socket. */
(() => {
  'use strict';
  const counter = [1.65, 1.52, 0.95], fridge = [5.7, 1.50, 0.84];
  const dockZ = 1.80, pi = Math.PI;
  const smooth = x => x * x * (3 - 2 * x);
  const deltaAngle = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
  const decay = (a, b, rate, dt) => a + (b - a) * -Math.expm1(-rate * dt);
  const idle = (duration, action, reach = 0, mode = 'idle') => ({type:'pose', duration, action, reach, mode});
  const walk = (x, z, action) => ({type:'walk', x, z, action});
  const shift = (x, z, action) => ({type:'walk', x, z, sideways:true, action});
  const face = (action, angle = pi) => ({type:'face', angle, action});
  const pass = (to, duration, action) => ({type:'pass', to, duration, action});
  const door = (to, duration, action) => ({type:'door', to, duration, action});

  function create(handFn) {
    const pose = {}, pos = [0, 0, 0], state = {pose, applePos:pos};
    let todo, motion, vx, vz;
    function copy(a) { for (let k = 0; k < 3; k++) pos[k] = a[k]; }
    function reset() {
      Object.assign(pose, {x:3.4, z:3.4, yaw:-0.28, gait:0, stride:0, reach:0, look:0, t:0, mode:'carry'});
      Object.assign(state, {door:0, appleAt:'hand', phase:'running', action:'Carrying the apple.'});
      vx = vz = 0;
      motion = null;
      copy(handFn(pose));
      todo = [
        idle(.85, state.action, 0, 'carry'),
        walk(counter[0], dockZ, 'Heading to the counter.'),
        face('Facing the counter.'),
        idle(.38, 'Reaching over the counter.', 1, 'reach'),
        pass('counter', .55, 'Leaving the apple on the counter.'),
        shift(counter[0] - .62, dockZ + .25, 'The fridge is still empty.')
      ];
      return state;
    }
    function rethink() {
      if (state.phase !== 'running' && state.phase !== 'failed') return false;
      state.phase = 'correcting';
      // Keep the current velocity, heading, reach, apple position and door. Cancel
      // only the old intention. In particular, a half-finished transfer starts
      // its recovery at the visible fruit, not at either of its two endpoints.
      motion = null;
      if (state.appleAt === 'counter') {
        state.action = 'Picking the apple back up.';
        todo = [
          walk(counter[0], dockZ, state.action),
          face(state.action),
          idle(.35, state.action, 1, 'reach'),
          pass('hand', .48, state.action)
        ];
      } else if (state.appleAt === 'transit') {
        state.action = 'Keeping hold of the apple.';
        todo = [pass('hand', .34, state.action)];
      } else {
        state.action = 'Taking the apple to the fridge.';
        todo = [];
      }
      todo.push(
        walk(fridge[0], dockZ, 'Carrying the apple to the fridge.'),
        face('Facing the fridge.'),
        door(1, .95, 'Opening the fridge.'),
        idle(.32, 'Reaching for the shelf.', 1, 'reach'),
        pass('fridge', .62, 'Putting the apple on the shelf.'),
        shift(fridge[0] - .56, dockZ + .22, 'The apple is on the shelf.'),
        idle(.38, 'The apple is on the shelf.'),
        // The open panel swings out to the right. Approach its inner face,
        // push it and let the closing momentum carry it home.
        walk(6.34, 1.93, 'Reaching for the open door.'),
        face('Reaching for the open door.', 2.13),
        idle(.26, 'Reaching for the open door.', 1, 'reach'),
        door(0, .95, 'Closing the fridge.')
      );
      return true;
    }
    function begin() {
      const a = todo.shift();
      if (!a) {
        // Completion is a world predicate, not an animation-complete flag.
        const satisfied = state.appleAt === 'fridge' && state.door === 0 &&
          pos.every((v, k) => Math.abs(v - fridge[k]) < 1e-5);
        state.phase = satisfied ? 'success' : 'failed';
        pose.mode = state.phase;
        state.action = satisfied ? 'The apple is in the fridge.' : 'The apple is on the counter, not in the fridge.';
        return;
      }
      motion = a;
      a.elapsed = 0;
      state.action = a.action;
      if (a.type === 'pass') {
        a.from = pos.slice();
        state.appleAt = 'transit';
      } else if (a.type === 'door') a.from = state.door;
    }
    function steer(angle, dt) {
      const d = deltaAngle(pose.yaw, angle);
      pose.yaw += Math.sign(d) * Math.min(Math.abs(d) * -Math.expm1(-8 * dt), 4.65 * dt);
    }
    function tick(dt) {
      pose.t += dt;
      if (!motion && (state.phase === 'running' || state.phase === 'correcting')) begin();
      const a = motion;
      let tx = 0, tz = 0, reach = 0, look = 0;
      if (a) {
        a.elapsed += dt;
        if (a.type === 'walk') {
          const dx = a.x - pose.x, dz = a.z - pose.z, dist = Math.hypot(dx, dz);
          if (dist > .016) {
            const angle = Math.atan2(dx, dz);
            steer(a.sideways ? pi : angle, dt);
            const alignment = a.sideways ? 1 : Math.max(0, Math.cos(deltaAngle(pose.yaw, angle)));
            const speed = Math.min(1.62, dist * 3.6) * (.12 + .88 * alignment);
            tx = speed * dx / dist; tz = speed * dz / dist;
          }
          pose.mode = state.appleAt === 'hand' ? 'carry' : 'walk';
          look = .12;
        } else if (a.type === 'face') {
          steer(a.angle, dt);
        } else if (a.type === 'pose') {
          pose.mode = a.mode;
          reach = a.reach;
        } else if (a.type === 'pass') {
          pose.mode = 'reach'; reach = 1; look = .4;
        } else if (a.type === 'door') {
          pose.mode = 'reach'; reach = a.to ? .30 : Math.max(0, 1 - a.elapsed / .76);
        }
      }
      vx = decay(vx, tx, 10, dt); vz = decay(vz, tz, 10, dt);
      pose.x += vx * dt; pose.z += vz * dt;
      const speed = Math.hypot(vx, vz);
      pose.stride = decay(pose.stride, Math.min(1, speed / 1.5), 9, dt);
      pose.gait += speed * dt * 5.6;
      pose.reach = decay(pose.reach, reach, 9, dt);
      pose.look = decay(pose.look, look, 7, dt);
      if (state.appleAt === 'hand') copy(handFn(pose));
      if (!a) return;
      if (a.type === 'walk') {
        if (Math.hypot(pose.x - a.x, pose.z - a.z) < .025 && speed < .10) motion = null;
      } else if (a.type === 'face') {
        if (Math.abs(deltaAngle(pose.yaw, a.angle)) < .04) motion = null;
      } else {
        const f = Math.min(1, a.elapsed / a.duration), u = smooth(f);
        if (a.type === 'door') {
          state.door = f === 1 ? a.to : a.from + (a.to - a.from) * u;
        } else if (a.type === 'pass') {
          const target = a.to === 'hand' ? handFn(pose) : a.to === 'fridge' ? fridge : counter;
          for (let k = 0; k < 3; k++) pos[k] = a.from[k] + (target[k] - a.from[k]) * u;
          pos[1] += .09 * Math.sin(u * pi);
          if (f === 1) { copy(target); state.appleAt = a.to; }
        }
        if (f === 1) motion = null;
      }
    }
    // No wall clock of its own. Both normal display refresh and a dropped frame
    // integrate the same continuous dynamics. Hidden tabs can freeze the caller.
    function step(seconds) {
      if (!Number.isFinite(seconds) || seconds <= 0) return state;
      let left = Math.min(seconds, 60);
      while (left > 1e-8) { const d = Math.min(left, 1 / 120); tick(d); left -= d; }
      return state;
    }
    reset();
    return {state, step, rethink, reset};
  }
  window.KitchenPolicy = {create};
})();
