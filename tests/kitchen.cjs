// Run with Node.js; the site itself has no build or runtime dependency on Node.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const env = vm.createContext({window: {}});
for (const asset of ['kitchen-room.js', 'kitchen-actor.js', 'kitchen-policy.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', asset), 'utf8'), env);
}
const {KitchenActor, KitchenPolicy} = env.window;
const make = () => KitchenPolicy.create(KitchenActor.hand);
const position = s => [s.pose.x, s.pose.z, s.pose.yaw, s.pose.reach, ...s.applePos, s.door];
const seen = new Set();
for (const hz of [30, 60, 120]) {
  for (let k = 0; k <= 50; k++) {
    const w = make(), s = w.state;
    const dt = 1 / hz;
    for (let i = 0; i < Math.round(k * .20 * hz); i++) w.step(dt);
    seen.add(s.phase + '/' + s.appleAt);
    const before = position(s);
    assert.equal(w.rethink(), true);
    assert.deepEqual(position(s), before, 'Changing the plan must not reset the physical state');
    assert.equal(w.rethink(), false, 'Repeated input must not restart recovery');
    let deposited = false;
    for (let i = 0; s.phase === 'correcting' && i < 25 * hz; i++) {
      w.step(dt);
      if (!deposited && s.appleAt === 'fridge') {
        assert.equal(s.door, 1, 'The apple must pass through an open door');
        deposited = true;
      }
    }
    assert(deposited);
    assert.deepEqual([s.phase, s.appleAt, s.door], ['success', 'fridge', 0]);
    assert.deepEqual(Array.from(s.applePos), [5.7, 1.50, .84]);
    w.reset();
    assert.deepEqual([s.phase, s.appleAt, s.door], ['running', 'hand', 0]);
  }
}
for (const checkpoint of ['running/hand', 'running/transit', 'running/counter', 'failed/counter']) {
  assert(seen.has(checkpoint), 'Missing intervention case: ' + checkpoint);
}
console.log('Kitchen: 153 intervention and recovery checks passed.');
