/* Rigid door geometry in room coordinates, shared by the painter and motion planner. */
(() => {
  'use strict';
  const hingeX=6.63, hingeZ=1.195, width=1.73, thickness=.087, top=2.99, bottom=.145;
  const swing=.78*Math.PI, sensor=Object.freeze({x:4.28,z:1.94}), shelf={x:5.7,z:1.80};
  function geometry(open) {
    const angle=Math.max(0,Math.min(1,open))*swing;
    const co=Math.cos(angle), si=Math.sin(angle);
    // u: distance from hinge to handle; v: thickness, measured toward exterior.
    const point=(u,y,v=0)=>[hingeX-u*co+v*si,y,hingeZ+u*si+v*co];
    return {angle,hingeX,hingeZ,width,thickness,top,bottom,point};
  }
  function clearance(open,x,z) {
    const a=Math.max(0,Math.min(1,open))*swing, dx=x-hingeX, dz=z-hingeZ;
    const u=-dx*Math.cos(a)+dz*Math.sin(a), v=dx*Math.sin(a)+dz*Math.cos(a);
    return Math.hypot(Math.max(-u,0,u-width),Math.max(-v,0,v-thickness));
  }
  function inFront(open,x,z) {
    const a=Math.max(0,Math.min(1,open))*swing, si=Math.sin(a), co=Math.cos(a);
    // Camera rays of the room's axonometric projection travel toward (+43,+89)
    // in the ground plane. Order by sides of the *moving* panel, not global z.
    const v=(x-hingeX)*si+(z-hingeZ)*co;
    return (v-thickness/2)*(43*si+89*co)>=0;
  }
  const walk=(p,action)=>({type:'walk',x:p.x,z:p.z,action});
  const face=(angle,action)=>({type:'face',angle,action});
  function operate(to) {
    const action=to?'Opening the fridge.':'Closing the fridge.';
    // The hands-free sensor is left of the entire swept sector. The robot must
    // *finish* walking here before the powered door starts, even with full hands.
    return [
      walk(sensor,to?'Stepping onto the door sensor.':'Stepping clear of the door.'),
      face(2.34,action),
      {type:'door',to,duration:1.16,action,reach:0}
    ];
  }
  function open() {
    return [...operate(1),walk(shelf,'Moving to the open shelf.'),face(Math.PI,'Facing the shelf.')];
  }
  const close=()=>operate(0);
  window.KitchenDoor={geometry,clearance,inFront,sensor,open,close};
})();
