/* An articulated kitchen helper. Geometry, materials and animation are drawn locally. */
(() => {
  'use strict';
  const TAU = 2 * Math.PI;
  const viewYaw = Math.atan2(43, 89);
  const project = a => window.KitchenRoom.project(a[0], a[1], a[2]);
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  function point(p, side, height, forward, yaw = p.yaw) {
    const co = Math.cos(yaw), si = Math.sin(yaw);
    return [p.x + side * co + forward * si, height, p.z - side * si + forward * co];
  }
  function lift(p) {
    return p.stride * (.018 - .025 * Math.cos(2 * p.gait)) + .007 * Math.sin(p.t * 2.45);
  }
  function hand(p) {
    const r = p.reach, b = lift(p) * (1 - r);
    return point(p, .07 - .035 * r, 1.21 + .29 * r + b, .34 + .36 * r);
  }
  function oval(c, x, y, a, b, fill, angle = 0) {
    c.beginPath(); c.ellipse(x, y, a, b, angle, 0, TAU);
    c.fillStyle = fill; c.fill();
  }
  function grad(c, x1, y1, x2, y2, colors) {
    const g = c.createLinearGradient(x1, y1, x2, y2);
    for (const [n, col] of colors) g.addColorStop(n, col);
    return g;
  }
  const ivory = [[0, '#fffcef'], [.27, '#f2f3e9'], [.68, '#d6dfd7'], [1, '#8a9b9a']];
  const cobalt = [[0, '#78c5ff'], [.27, '#358be9'], [.7, '#1758ac'], [1, '#10396f']];
  const alloy = [[0, '#a5b6b8'], [.32, '#71868a'], [.73, '#45585f'], [1, '#34474f']];
  function stroke(c, a, b, w, fill) {
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]);
    c.lineWidth = w; c.strokeStyle = fill; c.stroke();
  }
  function link(c, a, b, width, colors) {
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    let ux = -dy / len, uy = dx / len;
    if (ux + uy > 0) { ux *= -1; uy *= -1; }
    const r = width / 2;
    stroke(c, a, b, width, grad(c, a[0] + r * ux, a[1] + r * uy, a[0] - r * ux, a[1] - r * uy, colors));
  }
  function arcJoint(c, [x, y], r) {
    oval(c, x, y, r, r * .92, '#3e535d');
    oval(c, x - r * .14, y - r * .14, r * .77, r * .71, '#778c94');
  }
  function shadow(c, [x, y], rx, ry, opacity) {
    c.save(); c.translate(x, y); c.scale(rx, ry);
    const soft = c.createRadialGradient(0, 0, .04, 0, 0, 1);
    soft.addColorStop(0, 'rgba(52, 48, 40,' + opacity + ')');
    soft.addColorStop(.6, 'rgba(60, 58, 49,' + (opacity * .45) + ')');
    soft.addColorStop(1, 'rgba(61, 58, 49, 0)');
    oval(c, 0, 0, 1, 1, soft); c.restore();
  }
  // Cylindrical decals wrap around the shell and disappear behind the silhouette.
  function mark(c, p, yaw, h, halfH, width, deep, mid, span, color) {
    const edge = a => Math.cos(yaw + a - viewYaw);
    const section = (a, y) => project(point(p, width * Math.sin(a), h + y, deep * Math.cos(a), yaw));
    const upper = [], lower = [];
    let lastA = mid - span, lastVis = edge(lastA) >= 0;
    function add(a) {
      const u = Math.abs((a - mid) / span);
      const radius = halfH * (.3 + .7 * Math.sqrt(Math.max(0, 1 - u ** 8)));
      upper.push(section(a, radius)); lower.push(section(a, -radius));
    }
    if (lastVis) add(lastA);
    for (let j = 1; j <= 24; j++) {
      const a = mid - span + 2 * span * j / 24, vis = edge(a) >= 0;
      if (vis !== lastVis) {
        const e = edge(lastA), next = edge(a);
        add(lastA + (a - lastA) * e / (e - next));
      }
      if (vis) add(a);
      lastA = a; lastVis = vis;
    }
    if (upper.length < 2) return;
    c.beginPath(); c.moveTo(...upper[0]);
    for (let j = 1; j < upper.length; j++) c.lineTo(...upper[j]);
    for (let j = lower.length - 1; j >= 0; j--) c.lineTo(...lower[j]);
    c.closePath(); c.fillStyle = color; c.fill();
  }
  function step(p, side) {
    const phase = p.gait + (side < 0 ? Math.PI : 0);
    return {
      fore: .225 * Math.sin(phase) * p.stride,
      up: .15 * Math.max(0, Math.cos(phase)) ** 1.45 * p.stride
    };
  }
  function leg(c, p, side) {
    const {fore, up} = step(p, side);
    const knee = project(point(p, side * .156, .43 + up * .68, fore * .46 + .07));
    const hip = project(point(p, side * .14, .80 + lift(p), -.005));
    const ankle = project(point(p, side * .158, .163 + up, fore - .025));
    link(c, hip, knee, 12, alloy); arcJoint(c, knee, 6.6);
    link(c, knee, ankle, 12, ivory);
    const back = project(point(p, side * .158, .112 + up, fore - .073));
    const toe = project(point(p, side * .158, .114 + up, fore + .106));
    link(c, [back[0], back[1] + 2.8], [toe[0], toe[1] + 2.8], 13.5, alloy);
    link(c, back, toe, 14.3, cobalt);
    link(c, [back[0],back[1] - .9], [toe[0],toe[1] - .9], 11.9, ivory);
  }
  function body(c, p) {
    const b = lift(p), [x, y] = project(point(p, 0, 1.1 + b, 0));
    // An elastic waist seated in a cobalt motor cover, cream porcelain breastplate.
    oval(c, x, y + 18.3, 17.7, 9.2, grad(c, x - 18, y, x + 18, y + 6, alloy));
    c.beginPath(); c.moveTo(x - 20.7, y - 14);
    c.bezierCurveTo(x - 16, y - 22, x + 13, y - 22, x + 20.7, y - 13);
    c.bezierCurveTo(x + 23.5, y - 5, x + 18.4, y + 14.5, x + 12.5, y + 17.5);
    c.bezierCurveTo(x + 5, y + 22, x - 9, y + 20.5, x - 14, y + 17);
    c.bezierCurveTo(x - 19.5, y + 13.8, x - 23.2, y - 5.5, x - 20.7, y - 14);
    c.fillStyle = grad(c, x - 21, y - 16, x + 18, y + 19, cobalt); c.fill();
    c.beginPath(); c.moveTo(x - 20, y - 10);
    c.bezierCurveTo(x - 22, y - 20, x - 12, y - 24.5, x, y - 24.5);
    c.bezierCurveTo(x + 16, y - 24, x + 22.5, y - 20, x + 21.2, y - 11);
    c.quadraticCurveTo(x + 20.3, y - 1, x + 14.6, y + 3.3);
    c.bezierCurveTo(x + 7, y + 8.6, x - 5, y + 8.8, x - 14.5, y + 3.2);
    c.quadraticCurveTo(x - 19.2, y, x - 20, y - 10);
    c.fillStyle = grad(c, x - 21, y - 25, x + 18, y + 5, ivory); c.fill();
    mark(c, p, p.yaw, 1.22 + b, .019, .199, .178, Math.PI, .51, '#81979c');
    mark(c, p, p.yaw, 1.27 + b, .014, .199, .178, Math.PI, .42, '#81979c');
    mark(c, p, p.yaw, 1.24 + b, .024, .199, .18, 0, .17, '#2279ce');
  }
  function arm(c, p, side) {
    const r = p.reach, b = lift(p);
    const shoulder = project(point(p, side * .226, 1.315 + b, -.005));
    // Near the shelf the elbows unfold while the hands converge around the apple.
    const swing = Math.sin(p.gait) * p.stride * (1-r);
    const supporting = side === 1 || p.mode === 'carry' || p.mode === 'reach';
    const sf = supporting ? .16 + r * .20 : .018 - .11 * swing + .33 * r;
    const sh = supporting ? .99 + r * .11 : .985 + .13 * r;
    const elbow = project(point(p, side * (.272 - .025 * r), sh + b, sf));
    const distal = supporting
      ? point(p, (side === 1 ? .16 : -.09) * (1 - .18 * r), 1.16 + .285 * r + b * (1 - r), .315 + r * .34)
      : point(p, side * (.25 - .15 * r), .90 + r * .51 + b, .12 - .18 * swing + .53 * r);
    const wrist = project(distal);
    arcJoint(c, shoulder, 7); link(c, shoulder, elbow, 9, ivory);
    arcJoint(c, elbow, 5.1);
    link(c, elbow, wrist, 8.3, cobalt);
    oval(c, wrist[0], wrist[1] + 1, 5.0, 4.2, '#466174');
    oval(c, wrist[0] - .8, wrist[1], 4.5, 3.9, '#f4f4de');
  }
  function head(c, p) {
    const b = lift(p), yaw = p.yaw + clamp(p.look || 0, -1, 1) * .23;
    const [x, y] = project(point(p, 0, 1.71 + b, .012, yaw));
    oval(c, x, y + 20, 10.2, 4.4, '#506267');
    const side = Math.sin(viewYaw - yaw) >= 0 ? 1 : -1;
    const pod = sign => {
      const [ex, ey] = project(point(p, sign * .299, 1.707 + b, 0, yaw));
      oval(c, ex, ey + .6, 6.6, 8.2, '#6f8e9a');
      oval(c, ex + .25, ey, 5.6, 7.4, grad(c, ex - 4, ey - 7, ex + 5, ey + 7, cobalt));
      oval(c, ex - .5, ey, 2.1, 3.1, '#b4d5e5');
    };
    pod(-side);
    c.beginPath(); c.moveTo(x - 32, y - 2);
    c.bezierCurveTo(x - 32.7, y - 17.5, x - 23.3, y - 24.8, x - 2, y - 25.1);
    c.bezierCurveTo(x + 21, y - 25.8, x + 31.8, y - 19.3, x + 32.2, y - 5.1);
    c.bezierCurveTo(x + 33.6, y + 11, x + 26.1, y + 18.5, x + 15.9, y + 20.3);
    c.bezierCurveTo(x + 6, y + 23.5, x - 9.2, y + 22.7, x - 17.6, y + 20.3);
    c.bezierCurveTo(x - 28, y + 17.6, x - 32.6, y + 12.8, x - 32, y - 2);
    c.fillStyle = grad(c, x - 27, y - 26, x + 26, y + 20, ivory); c.fill();
    // One continuous wraparound faceplate, with a real back when it turns away.
    mark(c, p, yaw, 1.743 + b, .124, .319, .29, 0, 1.40, '#adbab8');
    mark(c, p, yaw, 1.743 + b, .105, .316, .292, 0, 1.37,
      grad(c, x - 12, y - 12, x + 12, y + 16, [[0,'#475c68'],[.4,'#253944'],[1,'#132733']]));
    mark(c, p, yaw, 1.812 + b, .006, .315, .293, -.22, .94, '#648391');
    const blink = Math.abs((p.t % 4.7) - 4.55);
    const eyelid = .015 + .029 * clamp(blink / .10, 0, 1);
    for (const dir of [-1, 1]) {
      mark(c, p, yaw, 1.75 + b, eyelid, .317, .299, dir * .38, .061, '#a7f5ef');
    }
    for (let j = 0; j < 3; j++)
      mark(c, p, yaw, 1.72 + .042*j + b, .009, .318, .282, Math.PI, .36 - j * .048, '#93a6a8');
    const visiblePod = clamp((Math.abs(Math.sin(yaw - viewYaw)) - .22) / .24, 0, 1);
    if (visiblePod) {
      c.save(); c.globalAlpha *= visiblePod; pod(side); c.restore();
    }
  }
  function draw(c, p) {
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    const near = Math.sin(viewYaw - p.yaw) >= 0 ? 1 : -1;
    const floor = project(point(p, 0, 0, 0));
    shadow(c, [floor[0] + 2, floor[1] + 1], 34, 11, .29);
    for (const s of [-1, 1]) {
      const f = step(p, s);
      shadow(c, project(point(p, s * .158, .002, f.fore)), 12, 4.3, .29 - f.up);
    }
    leg(c, p, -near); leg(c, p, near);
    arm(c, p, -near); body(c, p); arm(c, p, near); head(c, p);
    c.restore();
  }
  function apple(c, pos) {
    const [x, y] = project(pos);
    c.save(); c.translate(x, y);
    c.beginPath(); c.moveTo(.1, -9.4);
    c.bezierCurveTo(-4, -12.3, -12.1, -11.9, -13.3, -4.0);
    c.bezierCurveTo(-15.2, 4, -8.1, 13.3, -3.2, 13);
    c.quadraticCurveTo(.4, 11.7, 3, 12.7);
    c.bezierCurveTo(9.8, 14, 15, 2.2, 13.4, -4.7);
    c.bezierCurveTo(12.1, -11.5, 4.8, -13.4, .1, -9.4);
    const skin = c.createRadialGradient(-5,-5,.4,1,2,16);
    skin.addColorStop(0, '#ff9772'); skin.addColorStop(.34,'#f36245');
    skin.addColorStop(.77,'#ce3f31'); skin.addColorStop(1,'#9e332e');
    c.fillStyle = skin; c.fill();
    oval(c, -5.7, -5.2, 2.2, 3.8, 'rgba(255,220,171,.78)', .62);
    c.beginPath(); c.moveTo(.25,-8.8); c.quadraticCurveTo(1,-13.8,3.2,-16.1);
    c.lineCap='round'; c.lineWidth=1.7; c.strokeStyle='#624730'; c.stroke();
    c.beginPath(); c.moveTo(1.8,-12.7); c.quadraticCurveTo(2.9,-19.3,10.2,-18.5);
    c.quadraticCurveTo(8.7,-12,1.8,-12.7); c.fillStyle='#66894c'; c.fill(); c.restore();
  }
  window.KitchenActor = { draw, hand, apple };
})();
