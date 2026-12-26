(()=>{
const $=id=>document.getElementById(id),{devices,calculate,factors}=Volumes;
const val=k=>$(k).value,num=k=>$(k).valueAsNumber,f=n=>String(Number(n.toPrecision(10))),dev=()=>devices[val('device')];
const tr=s=>globalThis.mlText?.(s)||s;
let demo=false,edited=false,last=null,previousUnit,previousMass,previousDecimal='dot';
function transform(which,ratio,from){
 const comma=from==='comma',newComma=val('decimal')==='comma';
 const sep=comma?/([;\s]+)/:/([,;\s]+)/;
 return val('raw').split('\n').map(line=>{
 let col=0;
 return line.split(sep).map((part,i)=>{
 if(!part)return '';
 if(i%2)return newComma&&!comma?part.replaceAll(',',';'):part;
 const target=val('mode')==='series'&&col===0;col++;
 if(which==='unit'&&!target||which==='mass'&&target)return part;
 const str=comma?part.replace(',','.'):part;
 if(!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(str)||!Number.isFinite(+str))return part;
 if(which==='decimal')return newComma?str.replace('.',','):str;
 const adjusted=String(Number((Number(str)*ratio).toPrecision(15)));
 return newComma?adjusted.replace('.',','):adjusted
 }).join('')
 }).join('\n')
}
function node(parent,t,text,cls){
 const a=document.createElement(t);if(text!=null)a.textContent=text;if(cls)a.className=cls;parent.append(a);return a
}

const patterns={net:'m₁   m₂   m₃   …',pair:'m₀   m₁',series:'Vₛ   m₁   m₂   …',cumulative:'m₀   m₁   m₂   …'};
const hints={net:'Paste one mass per reading in a row or column.',pair:'One row per reading. Enter empty mass then filled mass.',series:'One row per volume. Start with the test volume, then paste the net masses.',cumulative:'Start with the initial balance reading, followed by successive totals.'};
const unitRatio=()=>val('unit')==='mL'?1000:1;
const options=(el,arr)=>{el.replaceChildren(...arr.map(a=>new Option(tr(String(a)),a)))};
function config(){
 return {device:val('device'),nom:num('nom'),unit:val('unit'),grade:val('grade'),step:+val('step'),target:num('target'),mass:val('mass'),mode:val('mode'),comma:val('decimal')==='comma',raw:val('raw'),tw:num('tw'),ta:num('ta'),h:num('h'),p:num('p'),ref:+val('ref'),evap:num('evap'),gamma:num('gamma')}
}
function sync(){
 const d=dev(),u=unitRatio(),c=config();
 $('targetbox').hidden=c.mode==='series'||!!d.rows&&!d.scale;
 $('stepbox').hidden=!d.scale;$('gradebox').hidden=!d.rows;$('channelbox').hidden=c.device!=='multi';
 $('raw').title=$('guideText').textContent=tr(hints[c.mode]);$('pattern').textContent=patterns[c.mode];
 $('gamma').title=tr('Cubic expansion')+' · '+tr('Use local pressure. Verify the expansion coefficient. Zero disables thermal correction.');
 $('raw').placeholder={series:'Vₛ     m₁     m₂     m₃     …',net:'m₁   m₂   m₃   …',pair:'m₀     m₁\nm₀     m₁',cumulative:'m₀   m₁   m₂   …'}[c.mode];
 $('unitNote').textContent='Vₛ · '+c.unit+'     m · '+c.mass;
 document.querySelectorAll('.mu').forEach(a=>a.textContent=c.mass);
 $('refInfo').textContent=d.iso+' · T'+d.table+' · '+(d.inside?'In / TC':'Ex / TD');
 $('specLink').textContent=d.iso;$('specLink').href='https://www.iso.org/standard/'+d.link+'.html';
 const seq=d.rows?d.rows.map(r=>Number(f(r[0]*1000/u))):[.5,1,2,2.5,5,10,20,25,50,100,200,250,300,500,1000,2000,5000,10000,20000,25000,50000,100000,200000].filter(n=>n>=d.min&&n<=d.limits.at(-1)[0]).map(n=>n/u);
 options($('sizes'),[...new Set(seq)]);
 if(d.scale){
 const steps=d.rows.filter(r=>Math.abs(r[0]*1000/u-c.nom)<1e-9).flatMap(r=>r.slice(3).map(s=>f(s*1000/u)));
 options($('step'),steps);if(steps.includes(String(c.step)))$('step').value=c.step
 }
 if(d.rows&&!d.scale)$('target').value=c.nom>0?c.nom:'';
 $('range').textContent=d.rows?seq[0]+'–'+seq.at(-1)+' '+c.unit:'Vₙ '+d.min/u+'–'+d.limits.at(-1)[0]/u+' '+c.unit+' · Vₛ 10–100%';
}
function device(){
 const d=dev();options($('grade'),d.classes||[]);
 const ul=d.rows?d.cap*1000:d.cap;
 $('unit').value=previousUnit=ul>=1000?'mL':'µL';
 $('mass').value=previousMass=ul>=1000?'g':'mg';
 $('nom').value=$('target').value=ul/unitRatio();
 $('gamma').value=d.rows?9.9:0;$('evap').value=0;$('channel').value=1;
 $('mode').value=d.scale||!d.rows?'series':'net';
 $('raw').value='';demo=false;sync();render()
}
function format(n){const v=f(n);return val('decimal')==='comma'?v.replace('.',','):v}
function load(){
 if((!demo||edited)&&val('raw').trim()&&!confirm(tr('Replace readings?')))return;
 const d=dev();const c=config();let env;
 try{env=factors(c);Volumes.limits(d,c,c.nom);if(c.mode!=='series')Volumes.limits(d,c,c.target);if(!Number.isFinite(c.evap)||c.evap<0)throw Error('Check the conditions')}
 catch(e){$('alert53').textContent=tr(e.message);return}
 const mult=(c.mass==='mg'?1000:1)*(c.unit==='mL'?1:.001);
 const settings=c.mode!=='series'?[c.target]:d.rows&&!d.scale?[c.nom]:d.scale?[.2,.4,.6,.8,1].map(k=>Number(f(Math.round(k*c.nom/c.step)*c.step))):[.1,.5,1].map(k=>Number(f(k*c.nom)));
 const lines=[];
 for(const x of [...new Set(settings.filter(a=>a>0))]){
 const ms=[.0002,-.0001,.0003,-.0002,.0001,0,.0004,-.0003,.0002,-.0001,.0003,-.0004,.0002,.0001,-.0002,.0003,0,-.0001,.0002,-.0003].slice(0,+val("count55")).map(v=>x*(1+v)*mult/(env.z*env.thermal)-c.evap);
 if(ms.some(m=>!(m>0))){$('alert53').textContent=tr('Check the conditions');return}
 if(c.mode==='series')lines.push([x,...ms].map(format).join('\t'));
 if(c.mode==='net')lines.push(...ms.map(format));
 if(c.mode==='pair')lines.push(...ms.map(m=>[100,100+m].map(format).join('\t')));
 if(c.mode==='cumulative'){let total=100;lines.push(format(total),...ms.map(m=>format(total+=m)))}
 }
 $('raw').value=lines.join('\n');demo=true;edited=false;render()
}
function table(parent,head,rows){
 const w=node(parent,'div',null,'scroll');w.tabIndex=0;
 const table=node(w,'table'),h=node(node(table,'thead'),'tr');
 head.forEach(v=>node(h,'th',tr(v)));
 const body=node(table,'tbody');
 for(const row of rows){
 const r=node(body,'tr');
 row.forEach((v,i)=>{
 const td=node(r,'td',typeof v==='number'?(i===0||i===1||head.length===7&&i<=3?String(v):fmt(v)):tr(v));
 if(typeof v==='number'){td.dir='ltr';td.title=String(v)}
 if(v==='Within limits')td.className='good';
 if(v==='Outside limits')td.className='bad';
 if(v==='Review')td.className='review'
 })
 }
}
function show(){
 const c=config(),d=dev(),r=$('report53'),msg=$('alert53');
 r.replaceChildren();msg.textContent='';$('z').textContent='Z —';$('z').title='';
 $('training').hidden=!demo;
 const env=factors(c);$('z').title=String(env.z);$('z').textContent='Z '+fmt(env.z)+' '+(c.mass==='mg'?'µL/mg':'mL/g');
 if(c.device==='multi'&&(!Number.isInteger(num('channel'))||num('channel')<1))throw Error('Channel');
 const {results,span,fail}=calculate(c),u=c.unit;
 const status=fail||results.some(a=>a.status==='Outside limits')?'Outside limits':results.some(a=>a.status==='Review')||d.scale&&span===null?'Review':'Within limits';
 const data=results.map(a=>[a.x,a.n,a.mean,a.error,a.rel,a.sd,a.rsd,a.mpe,a.cv??'—',a.status]);
 const heads=['Vₛ · '+u,'n','V̄ · '+u,'E · '+u,'E %','SD · '+u,'CV %','± MPE · '+u,'CV max %','Results'];
 const rec=results.flatMap(a=>a.records);
 const rh=['Vₛ · '+u,'#','m₀ · '+c.mass,'m₁ · '+c.mass,'Δm + mₑ · '+c.mass,'Vᵢ · '+u,'Vᵢ − Vₛ · '+u];
 const grid=node(r,'div',null,'grid');
 function metric(k,v){let a=node(grid,'div',null,'metric');node(a,'span',tr(k));node(a,'bdi',v)}
 metric('Results',tr(status));
 if(results.length===1){
 const a=results[0];metric('Mean volume',fmt(a.mean)+' '+u);metric('Systematic error',fmt(a.error)+' '+u);metric('Standard deviation',fmt(a.sd)+' '+u)
 }else{
 metric('Test volume',results.length+' × Vₛ');
 metric('max |E|',fmt(Math.max(...results.map(r=>Math.abs(r.error))))+' '+u);
 metric(d.scale?'ΔE':'CV max',d.scale?fmt(span)+' '+u:fmt(Math.max(...results.map(r=>r.rsd)))+' %')
 }
 if(d.scale)node(r,'p',span===null?tr('Review')+' · ΔE — · '+tr('Multiple test volumes'):('ΔE = '+fmt(span)+' '+u+' · MPE '+fmt(results[0].mpe)+' '+u),'hint');
 const invalid=results.filter(a=>a.n<10||a.n>20);
 if(invalid.length)msg.textContent=invalid.map(a=>f(a.x)+' '+u+' · n = '+a.n).join('  /  ');
 $('rule55').classList.toggle('warn55',!!invalid.length);
 table(r,heads,data);
 const key=node(r,'p',null,'hint');
 for(const [abbr,k] of [['E','Systematic error'],['SD','Standard deviation'],['V̄','Mean volume']]){
 if(key.childNodes.length)key.append(' · ');
 key.append(abbr+' = ');node(key,'span',tr(k))
 }
 const detail=node(r,'details');node(detail,'summary',tr('Water masses')+' · '+rec.length);table(detail,rh,rec);
 const meta=[
 ['Record type',demo?'SIMULATED EXAMPLE OR EDITED EXAMPLE':'User entry · unverified'],
 ['Instrument',d.name],['Instrument ID',val('asset')],['Balance ID',val('balance')],['Analyst',val('analyst')],['Date',val('date')],
 ['Specification',d.iso+' · Table '+d.table+' · '+(d.inside?'In / TC':'Ex / TD')],['Method',d.rows?'ISO 4787:2021':'ISO 8655-6:2022'],
 ['Nominal volume ('+u+')',c.nom],['Class / graduation',d.rows?c.grade+(d.scale?' / '+c.step+' '+u:''):'—'],
 ['Channel',c.device==='multi'?val('channel'):'—'],['Mass format',c.mode+' · '+c.mass],['Water temperature (°C)',c.tw],['Air temperature (°C)',c.ta],['Pressure (kPa)',c.p],['Humidity (%)',c.h],['Reference (°C)',c.ref],['Cubic expansion (ppm/K)',c.gamma],['Evaporation ('+c.mass+'/reading)',c.evap],['Water density (kg/m³)',env.water],['Air density (kg/m³)',env.air],['Weight density (kg/m³)',8000],['Z (mL/g = µL/mg)',env.z],['Thermal multiplier',env.thermal],['Scale error span ('+u+')',d.scale?span??'Not assessed':'N/A'],['Screening result',status],
 ['Basis','Air-saturated pure water, Tanaka density, simplified air density, instrument at water temperature. Verify actual conditions and material.'],
 ['Equations','V = (m1 − m0 + evaporation) × Z × thermal multiplier, with unit conversion. E = mean − target. SD uses n − 1. CV = 100 SD / mean.'],
 ['Decision','Direct comparison without guard band. Check points, repetitions, uncertainty and decision rule separately. Not a calibration certificate.'],
 ['Traceability / review','Reviewer ____________________    Date ____________']
 ];
 if(invalid.length)return;
 last={meta,heads,data,rh,rec,status};
 $('excel').disabled=$('word').disabled=false
}
function render(){
 last=null;$('rule55').classList.remove('warn55');$('excel').disabled=$('word').disabled=true;
 try{show()}catch(e){$('alert53').textContent=tr(e.message)}
}
let exporting=false;
async function download(type){
 if(!last||exporting||last.data.some(row=>row[1]<10||row[1]>20))return;
 exporting=true;const data=last;
 try{
 const {save}=await import('./volume-office.js?v=530');
 await save(data,type);
 }catch(e){console.error(e);$('alert53').textContent=tr('Export failed')}
 finally{exporting=false}
}
$('excel').onclick=()=>download('xlsx');$('word').onclick=()=>download('docx');
$('clear').onclick=()=>{$('raw').value='';demo=false;render();$('raw').focus()};
$('load').onclick=load;
const words={
 en:['Glass pipettes','Replicates per volume','Export requires 10–20 readings per test volume.','Corrections'],
 ar:['ماصات زجاجية','التكرارات لكل حجم','يتطلب التصدير من 10 إلى 20 قراءة لكل حجم اختبار.','التصحيحات'],
 nl:['Glazen pipetten','Herhalingen per volume','Voor export zijn 10–20 metingen per testvolume nodig.','Correcties'],
 es:['Pipetas de vidrio','Réplicas por volumen','Para exportar se necesitan de 10 a 20 lecturas por volumen de ensayo.','Correcciones'],
 'pt-BR':['Pipetas de vidro','Réplicas por volume','Para exportar, são necessárias de 10 a 20 leituras por volume de ensaio.','Correções'],
 fr:['Pipettes en verre','Répétitions par volume','L’export exige 10 à 20 lectures par volume d’essai.','Corrections'],
 'zh-Hans':['玻璃移液管','每个容量的重复次数','每个测试容量需要 10 至 20 次读数才能导出。','修正项'],
 de:['Glaspipetten','Wiederholungen je Volumen','Für den Export sind 10–20 Messwerte je Prüfvolumen erforderlich.','Korrekturen'],
 it:['Pipette di vetro','Repliche per volume','Per esportare servono da 10 a 20 letture per volume di prova.','Correzioni'],
 pl:['Pipety szklane','Powtórzenia na objętość','Eksport wymaga od 10 do 20 odczytów dla każdej badanej objętości.','Poprawki'],
 te:['గాజు పిపెట్లు','ప్రతి ఘనపరిమాణానికి పునరావృతాలు','ఎగుమతి కోసం ప్రతి పరీక్ష ఘనపరిమాణానికి 10–20 రీడింగ్‌లు అవసరం.','సవరణలు'],
 hi:['काँच की पिपेट','प्रति आयतन दोहराव','निर्यात के लिए हर परीक्षण आयतन पर 10–20 रीडिंग चाहिए।','सुधार'],
 ml:['ഗ്ലാസ് പിപ്പറ്റുകൾ','ഓരോ വ്യാപ്തത്തിനുമുള്ള ആവർത്തനങ്ങൾ','എക്‌സ്‌പോർട്ടിന് ഓരോ പരിശോധനാ വ്യാപ്തത്തിനും 10–20 റീഡിങ്ങുകൾ വേണം.','തിരുത്തലുകൾ'],
 ta:['கண்ணாடி பிப்பெட்டுகள்','ஒவ்வொரு கனஅளவிற்கும் அளவீடுகள்','ஏற்றுமதிக்கு ஒவ்வொரு சோதனைக் கனஅளவிற்கும் 10–20 அளவீடுகள் தேவை.','திருத்தங்கள்']
};
const word=i=>(words[document.documentElement.lang]||words.en)[i];
const groups=[['Volumetric flask','flask','wide'],['Measuring cylinder','cyl','squat'],['Burette','burette','hand','motor'],['','mark','grad'],['Micropipette','pip','multi','d2'],['Dispenser','disp','repeat'],['Dilutor','sample','diluent'],['Precision syringe','syringe']];
let group=0,previousDevice='flask';
const drafts=new Map(),selected=groups.map(g=>g[1]);
const ids=[...document.querySelectorAll('#vol input,#vol select,#raw')].map(e=>e.id).filter(id=>id!=='device');
options($('count55'),Array.from({length:11},(_,i)=>i+10));
function populate(){
 $('rep55').textContent=word(1);$('rule55').textContent=word(2);$('corr55').textContent=word(3);
 const nav=$('families55');nav.replaceChildren();
 groups.forEach(([name,...keys],i)=>{
 const button=node(nav,'button',name?tr(name):word(0),'tab'+(group===i?' active':''));
 button.type='button';button.setAttribute('aria-pressed',String(group===i));button.title=keys.map(k=>devices[k].name.split(' · ').map(tr).join(' · ')).join(' / ');
 button.onclick=()=>{if(group!==i){switchItem(i,selected[i]);nav.children[i].focus({preventScroll:true})}}
 });
 const keys=groups[group].slice(1);
 $('device').replaceChildren(...keys.map(k=>new Option(devices[k].name.split(' · ').map(tr).join(' · '),k)));
 $('device').value=previousDevice;
 $('device').closest('label').hidden=keys.length===1;
}
function switchItem(i,key){
 drafts.set(previousDevice,{values:Object.fromEntries(ids.map(k=>[k,val(k)])),demo,edited});
 group=i;previousDevice=selected[i]=key;populate();
 const old=drafts.get(key);
 if(!old){
 for(const id of ids){const el=$(id);if(el.tagName==='INPUT')el.value=el.defaultValue}
 $('ref').value='20';$('decimal').value=previousDecimal='dot';$('count55').value='10';edited=false;device()
 }else{
 options($('grade'),dev().classes||[]);
 for(const id of ids)if(id!=='step')$(id).value=old.values[id];
 previousUnit=val('unit');previousMass=val('mass');previousDecimal=val('decimal');
 demo=old.demo;edited=old.edited;sync();$('step').value=old.values.step;render()
 }
 $('vol').querySelectorAll('details').forEach(d=>d.open=false)
}
populate();device();
$('vol').addEventListener('input',e=>{
 const k=e.target.id;
 if(k==='device'){switchItem(group,val('device'));return}
 if(k==='count55'){if(demo&&!edited)load();return}
 if(k==='unit'){
 const m=previousUnit===val('unit')?1:val('unit')==='mL'?.001:1000;
 for(const x of ['nom','target'])if(val(x))$(x).value=f(num(x)*m);
 if(val('raw').trim())$('raw').value=transform(k,m,val('decimal'));
 previousUnit=val('unit')
 }
 if(k==='mass'){
 const m=previousMass===val('mass')?1:val('mass')==='g'?.001:1000;
 if(val('evap'))$('evap').value=f(num('evap')*m);
 if(val('raw').trim())$('raw').value=transform(k,m,val('decimal'));
 previousMass=val('mass')
 }
 if(k==='decimal'){if(val('raw').trim())$('raw').value=transform(k,1,previousDecimal);previousDecimal=val('decimal')}
 if(k==='raw'&&!val('raw').trim())demo=false;
 if(k==='raw'&&demo)edited=true;
 if(k==='mode'&&demo&&!edited){load();return}
 
 if(['nom','unit','mode','step','mass','grade','decimal'].includes(k))sync();
 render()
});
function localize(){
 populate();
 const labels={net:'Net masses',series:'Multiple test volumes',pair:'Empty and filled',cumulative:'Cumulative readings'};
 for(const o of $('mode').options)o.textContent=tr(labels[o.value]);
 sync();render();
 for(const el of document.querySelectorAll('#vol input,#vol textarea,#vol select,#vol button')){
 el.title=el.id==='raw'?tr(hints[val('mode')]):el.labels?.[0]?.textContent.trim()||el.textContent.trim()
 }
}
$('raw').addEventListener('paste',e=>{
 if($('raw').selectionStart===0&&$('raw').selectionEnd===val('raw').length&&e.clipboardData?.getData('text/plain'))demo=false
});
window.addEventListener('load',localize);
new MutationObserver(localize).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
