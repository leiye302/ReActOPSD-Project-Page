/* Illustrative alternatives for the two workshops. A profile describes a real
   command selected by the episode; its alternatives do not drive the robot. */
(() => {
  'use strict';
  const {catalog}=window.ActionDistribution;
  const glass=catalog({
    care:'Read the fern care card', controls:'Find the irrigation controls',
    shadeLine:'Select the shade line',soil:'Check soil moisture',grip:'Check the pot grip'
  },'Ferns in direct sun');
  const g=glass.add;
  g('care','Read the fern care card','Nursery',['care','controls','soil'],58,74);
  g('controls','Find the irrigation controls','Irrigation controls',['controls','care','soil'],65,79);
  g('line.sun','Select the sun line','Irrigation controls',['line.sun','shadeLine','care'],79,91,.72);
  for(const plant of ['lace','sword']){
    const n=plant+' fern';
    const recover=plant+'.recover',steady=plant+'.steady';
    g(recover,'Lift '+n+' off the sun bench','Sunny bench',[recover,plant+'.sun.water','care'],81,93);
    g(steady,'Steady the '+n,'In the gripper',[steady,'grip',plant+'.shade.carry'],71,85);
    for(const dest of ['sun','shade']){
      const k=plant+'.'+dest+'.',opp=plant+'.'+(dest==='sun'?'shade':'sun')+'.';
      const bench=dest==='sun'?'Sunny bench':'Shaded bench',place=dest==='sun'?'in sunlight':'in the shade';
      g(k+'pick','Lift '+n+' for the '+(dest==='sun'?'sun':'shade')+' bench','Nursery',[k+'pick',opp+'pick','care'],73,87,.72);
      g(k+'carry','Carry '+n+' into '+(dest==='sun'?'sunlight':'the shade'),bench,[k+'carry',opp+'carry','grip'],74,90,.72);
      g(k+'set','Set '+n+' '+place,bench,[k+'set',opp+'carry','grip'],79,92);
      g(k+'valve','Open valve for '+n,bench,[k+'valve','soil','care'],69,86);
      g(k+'water','Water '+n+' '+place,bench,[k+'water','soil',opp+'carry'],78,92);
    }
  }
  g('check.sun','Check ferns on the sun bench','Sunny bench',['check.sun','lace.recover','care'],69,85);
  g('check.shade','Check ferns in the shade','Shaded bench',['check.shade','soil','care'],76,91);

  const press=catalog({
    ticket:'Read the print order',checkInk:'Compare ink with the order',checkPaper:'Check the paper edge',
    proof:'Inspect the proof'
  },'Wrong edition');
  const p=press.add;
  p('ticket','Read the print order','Job ticket',['ticket','checkInk','checkPaper'],57,73);
  for(const ink of ['coral','blue']){
    const k=ink+'.',opp=(ink==='coral'?'blue':'coral')+'.';
    p(k+'well','Check the '+ink+' ink well','Ink bench',[k+'well',opp+'well','ticket'],64,80,.71);
    p(k+'swatch','Reach for the '+ink+' swatch','Ink bench',[k+'swatch',opp+'swatch','checkInk'],69,84,.72);
    p(k+'ink','Load the roller with '+ink,'Ink bench',[k+'ink',opp+'ink','checkInk'],78,92,.74);
    p(k+'align','Align paper for the '+ink+' print','Press bed',[k+'align','checkPaper','checkInk'],71,85);
    p(k+'pull','Pull a '+ink+' impression','Letterpress',[k+'pull','release','checkInk'],79,93);
    p(k+'lift','Lift the '+ink+' proof','Press bed',[k+'lift','proof','checkPaper'],72,87);
    p(k+'rack','Hang the '+ink+' proof','Drying rack',[k+'rack','proof',ink==='coral'?'recycle':'ticket'],75,90);
    p(k+'check','Check the '+ink+' edition','Drying rack',[k+'check','ticket','proof'],72,88);
  }
  p('stock','Pick up a fresh sheet','Paper stack',['stock','checkPaper','ticket'],69,84);
  p('feed','Feed a clean sheet','Press bed',['feed','checkPaper','checkInk'],73,86);
  p('preserve','Keep the blank on the press','Press bed',['preserve','checkPaper','feed'],76,89);
  p('steady','Steady the sheet','In the gripper',['steady','checkPaper','proof'],74,87);
  p('release','Release the press carriage','Letterpress',['coral.pull','release','proof'],82,94);
  p('collect','Retrieve the coral misprint','Misprint recovery',['coral.rack','collect','proof'],79,92);
  p('recycle','Recycle the coral misprint','Recycling tray',['coral.rack','recycle','proof'],80,94);
  p('wash','Wash coral ink off the roller','Letterpress',['coral.ink','wash','checkInk'],80,93);

  window.GlasshousePolicy=glass;
  window.PrintPolicy=press;
})();
