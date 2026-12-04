/* Candidate actions for the circulation desk. */
(() => {
  'use strict';
  const labels={read:'Read the hold request',browse:'Search the returns cart',titles:'Check the book titles',
    inspect:'Inspect the barcode',setAside:'Set the book aside',checkBand:'Check the pickup band'};
  const policy=window.ActionDistribution.catalog(labels,'Wrong hold'), {add}=policy;
  const selection=['guide.pick','atlas.pick','titles'];
  add('read',labels.read,'Hold request',['read','browse','titles'],57,72);
  add('browse',labels.browse,'Returns cart',['browse','titles','read'],60,77);
  add('titles',labels.titles,'Returns cart',['titles','guide.pick','atlas.pick'],57,68,.67);
  for(const book of ['guide','atlas']){
    const key=verb=>book+'.'+verb, guide=book==='guide';
    const n=guide?'red guide':'blue atlas',short=guide?'guide':'atlas';
    add(key('pick'),'Pick up the '+n,'Returns cart',selection,guide?77:85,guide?87:94,.74);
    add(key('toScan'),'Take '+short+' to scanner','To the scanner',[key('toScan'),'inspect','read'],69,85);
    add(key('scan'),'Scan the '+n,'Scanner',[key('scan'),'inspect','read'],77,91);
    add(key('liftScanned'),'Lift the scanned '+short,'Scanner',['inspect',key('liftScanned'),'setAside'],70,85);
    add(key('toBind'),'Carry '+short+' to binding mat','To the binding mat',[key('toBind'),'inspect','setAside'],72,88);
    add(key('band'),'Band the '+n,'Binding mat',[key('band'),'checkBand','read'],78,92);
    add(key('liftBanded'),'Lift the banded '+short,'Binding mat',['checkBand',key('liftBanded'),'read'],71,85);
    add(key('toPickup'),'Deliver the '+n,'To the pickup trolley',[key('toPickup'),'checkBand','read'],76,90);
    add(key('verify'),'Verify the '+short+' hold','Pickup trolley',[key('verify'),'titles','inspect'],72,87,.58);
  }
  add('undo.toBind','Take guide back to binding','Back to the binding mat',['guide.toPickup','undo.toBind','checkBand'],80,92);
  add('undo.unband','Remove the guide’s band','Binding mat',['guide.band','undo.unband','checkBand'],83,94);
  add('undo.toScan','Take guide back to scanner','Back to the scanner',['guide.toBind','undo.toScan','inspect'],78,90);
  add('undo.void','Void the red guide hold','Scanner',['guide.scan','undo.void','inspect'],84,95);
  add('undo.return','Reshelve the red guide','Back to the returns cart',['guide.toScan','undo.return','titles'],77,91);
  window.LibraryPolicy=policy;
})();
