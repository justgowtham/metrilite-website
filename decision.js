// Fixed decimal arithmetic. Preserve decimal boundaries such as 0.1 + 0.2 = 0.3.
const mlDecision=(()=>{
 const scale=10n**120n;
 function parse(value){
  const s=String(value).trim().replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)%16)).replace('٫','.').replace('−','-').replace(',','.');
  const m=/^([+-]?)(\d*\.?\d+|\d+\.)(?:e([+-]?\d+))?$/i.exec(s);
  if(!m||s.length>65||Math.abs(Number(m[3]||0))>50)throw Error('invalid');
  const [whole,frac='']=m[2].split('.');
  return (m[1]==='-'?-1n:1n)*BigInt(whole+frac)*10n**BigInt(120-frac.length+Number(m[3]||0));
 }
 function format(v){
  const a=v<0n?-v:v;
  return (v<0n?'-':'')+String(a/scale)+('.'+String(a%scale).padStart(120,'0')).replace(/0+$/,'').replace(/\.$/,'');
 }
 function evaluate({result,u,lower,upper,side,basis,rule}){
  const y=parse(result),value=parse(u),l=side==='upper'?null:parse(lower),h=side==='lower'?null:parse(upper);
  if(value<0n||l!==null&&h!==null&&l>=h)throw Error('invalid');
  if(basis==='relative'&&y===0n)throw Error('zero');
  const product=value*(y<0n?-y:y);
  if(basis==='relative'&&product%(100n*scale)!==0n)throw Error('invalid');
  const U=basis==='relative'?product/(100n*scale):value,w=rule==='simple'?0n:U;
  const L=l===null?null:l+w,H=h===null?null:h-w;
  const empty=L!==null&&H!==null&&L>H;
  const pass=(L===null||y>=L)&&(H===null||y<=H);
  const outside=(l!==null&&y+U<l)||(h!==null&&y-U>h);
  const verdict=pass?'pass':rule==='interval'&&!outside?'unclear':'fail';
  return {verdict,empty,w,U,y,L,H,l,h,low:y-U,high:y+U};
 }
 return {evaluate,format}
})();
if(typeof document!=='undefined')(()=>{
 const by=id=>document.getElementById(id),root=by('decisionForm'),out=by('decisionOut');
 const val=id=>by(id).value.trim(),fmt=mlDecision.format;
 const sector=globalThis.MLSector?.id||'';
 const samples={clinical:['5.9','.2','5','6','mmol/L'],chemical:['9.8','.3','8','10','mg/L'],food:['.48','.04','.2','.5','mg/kg'],mechanical:['10.018','.004','9.98','10.02','mm'],petroleum:['849','2','820','850','kg/m³'],microbiology:['29','2','10','30','min'],manufacturing:['24.94','.08','24.9','25','mm'],products:['99.8','.4','95','100','g']};
 let example=false,imported=false,rule='interval';
 const ids=['reading','expanded','lower','upper','measureUnit'];
 function line(label,value,cls=''){
  const p=document.createElement('div');p.className=cls;
  const a=document.createElement('span');a.textContent=label;p.append(a);
  if(value!==undefined){const b=document.createElement('bdi');b.dataset.local='';b.dir='ltr';b.textContent=value;p.append(b)}
  out.append(p);return p
 }
 function draw(){
  const side=val('side'),basis=val('basis'),unit=val('measureUnit');
  by('lowBox').hidden=side==='upper';by('highBox').hidden=side==='lower';
  by('unitBasis').textContent=basis==='relative'?'%':unit;
  by('exampleNote').hidden=!example;by('transferNote').hidden=!imported;
  out.replaceChildren();
  line('Decision',undefined,'result-label');
  line({interval:'Three outcomes',simple:'Simple acceptance',binary:'Binary guard band'}[rule]);
  if(['reading','expanded',...(side==='upper'?[]:['lower']),...(side==='lower'?[]:['upper'])].some(id=>!val(id))){
   line('Enter the result, U and limits.');return
  }
  try{
   const r=mlDecision.evaluate({result:val('reading'),u:val('expanded'),lower:val('lower'),upper:val('upper'),side,basis,rule});
   const range=(a,b)=>((a===null?'≤ '+fmt(b):b===null?'≥ '+fmt(a):'['+fmt(a)+', '+fmt(b)+']')+' '+unit).trim();
   line({pass:'Pass',fail:'Fail',unclear:'Inconclusive'}[r.verdict],undefined,'decisionVerdict decision-'+r.verdict);
   line('y ± U',range(r.low,r.high),'metric');
   line('U',fmt(r.U)+' '+unit,'metric');
   line('w',fmt(r.w)+' '+unit,'metric');
   if(r.empty)line('No acceptance interval');
   else line('Acceptance interval',range(r.L,r.H),'metric');
   if(r.verdict==='unclear')line('The interval crosses or touches a limit. Review the agreed rule.');
  }catch(e){line(e.message==='zero'?'Use absolute U at zero.':'Check numbers, U ≥ 0 and lower < upper.')}
 }
 for(const b of root.querySelectorAll('[data-rule]'))b.onclick=()=>{
  rule=b.dataset.rule;
  for(const t of root.querySelectorAll('[data-rule]')){t.classList.toggle('active',t===b);t.setAttribute('aria-pressed',String(t===b))}
  draw()
 };
 function set(values){ids.forEach((id,i)=>by(id).value=values[i]||'');by('basis').value='absolute';imported=false}
 by('demo').onclick=()=>{set(samples[sector]||samples.chemical);example=true;draw()};
 by('erase').onclick=()=>{set([]);example=false;draw()};
 root.addEventListener('input',e=>{if(['expanded','basis'].includes(e.target.id))imported=false;draw()});
 root.addEventListener('change',draw);
 if(location.hash==='#budget'){
  try{
   const key='ml.decision.transfer',r=JSON.parse(sessionStorage.getItem(key));sessionStorage.removeItem(key);
   if(r&&r.sector===sector&&Date.now()-r.time<120000&&Number.isFinite(r.u)&&r.u>0){
    by('expanded').value=String(r.u);by('basis').value=r.relative?'relative':'absolute';
    by('measureUnit').value=r.relative?'':r.unit;example=r.example;imported=true
   }
  }catch{}
  history.replaceState(null,'',location.pathname+location.search)
 }
 draw()
})();
