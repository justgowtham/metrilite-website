(()=>{
const $=k=>document.getElementById(k),root=$('screen'),schema='metrilite.materials.v1';
const day=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
const shift=(d,n)=>new Date(Date.parse(d)+86400000*n).toISOString().slice(0,10);
const valid=d=>typeof d==='string'&&/^[1-9]\d{3}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&shift(d,0)===d;
const num=n=>typeof n==='string'&&/^(?:\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(n)&&Number.isFinite(+n)&&+n>0;
const fmt=n=>String(+Number(n).toPrecision(10));
function need(ok,msg){if(!ok)throw Error(msg)}
function status(a,d=day()){
 if(a.exp&&a.exp<d)return 'Expired';
 if(a.retest&&a.retest<=d)return 'Review due';
 if(!a.left)return 'Depleted';
 if([a.exp,a.retest].some(x=>x&&x<=shift(d,30)))return 'Due soon';
 return 'Current'
}
const usable=(a,d)=>['Current','Due soon'].includes(status(a,d));
const types=['CRM','Reference standard','Reagent'],basis=['Purity %','Potency mg/g','mg/L','Inventory only · mg','Inventory only · mL'];
function factor(a){return a.basis===basis[0]?a.value/100:a.basis===basis[1]?a.value/1000:null}
function plan(a,t,v){
 need(num(t)&&num(v),'Enter a positive target and final volume.');
 const result=a.unit==='mg'?t*v/(1000*factor(a)):t*v/a.value;
 need(Number.isFinite(result)&&result>0&&(a.unit!=='mL'||+t<+a.value),'Choose a lower concentration for dilution.');
 return result
}
function replay(events){
 need(Array.isArray(events),'Invalid history.');const map=new Map();
 for(const e of events){
 need(e&&Object.values(e).every(v=>typeof v==='string')&&valid(e.date)&&e.date<=day()&&['who','ref','id'].every(k=>e[k]?.trim()),'Enter an ID, record reference, operator and valid date.');
 const p=map.get(e.parent);
 if(e.type!=='Receive'){
 need(p&&e.date>=p.last,'Select a parent and use chronological dates.');
 if(e.type==='Review'){
 need(e.id===p.id&&valid(e.retest)&&e.retest>e.date&&(!p.exp||p.exp>=e.date),'Record a future review date for a nonexpired lot.');
 p.retest=e.retest;p.last=e.date;continue
 }
 need(['Prepare','Consume'].includes(e.type)&&num(e.used)&&+e.used<=p.left,'Check quantity against the remaining balance.');
 need(usable(p,e.date)&& (e.type!=='Prepare'||!p.basis.startsWith('Inventory')),'Expired, review pending or unsuitable source.');
 p.left=+(p.left-e.used).toPrecision(15);p.last=e.date;
 if(e.type==='Consume'){need(e.id===p.id,'Invalid source.');continue}
 }
 need(!map.has(e.id)&&e.id===e.id.trim()&&e.name?.trim()&&e.storage?.trim(),'Use a unique ID, material name and storage conditions.');
 need((e.exp||e.retest)&&(!e.exp||valid(e.exp))&&(!e.retest||valid(e.retest)),'Enter a valid expiry or review date.');
 let a;
 if(e.type==='Receive'){
 need(types.includes(e.kind)&&basis.includes(e.basis)&&num(e.qty)&&e.lot?.trim()&&e.supplier?.trim(),'Check lot, supplier, basis and positive amount.');
 const unit=e.basis==='mg/L'||e.basis.endsWith('mL')?'mL':'mg';
 a={...e,unit,left:+e.qty};
 need(e.basis.startsWith('Inventory')?!e.value:num(e.value)&&factor(a)<=1,'Use a positive assigned value, up to 100% or 1000 mg/g. Leave blank for inventory only.');
 need(!e.U&&!e.k||e.kind==='CRM'&&e.basis==='mg/L'&&num(e.U)&&num(e.k)&&Number.isFinite(e.U/e.k)&&e.U/e.k>0,'Enter both U and k only for a certified mg/L solution.')
 }else{
 need(num(e.volume)&&num(e.target)&&(!e.exp||e.exp>=e.date)&&(!e.retest||e.retest>e.date),'Check target, volume and solution validity.');
 plan(p,e.target,e.volume);
 const solid=p.unit==='mg',value=solid?e.used*factor(p)*1000/e.volume:e.used*p.value/e.volume;
 need(value>0&&Number.isFinite(value)&&(solid||+e.used<+e.volume),'Check transfer and final volume.');
 a={...e,kind:solid?'Stock':'Working',unit:'mL',basis:'mg/L',value,left:+e.volume,purity:solid?factor(p)*100:null}
 }
 a.last=e.date;map.set(e.id,a)
 }
 return map
}
function lotFile(a){
 need(usable(a),'Select a current lot with remaining stock.');
 return {schema:'metrilite.material.v1',kind:a.kind,id:a.id,ref:a.ref,basis:a.basis,value:+a.value,until:[a.exp,a.retest&&shift(a.retest,-1)].filter(Boolean).sort()[0],U:+a.U,k:+a.k,mass:+a.used,purity:a.purity,volume:+a.volume}
}
let events=[],lots=new Map(),dirty=false,draft=false,demo=false,view=0;
function node(p,t,txt='',cls=''){const x=document.createElement(t);x.textContent=txt;x.className=cls;p.append(x);return x}
function button(p,t,fn,h=t){const b=node(p,'button',t);b.type='button';b.onclick=fn;b.title=b.dataset.help=h;return b}
function download(name,data,csv=false){const x=document.createElement('a');x.download=name;x.href=URL.createObjectURL(new Blob([csv?'\ufeff'+data:JSON.stringify(data,null,2)],{type:csv?'text/csv;charset=utf-8':'application/json'}));x.click();setTimeout(()=>URL.revokeObjectURL(x.href),30000)}
const common=[['date','Date','Record the actual date of this activity.','date'],['who','Recorded by','Operator or authorized reviewer.'],['ref','Record reference','Certificate, preparation record, retest evidence or work order.']];
const meta=[['id','Unique ID','Internal ID for this bottle or solution.'],['name','Material name','Include analyte, matrix or chemical form.'],['storage','Storage & location','Temperature, cabinet, opening limits and storage conditions.'],['exp','Expiry · optional','Use the approved last day of use.','date'],['retest','Review or retest · optional','Required if expiry is blank. Use pauses on this date.','date']];
const receive=[...meta.slice(0,2),['kind','Material type','Choose CRM only for certified reference material.',types],['lot','Supplier lot','Batch identifier on the label.'],['supplier','Producer or supplier','Name shown on the certificate or label.'],['basis','Assigned basis','Choose a mass fraction for solids or mg/L for solutions.',basis],['value','Assigned value','As received. Leave blank for inventory only.','number'],['qty','Initial amount','Use mg for solids and mL for liquids.','number'],['U','Expanded U · optional','For certified mg/L solutions only.','number'],['k','Coverage factor · optional','Use the stated factor with U.','number'],...meta.slice(2),...common];
function canLeave(){return !draft||confirm('Discard the unfinished entry?')}
function go(i,a){if(!canLeave())return;draft=false;view=i;render(a)}
function edit(type,a){
 const prepare=type==='Prepare',take=type==='Consume',review=type==='Review';
 const defs=prepare?[...meta.slice(0,2),['target','Target (mg/L)','Desired concentration for the new solution.','number'],['volume','Final volume (mL)','Total volume after making up to the mark.','number'],['used','Actual amount ('+a.unit+')','Record the actual mass or aliquot, not the calculated target.','number'],...meta.slice(2),...common]:take?[['used','Amount ('+a.unit+')','Actual amount removed.','number'],...common]:review?[meta[4],...common]:receive;
 const f=node(root,'form'),inputs={};node(f,'h2',type+(a?' · '+a.id:' a lot'));
 if(a)node(f,'p',a.name+' · '+fmt(a.left)+' '+a.unit+' available');
 if(review)node(f,'p','Record an approved retest or review with evidence. This leaves the expiry date unchanged.');
 else if(!take)node(f,'p','Enter expiry, review date or both. Use the applicable certificate and approved procedure.');
 const grid=node(f,'div','','matrix');
 for(const [k,t,h,kind] of defs){
 const l=node(grid,'label',review&&k==='retest'?'Next review date':t),el=inputs[k]=node(l,Array.isArray(kind)?'select':'input');
 if(Array.isArray(kind))kind.forEach(v=>el.add(new Option(v,v)));else{el.type=kind||'text';el.placeholder=h;if(kind==='number')el.step='any'}
 el.title=el.dataset.help=h;if(k==='date')el.value=el.max=day();
 if(prepare&&k==='name')el.value=a.name;
 if(k==='volume')node(grid,'output').id='prediction'
 }
 const note=node(f,'p');note.setAttribute('role','status');
 const read=()=>Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,v.value.trim()]));
 function update(){
 const r=read();
 if(prepare){try{const q=plan(a,r.target,r.volume);$('prediction').textContent=(a.unit==='mg'?'Weigh ':'Transfer ')+fmt(q)+' '+a.unit+(a.unit==='mL'&&q<1?' ('+fmt(q*1000)+' µL)':'')+(q>a.left?' · insufficient balance':'')+(num(r.used)?' · Actual '+fmt(a.unit==='mg'?r.used*factor(a)*1000/r.volume:r.used*a.value/r.volume)+' mg/L':'')}catch(e){
 const actual=num(r.used)&&num(r.volume)?(a.unit==='mg'?r.used*factor(a)*1000/r.volume:r.used*a.value/r.volume):NaN;
 $('prediction').textContent=(actual>0&&Number.isFinite(actual)&&(a.unit==='mg'||+r.used<=+r.volume)?'C = '+fmt(actual)+' mg/L · ':'')+e.message
 }}
 if(!a){
 const liquid=r.basis==='mg/L'||r.basis.endsWith('mL');
 inputs.qty.parentElement.firstChild.textContent='Initial amount ('+(liquid?'mL':'mg')+')';
 inputs.value.disabled=r.basis.startsWith('Inventory');inputs.U.disabled=inputs.k.disabled=!(r.kind==='CRM'&&r.basis==='mg/L');
 for(const k of ['value','U','k'])if(inputs[k].disabled){inputs[k].value='';inputs[k].parentElement.hidden=true}else inputs[k].parentElement.hidden=false
 }
 }
 f.oninput=()=>{draft=true;update()};update();
 const bar=node(f,'div','','controls');node(bar,'button','Record entry').type='submit';button(bar,'Cancel',()=>go(0));
 f.onsubmit=e=>{e.preventDefault();try{
 const r={type,...read()};if(a){r.parent=a.id;if(!prepare)r.id=a.id}
 const next=[...events,r];lots=replay(next);events=next;dirty=true;draft=false;go(0)
 }catch(err){note.textContent=err.message}}
}
function listing(){
 const search=node(node(root,'label','Search materials'),'input');search.type='search';search.dataset.help=search.placeholder='ID, name, supplier, lot or certificate';
 const list=node(root,'div');
 function draw(){
 list.replaceChildren();
 for(const a of [...lots.values()].reverse()){
 if(![a.name,a.id,a.lot,a.ref,a.supplier,a.parent].join(' ').toLowerCase().includes(search.value.trim().toLowerCase()))continue;
 const s=status(a);if(view===1&&['Current','Depleted'].includes(s))continue;
 const p=node(list,'article','',s==='Current'?'':'flag');node(p,'h3',a.id+' · '+a.name);
 node(p,'p',[a.kind,s,fmt(a.left)+' '+a.unit,a.value?fmt(a.value)+' '+a.basis:'',a.parent?'From '+a.parent:'Lot '+a.lot].filter(Boolean).join(' · '));
 node(p,'p','Expiry '+(a.exp||'—')+' · Review '+(a.retest||'—')+' · '+a.storage);
 const bar=node(p,'div','','controls');
 if(usable(a)){
 if(!a.basis.startsWith('Inventory'))button(bar,a.unit==='mg'?'Prepare stock':'Dilute',()=>go(3,a),'Calculate a target and record the actual amount used.');
 button(bar,'Record use',()=>go(4,a),'Deduct an amount without creating another solution.')
 }
 if(s!=='Expired'&&a.left>0)button(bar,'Record review',()=>go(5,a),'Set a new review date after a documented assessment.');
 const details=node(p,'details');node(details,'summary','Traceability & history');
 for(const r of events.filter(x=>x.id===a.id||x.parent===a.id))node(details,'p',Object.entries(r).filter(([k,v])=>v).map(([k,v])=>k+' · '+v).join('  /  '));
 if(usable(a)&&(a.kind==='Stock'||a.kind==='CRM'&&a.basis==='mg/L')){
 const box=node(p,'div','','controls');button(box,'Download lot JSON',()=>{try{download('Metrilite-lot.json',lotFile(a))}catch(e){$('msg').textContent=e.message}},'Export this source for the linked calculators.');
 if(a.kind==='Stock')node(box,'a','Standard preparation ↗').href='standards.html';
 else{node(box,'a','CRM recovery ↗').href='validation.html#crm';if(a.U)node(box,'a','GUM uncertainty ↗').href='uncertainty.html'}
 node(p,'p','Save your register, then import the lot JSON in the linked calculator. '+(a.U?'Standard u = '+fmt(a.U/a.k)+' mg/L. Use Import results for GUM.':''))
 }
 }
 if(!list.children.length)node(list,'p',lots.size?'No matching entries.':'Add a lot or try the example to explore the workflow.')
 }
 search.oninput=draw;draw()
}
function render(a){
 root.replaceChildren();$('msg').textContent=(demo?'Example data · ':'')+(dirty?'Save the register to keep your changes.':'');
 $('sampleLots').hidden=!!lots.size&&!demo;$('sampleLots').textContent=demo?'Clear example':'Try example';$('saveLots').disabled=$('csvLots').disabled=!lots.size;
 const stats=$('stats');stats.replaceChildren();const all=[...lots.values()];
 for(const t of ['Total lots','Due soon','Review due','Expired']){const b=node(stats,'div');node(b,'strong',t==='Total lots'?all.length:all.filter(x=>status(x)===t).length);node(b,'span',t)}
 const tabs=$('views');tabs.replaceChildren();
 ['Inventory','Date alerts','History'].forEach((t,i)=>{const b=button(tabs,t,()=>go(i),['Search lots and prepare or consume materials.','Upcoming expiry and review dates within 30 days, plus overdue items.','View receipts, preparations, use and reviews.'][i]);b.className='tab'+(view===i?' active':'');b.setAttribute('aria-pressed',view===i)});
 if(view<2)listing();
 else if(view===2){if(!events.length)node(root,'p','No activity yet.');for(const r of [...events].reverse()){
 const p=node(root,'article');node(p,'h3',r.type+' · '+r.id);node(p,'p',[r.date,r.who,r.ref,r.parent?'Source '+r.parent:'',r.used?r.used+' '+lots.get(r.parent).unit:'',r.volume?'Final '+r.volume+' mL · '+fmt(lots.get(r.id).value)+' mg/L':''].filter(Boolean).join(' · '))
 }}
 else edit(({3:'Prepare',4:'Consume',5:'Review',6:'Receive'})[view],a)
}
function csv(){
 const keys=[...new Set(events.flatMap(r=>Object.keys(r)))];
 const cell=v=>'"'+(/^\s*[=+@-]/.test(v)?"'":"")+v.replaceAll('"','""')+'"';
 return [[...keys,'Amount unit','Prepared mg/L'],...events.map(r=>[...keys.map(k=>r[k]||''),lots.get(r.parent||r.id).unit,r.type==='Prepare'?String(lots.get(r.id).value):''])].map(row=>row.map(cell).join(',')).join('\r\n')
}
function example(){
 const x={type:'Receive',id:'RM-01',name:'Reference solid',kind:'Reference standard',lot:'Example 1',supplier:'Training',ref:'Example record',who:'Demo',date:day(),storage:'Training example',basis:'Purity %',value:'98',qty:'500',exp:shift(day(),90),retest:'',U:'',k:''};
 return [x,{...x,id:'CRM-02',name:'Reference solution',lot:'Example 2',kind:'CRM',value:'10',basis:'mg/L',qty:'50',U:'0.2',k:'2',retest:shift(day(),10)},{type:'Prepare',parent:x.id,id:'ST-01',name:x.name,target:'980',volume:'100',used:'100',who:'Demo',ref:'Demo preparation',storage:x.storage,date:day(),exp:shift(day(),14),retest:''}]
}
$('receive').onclick=()=>demo?$('msg').textContent='Clear the example before adding real lots.':go(6);
$('saveLots').onclick=()=>{if(draft)return $('msg').textContent='Record or cancel the unfinished form first.';download('Metrilite-materials-'+day()+'.json',{schema,events,demo});dirty=false;$('msg').textContent='Download requested. Check your saved file before leaving.'};
$('csvLots').onclick=()=>download('Metrilite-materials-history.csv',csv(),true);
$('sampleLots').onclick=()=>{if(!canLeave()||dirty&&!confirm('Discard example changes?'))return;demo=!demo;events=demo?example():[];lots=replay(events);draft=dirty=false;go(0)};
$('openLots').onclick=()=>$('inputLots').click();
$('inputLots').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{const d=JSON.parse(await file.text());need(d.schema===schema,'Choose a full register JSON.');const next=replay(d.events);
 if((draft||events.length)&&!confirm('Replace the current register and discard unsaved edits?'))return;
 events=d.events;lots=next;demo=d.demo===true;dirty=draft=false;go(0)
 }catch(err){$('msg').textContent='Import failed. '+err.message}
};
window.addEventListener('beforeunload',e=>{if(draft||dirty){e.preventDefault();e.returnValue=''}});
render()
})();
