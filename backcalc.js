// Normalize instrument concentrations to mg/L. Numerically mL/g = L/kg.
function final74(readings,x){
 const {sample,volume,df,blank,purity,factor,water,unit,mode,scale}=x;
 if(![sample,volume,df,blank,purity,factor,water,unit,scale].every(Number.isFinite)||sample<=0||volume<=0||df<1||purity<=0||purity>100||factor<=0||water<0||water>=100||unit<=0||scale<=0)throw Error('range');
 const dry=mode==='dry'?1/(1-water/100):1;
 return readings.map(v=>{
  const net=v-blank,extract=net*unit*df*(purity/100)*factor,base=extract*volume/sample,answer=base*dry/scale;
  if(![net,extract,base,answer].every(Number.isFinite)||net!==0&&answer===0)throw Error('scale');
  return {v,net,extract,base,answer,dry}
 })
}
// Interface
(()=>{
 const $=id=>document.getElementById(id),out=$('outcome74'),input=$('read74'),sector=globalThis.MLSector?.id||'';
 const liquid=sector==='clinical',tabs=[...document.querySelectorAll('[data-tab74]')];
 let example=false;let mode=liquid?'liquid':'mass',cache={};
 const fmt=x=>String(+x.toFixed(3)||(x?+x.toPrecision(3):0));
 const names={mass:'By mass',liquid:'By volume',dry:'Dry weight'};
 const comma=()=>$('dec74').value==='comma';
 function num(id){
  const text=$(id).value.trim();
  if(!text||/[;\s]/.test(text)||(!comma()&&text.includes(',')))throw Error('input');
  const a=numericRows(text,comma());if(a.length!==1)throw Error('input');return a[0]
 }
 function row(label,value){
  const div=document.createElement('div'),a=document.createElement('span');a.textContent=label;div.append(a);
  if(value!==undefined){const b=document.createElement('bdi');b.dir='ltr';b.dataset.local='';b.textContent=value;div.append(b)}
  out.append(div)
 }
 const extra=['blank','purity','factor'];
 function render(){
  out.replaceChildren();$('list74').replaceChildren();$('batch74').hidden=true;$('work74').textContent='';
  const vol=mode==='liquid',sampleUnit=vol?'mL':'g';
  const outUnit=$('scale74').selectedOptions[0].textContent;
  $('waterBox').hidden=mode!=='dry';
  for(const id of extra)$(id+'Box').hidden=!$(id+'On').checked;
  $('formula74').textContent='C₀ = (C − B) × u × DF × (P/100) × f    ·    R = C₀ × V / '+(vol?'Vₛ':'m')+(mode==='dry'?' × 100/(100 − M)':'')+' / q';
  row(names[mode]);
  if(example)row('Illustrative example · verify before use');
  const active=extra.filter(id=>$(id+'On').checked);
  if(active.length)row('Corrections',active.map(id=>({blank:'B',purity:'P',factor:'f'})[id]).join(' · '));
  if(!input.value.trim()){row('Paste instrument concentrations');return}
  try{
   const readings=numericRows(input.value,comma());
   const x={mode,unit:+$('in74').value,scale:+$('scale74').value,sample:num('sample74'),volume:num('volume74'),df:num('df74'),water:mode==='dry'?num('water74'):0,blank:$('blankOn').checked?num('blank74'):0,purity:$('purityOn').checked?num('purity74'):100,factor:$('factorOn').checked?num('factor74'):1};
   const data=final74(readings,x);
   const selected=$('case74').valueAsNumber;
   const i=Number.isInteger(selected)&&selected>=1&&selected<=data.length?selected-1:0,r=data[i];
   $('case74').max=data.length;$('rowBox').hidden=data.length===1;
   if(data.length>1&&i+1!==selected)throw Error('row');
   const idx=i;
   if(data.length>1)row('n',data.length+'   ·   #'+(idx+1));
   row('Final result',fmt(r.answer)+' '+outUnit);out.lastChild.className='headline74';
   row('C − B',fmt(r.net)+' '+$('in74').selectedOptions[0].textContent);
   row('C₀',fmt(r.extract)+' mg/L');
   if(mode==='dry')row('By mass',fmt(r.base/x.scale)+' '+outUnit);
   if(r.answer<0)row('Negative after blank subtraction. Check the method.');
   $('work74').textContent='C₀ = ('+r.v+' − '+x.blank+') × '+x.unit+' × '+x.df+' × ('+x.purity+'/100) × '+x.factor+' ≈ '+fmt(r.extract)+' mg/L\nR ≈ '+fmt(r.extract)+' × '+x.volume+' mL / '+x.sample+' '+sampleUnit+(mode==='dry'?' × 100/(100 − '+x.water+')':'')+' / '+x.scale+' ≈ '+fmt(r.answer)+' '+outUnit;
   if(data.length>1){
    $('batch74').hidden=false;$('col74').textContent='R · '+outUnit;
    const frag=document.createDocumentFragment();
    data.forEach((r,j)=>{const tr=document.createElement('tr');for(const v of [j+1,r.v,fmt(r.answer)]){const td=document.createElement('td');td.textContent=v;tr.append(td)}frag.append(tr)});
    $('list74').append(frag)
   }
  }catch(e){
   row('Check input');$('rowBox').hidden=e.message!=='row';
   if(e.message==='row')row('Reading','1 … '+$('case74').max);
   else {
    row('DF','≥ 1');row(mode==='liquid'?'Vₛ · V':'m · V','> 0');
    if(mode==='dry')row('M','0 ≤ M < 100%');
    if($('purityOn').checked)row('P','0 < P ≤ 100%');
    if($('factorOn').checked)row('f','> 0')
   }
  }
 }
 function change(m){
  cache[mode]=$('sample74').value;if(mode!=='liquid'&&m!=='liquid')cache[m]=cache[mode];mode=m;
  $('sample74').value=cache[m]??'';
  const v=mode==='liquid';
  $('sampleLabel').textContent=v?'Sample volume':'Sample mass';
  $('sampleUnit').textContent=v?'mL':'g';
  $('sample74').dataset.help=v?'Original sample volume before dilution, in mL.':'Original sample mass in grams, before extraction.';
  [...$('scale74').options].forEach((o,i)=>o.textContent=['mg','µg','ng'][i]+(v?'/L':'/kg'));
  tabs.forEach(t=>{t.hidden=liquid&&t.dataset.tab74!=='liquid';const on=t.dataset.tab74===m;t.classList.toggle('active',on);t.setAttribute('aria-pressed',String(on))});render()
 }
 tabs.forEach(t=>t.onclick=()=>change(t.dataset.tab74));
 function reset(demo){
  example=demo;cache={};for(const id of extra){$(id+'On').checked=false;$(id+'74').value=''}
  $('case74').value='1';$('df74').value='1';$('in74').value=$('scale74').value='1';
  const c=({food:0.12,products:1.4,petroleum:0.64,clinical:2.4,chemical:0.25})[sector]||0.25;
  input.value=demo?String(c).replace('.',comma()?',':'.'):'';
  $('sample74').value=demo?(mode==='liquid'?'2':'5'):'';
  $('volume74').value=demo?(mode==='liquid'?'10':'50'):'';
  $('water74').value=demo?'20':'';
  if(demo&&mode!=='liquid')$('df74').value='2';
  render()
 }
 $('demo74').onclick=()=>reset(true);$('reset74').onclick=()=>reset(false);
 $('fields74').oninput=e=>{if(e.target===input)$('case74').value='1';render()};
 $('fields74').onchange=render;change(mode)
})();
