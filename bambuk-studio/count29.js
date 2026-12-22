// Vertical installation. Use integral units of 0.0001 cm so dividing a
// three-decimal centre layout in half never changes a ceiling at a joint.
function count29(input) {
 const unit=10000;
 const absent=x=>x==null||String(x).trim()==='';
 function size(x) {
  const v=String(x??'').trim().replace(',','.');
  if(!/^(?:\d+(?:\.\d{0,4})?|\.\d{1,4})$/.test(v))return null;
  const n=Math.round(Number(v)*unit);
  return n<=100000*unit?n:null;
 }
 const wall=size(input.wall),height=size(input.height);
 if(!wall)return {error:'wall'};
 if(!height)return {error:'height'};
 let center=size(input.center),left=size(input.left),right=size(input.right);
 if(input.sides){
  if(left===null)return {error:'left'};
  if(right===null)return {error:'right'};
  center=wall-left-right;
  if(center<0)return {error:'sides'};
 }else{
  if(center===null)return {error:'center'};
  if(center>wall)return {error:'wide'};
  if(absent(input.left))left=(wall-center)/2;
  if(left===null || left>wall-center)return {error:'left'};
  right=wall-center-left;
 }
 const result={wall:wall/unit,height:height/unit,center:center/unit,left:left/unit,right:right/unit};
 const pw=size(input.pw),ph=size(input.ph),sw=size(input.sw),sh=size(input.sh);
 const valid=x=>x>=unit/10;
 const panelError=center&&(!valid(pw)?'pw':!valid(ph)?'ph':'');
 const slatError=(left+right)&&(!valid(sw)?'sw':!valid(sh)?'sh':'');
 if(panelError||slatError)result.error=panelError||slatError;
 if(!panelError){
  result.panelRows=center?Math.ceil(height/ph):0;
  result.panelCols=center?Math.ceil(center/pw):0;
  result.panels=result.panelRows*result.panelCols;
 }
 if(!slatError){
  result.slatRows=left+right?Math.ceil(height/sh):0;
  result.leftCount=left?Math.ceil(left/sw)*result.slatRows:0;
  result.rightCount=right?Math.ceil(right/sw)*result.slatRows:0;
  result.slats=input.reuse && left+right?Math.ceil((left+right)/sw)*result.slatRows:result.leftCount+result.rightCount;
  result.saved=result.leftCount+result.rightCount-result.slats;
 }
 return result;
}
