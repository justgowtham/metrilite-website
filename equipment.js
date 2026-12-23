(()=>{
const $=id=>document.getElementById(id),screen=$('screen'),notice=t=>$('msg').textContent=t;
const kinds=['Calibration','Intermediate check','Maintenance'],dates=['cal','check','service'];
const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};
const date=v=>typeof v==='string'&&/^[1-9]\d{3}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
function due(v,now=today()){
 if(!v)return 'Unscheduled';
 const days=(Date.parse(v)-Date.parse(now))/86400000;
 return days<0?'Overdue':days===0?'Due today':days<=30?'Due soon':'Scheduled'
}
const identity=[
 ['id','Equipment ID','Unique asset code, such as BAL-01.'],['name','Equipment name','Identify the instrument and its function.'],['serial','Model and serial','Enter manufacturer, model and serial number.'],['place','Location','Room, site or installation point.'],['owner','Responsible person','Person who coordinates servicing and checks.'],['use','Use status','Set by the authorized reviewer.',['On hold','In service','Retired']],
 ...dates.map((k,i)=>[k,kinds[i]+' due','Choose the next approved date. Leave blank if unscheduled.','date',true]),
 ['basis','Schedule rationale','Record the procedure, usage, drift, risk and justification for any exclusions.','textarea'],['approval','Status decision','Record who authorized this status, when and why. Include evidence of resolution before return to service.','textarea']
];
const outcomes=[['Pending','Accepted','Rejected'],['Pending','Pass','Fail'],['Pending','Completed','Further work']];
function specs(i){return [
 ['when','Activity date','Date the work took place.','date'],['by','Performed by','Provider or staff member.'],['ref',i===0?'Certificate ID':'Record reference','Unique reference to the original report or log.'],
 ...[[
 ['point','Measurement point','Enter the value or range and measurand for this component.'],['unit','Unit','Same unit as the expanded uncertainty.'],['U','Expanded uncertainty U','Positive value from this certificate point.','number'],['k','Coverage factor k','Use the stated factor. Do not infer it from a probability.','number'],
 ['trace','Traceability evidence','Verify provider scope for this quantity and range, reference standards, chain of calibrations and uncertainty evidence.','textarea'],
 ['criteria','Acceptance criteria','Record intended use, tolerance and decision rule. Assess all relevant points and uncertainty.','textarea'],
 ['result','Certificate review','Check identity, dates, as-found and as-left results, corrections, restrictions and impact on previous work.','textarea']
 ],[
 ['criteria','Procedure and limits','State the reference ID, expected value, unit and approved limits before evaluating.','textarea'],
 ['result','Observations','Record readings with units, deviations and the decision against the limits.','textarea']
 ],[
 ['result','Work performed','Record service, repair, parts and outstanding issues.','textarea'],
 ['criteria','Return-to-use checks','Describe post-service verification and whether recalibration is required.','textarea']
 ]][i],
 ['decision','Review outcome','An adverse or pending outcome places this item on hold.',outcomes[i]],['reviewer','Reviewer','Person responsible for the decision.'],['next','Next due date','Replaces this activity’s due date. Leave blank for unscheduled.','date',true],
 ['follow','Follow-up','Record action, impact assessment and investigation reference. Required for an adverse or pending outcome.','textarea',true]
]}
const schema='metrilite.equipment.v1',positive=x=>/^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(x)&&Number.isFinite(+x)&&+x>0;
function validate(fields,r){
 for(const [k,title,,type,opt] of fields){
 const v=r[k];
 if(typeof v!=='string'||(!opt&&!v.trim())||v&&((type==='date'&&!date(v))||(type==='number'&&!positive(v))||(Array.isArray(type)&&!type.includes(v))))throw Error('Check '+title+'.')
 }
}
function eventCheck(r){
 const i=kinds.indexOf(r.kind);if(i<0)throw Error('Unknown activity.');
 validate(specs(i),r);
 if(r.when>today()||r.next&&r.next<=r.when)throw Error('Use a completed activity date and a later next due date.');
 if(r.decision!==outcomes[i][1]&&!r.follow.trim())throw Error('Describe the follow-up for this outcome.');
 if(i===0&&(r.unit.length>30||!(r.U/r.k>0)||!Number.isFinite(r.U/r.k)))throw Error('Check the unit, U and k.');
}
function read(d){
 if(d.schema!==schema||!Array.isArray(d.assets))throw Error('Choose a Metrilite equipment JSON file.');
 const ids=new Set();
 for(const a of d.assets){
 validate(identity,a);const key=a.id.trim().toLowerCase();
 if(ids.has(key)||!Array.isArray(a.log))throw Error('Duplicate ID or missing history.');ids.add(key);
 for(const r of a.log)if(r.kind==='Status'){validate(identity,r);if(!date(r.when))throw Error('Invalid change date.')}else eventCheck(r)
 }
 return d.assets
}
function latest(a,kind){return a.log.filter(r=>r.kind===kind).at(-1)}
function add(a,r){
 eventCheck(r);const i=kinds.indexOf(r.kind);
 if(latest(a,r.kind)?.when>r.when)throw Error('Enter activities in chronological order for each type.');
 a.log.push(r);a[dates[i]]=r.next;
 if(r.decision!==outcomes[i][1]){a.use='On hold';a.approval='Hold · '+r.ref+' · '+r.follow}
}
function source(a,r){
 eventCheck(r);
 if(r.kind!==kinds[0]||r!==latest(a,kinds[0])||r.decision!=='Accepted'||a.use!=='In service'||!a.cal||dates.some(k=>due(a[k])==='Overdue'))throw Error('Use the current accepted certificate for an in-service item with a current calibration date and no overdue tasks.');
 return {schema:'metrilite.certificate.v1',id:a.id,cert:r.ref,point:r.point,unit:r.unit,U:+r.U,k:+r.k}
}
function schedule(list){return list.filter(a=>a.use!=='Retired').flatMap(a=>dates.map((k,i)=>({a,task:kinds[i],date:a[k],state:due(a[k])}))).sort((x,y)=>(x.date||'z').localeCompare(y.date||'z'))}
function csv(list){
 const cell=v=>'"'+(/^\s*[=+@-]/.test(v)?"'":"")+v.replaceAll('"','""')+'"';
 return [['ID','Name','Location','Owner','Use status','Activity','Due','Schedule status'],...schedule(list).map(({a,task,date,state})=>[a.id,a.name,a.place,a.owner,a.use,task,date,state])].map(row=>row.map(cell).join(',')).join('\r\n')
}
let assets=[],selected,tab=0,dirty=false,draft=false,example=false;
function node(p,t,txt='',cls=''){const el=document.createElement(t);el.className=cls;el.textContent=txt;p.append(el);return el}
function btn(p,t,fn){const b=node(p,'button',t);b.type='button';b.onclick=fn;return b}
function download(name,data,csv=false){const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([csv?'\ufeff'+data:JSON.stringify(data,null,2)],{type:csv?'text/csv;charset=utf-8':'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
function discard(){return !draft||confirm('Discard the unfinished form?')}
function go(i,a=selected){if(!discard())return;tab=i;selected=a;render()}
function form(title,defs,initial,submit){
 const f=node(screen,'form');node(f,'h2',title);const grid=node(f,'div','','matrix'),controls={};
 for(const [k,t,h,type,opt] of defs){
 const l=node(grid,'label',t+(opt?' · optional':''),type==='textarea'?'wide':'');
 const el=controls[k]=node(l,Array.isArray(type)?'select':type==='textarea'?'textarea':'input');
 if(Array.isArray(type))for(const v of type)el.add(new Option(v,v));
 else if(type==='date'){el.type='date';if(k==='when')el.max=today()}
 else if(type==='number'){el.type='number';el.step='any';el.min='0'}
 else el.placeholder=h;
 el.required=!opt;el.title=h;el.dataset.help=h;el.value=initial[k]??(Array.isArray(type)?type[0]:'');
 if(initial.id&&k==='id')el.readOnly=true
 }
 const note=node(f,'p');note.setAttribute('role','status');
 f.oninput=()=>{draft=true;note.textContent=controls.U&&positive(controls.U.value)&&positive(controls.k.value)?'Standard u = '+Number((controls.U.value/controls.k.value).toPrecision(8))+' '+controls.unit.value:'Unsaved form · record the entry before saving JSON.'};
 const bar=node(f,'div','','controls');node(bar,'button','Record entry').type='submit';btn(bar,'Cancel',()=>go(0));
 f.onsubmit=e=>{e.preventDefault();try{submit(Object.fromEntries(Object.entries(controls).map(([k,el])=>[k,el.value.trim()])));draft=false;dirty=true;tab=0;render();notice('Entry recorded. Save JSON to keep changes.');$('msg').scrollIntoView({block:'center'})}catch(err){note.textContent=err.message}}
}
function edit(a){
 if(!discard())return;draft=false;screen.replaceChildren();
 form(a?'Update equipment':'Add equipment',identity,a||{},r=>{
 validate(identity,r);if(assets.some(x=>x!==a&&x.id.toLowerCase()===r.id.toLowerCase()))throw Error('Choose a unique ID.');
 if(a&&a.use!==r.use&&r.approval===a.approval)throw Error('Update the status decision with new authorization evidence.');
 if(a){Object.assign(a,r);selected=a}else{selected={...r,log:[]};assets.push(selected)}
 selected.log.push({...r,kind:'Status',when:today()})
 })
}
function listing(all){
 const grid=node(screen,'div','','matrix'),q=node(node(grid,'label','Search'),'input'),filter=node(node(grid,'label','Show'),'select');
 q.type='search';q.placeholder='ID, name, serial, location or owner';q.dataset.help=q.placeholder;filter.dataset.help='Filter the current list by status.';
 for(const x of all?['All activities','Overdue','Due today','Due soon','Unscheduled','Scheduled']:['All equipment','In service','On hold','Retired'])filter.add(new Option(x,x));
 const out=node(screen,'div');
 function paint(){
 out.replaceChildren();
 for(const {a,task,date,state} of all?schedule(assets):assets.map(a=>({a,state:a.use}))){
 if(filter.selectedIndex>0&&state!==filter.value||![a.id,a.name,a.owner,a.place,a.serial,task].join(' ').toLowerCase().includes(q.value.toLowerCase().trim()))continue;
 const p=node(out,'article','',state==='Overdue'||state==='On hold'||!all&&a.use!=='Retired'&&dates.some(k=>due(a[k])==='Overdue')?'flag':'');
 node(p,'h3',a.id+' · '+a.name);node(p,'p',[a.use,a.serial,a.place,a.owner].join(' · '));
 node(p,'p',all?[task,date,state].filter(Boolean).join(' · '):dates.map((k,i)=>kinds[i]+' '+(a[k]||'')+' · '+due(a[k])).join('  |  '));
 const bar=node(p,'div','','controls');
 if(all)btn(bar,'Record '+task.toLowerCase(),()=>go(kinds.indexOf(task)+2,a));
 else{btn(bar,'Update',()=>edit(a));btn(bar,'Certificate',()=>go(2,a))}
 btn(bar,'History',()=>go(5,a))
 }
 if(!out.children.length)node(out,'p',assets.length?'No matching records.':'Add equipment or try the example to explore the register.')
 }
 q.oninput=filter.onchange=paint;paint()
}
function history(a){
 node(screen,'h2','Equipment history');
 if(!a.log.length)node(screen,'p','No entries yet.');
 for(const r of [...a.log].reverse()){
 const p=node(screen,'article');node(p,'h3',r.when+' · '+r.kind+' · '+(r.decision||r.use));
 const d=node(p,'details');node(d,'summary',r.ref||'Asset and schedule details');const dl=node(d,'dl');
 for(const [k,t] of r.kind==='Status'?identity:specs(kinds.indexOf(r.kind))){node(dl,'dt',t);node(dl,'dd',r[k]||'—')}
 if(r.kind===kinds[0]){
 node(p,'p','u = '+Number((r.U/r.k).toPrecision(8))+' '+r.unit+' · '+r.point);
 try{source(a,r);const bar=node(p,'div','','controls');btn(bar,'Download GUM source',()=>{try{download('Metrilite-GUM-source.json',source(a,r))}catch(e){notice(e.message)}});node(bar,'a','Uncertainty ↗').href='uncertainty.html';node(p,'p','Save your register, then choose Import results in Uncertainty and select the GUM source JSON. Confirm all other due checks before use.')}
 catch{node(p,'p','Transfer requires the latest accepted certificate, in-service status and a current calibration due date with no overdue tasks.')}
 }
 }
}
function render(){
 draft=false;notice((example?'Example register · ':'')+(dirty?'Unsaved changes · Save JSON.':''));
 $('tryEq').hidden=!!assets.length&&!example;$('tryEq').textContent=example?'Clear example':'Try example';
 $('saveEq').disabled=$('exportEq').disabled=!assets.length;
 const sched=schedule(assets),stats=$('stats');stats.replaceChildren();
 for(const [t,n] of [['Equipment',assets.length],['Overdue tasks',sched.filter(r=>r.state==='Overdue').length],['Due today or soon',sched.filter(r=>['Due today','Due soon'].includes(r.state)).length],['On hold',assets.filter(a=>a.use==='On hold').length]]){
 const p=node(stats,'div');node(p,'strong',n);node(p,'span',t)
 }
 const tabs=$('views');tabs.replaceChildren();
 ['Register','Schedule','Calibration','Checks','Maintenance','History'].forEach((t,i)=>{
 const b=btn(tabs,t,()=>go(i));b.className='tab'+(i===tab?' active':'');b.setAttribute('aria-pressed',i===tab);b.dataset.help=b.title=['Find equipment and update status.','Review due dates across active and held items.','Review a certificate and its uncertainty.','Log an intermediate verification.','Record work and post-service checks.','Review previous entries and export a GUM component.'][i]
 });
 screen.replaceChildren();if(tab<2)return listing(tab===1);
 if(!assets.length){node(screen,'p','Add equipment first or choose Try example.');return}
 selected=selected||assets[0];
 const pick=node(node(screen,'label','Equipment'),'select');pick.dataset.help='Select the instrument for this entry.';
 assets.forEach((a,i)=>pick.add(new Option(a.id+' · '+a.name,i)));pick.value=assets.indexOf(selected);
 pick.onchange=()=>{const i=+pick.value;go(tab,assets[i]);pick.value=assets.indexOf(selected)};
 node(screen,'p',selected.use+' · '+selected.owner+' · '+selected.place);
 if(tab===5)return history(selected);
 if(selected.use==='Retired'){node(screen,'p','Retired equipment · update status before recording work.');return}
 const i=tab-2;node(screen,'p','A pending or adverse result places equipment on hold. Release requires a separate status update with supporting evidence. Record activities in date order. A blank next date clears this schedule.');
 form(kinds[i],specs(i),{when:today()},r=>add(selected,{kind:kinds[i],...r}))
}
function exampleAsset(){
 const day=n=>new Date(Date.parse(today())+n*86400000).toISOString().slice(0,10);
 if(globalThis.MLSector?.id==="petroleum"){const a={id:'PET-D01',name:'Oil density meter',serial:'PET-001',place:'Petroleum laboratory',owner:'Quality Manager',use:'In service',cal:'',check:day(5),service:day(35),basis:'PET-M01',approval:'PET-024 · DEMO',log:[]};
 add(a,{kind:kinds[0],when:day(-30),next:day(90),by:'PET-QA',ref:'PET-C01',point:'850 kg/m³ · 40 °C',unit:'kg/m³',U:'0.1',k:'2',trace:'PET-C01 · CRM-850',criteria:'PET-M01',result:'850.02 kg/m³',decision:'Accepted',reviewer:'PET-QA',follow:''});return a}
 else if(globalThis.MLSector?.id==="microbiology"){
 const a={id:'MB-T01',name:'Microbiology report timer',serial:'MB-001',place:'Microbiology',owner:'Quality Manager',use:'In service',cal:'',check:day(5),service:day(35),basis:'MB-QA-07',approval:'MB-QA · DEMO',log:[]};
 add(a,{kind:kinds[0],when:day(-30),next:day(90),by:'MB-QA',ref:'MB-C01',point:'30 min',unit:'min',U:'0.04',k:'2',trace:'MB-C01 · 30 min',criteria:'MB-QA-07',result:'30.01 min',decision:'Accepted',reviewer:'MB-QA',follow:''});
 return a
 }

 const a={id:'DEMO-B01',name:'Analytical balance',serial:'Sample 01',place:'Room A',owner:'Shift lead',use:'In service',cal:'',check:day(5),service:day(35),basis:'Illustration only. Review maintenance status before use.',approval:'Example supervisor · training record',log:[]};
 add(a,{kind:kinds[0],when:day(-30),next:day(90),by:'Example provider',ref:'DEMO-C01',point:'100 g load',unit:'mg',U:'0.12',k:'2',trace:'Simulated scope and reference mass chain',criteria:'Training example only',result:'Illustrative data only',decision:'Accepted',reviewer:'Demo lead',follow:''});
 return a
}
$('newAsset').onclick=()=>{if(example)return notice('Clear the example before adding real equipment.');edit()};
$('tryEq').onclick=()=>{if(!discard()||dirty&&!confirm('Discard example changes?'))return;example=!example;assets=example?[exampleAsset()]:[];selected=assets[0];tab=example?5:0;dirty=false;render()};
$('saveEq').onclick=()=>{if(draft)return notice('Record or cancel the unfinished entry first.');download('Metrilite-equipment-'+today()+'.json',{schema,assets});dirty=false;notice('Download requested. Confirm the file was saved before leaving.')};
$('exportEq').onclick=()=>download('Metrilite-schedule-'+today()+'.csv',csv(assets),true);
$('loadEq').onclick=()=>$('fileEq').click();
$('fileEq').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 try{const list=read(JSON.parse(await f.text()));if((assets.length||draft)&&!confirm('Replace the open register and any unfinished entry? Unsaved work will be lost.'))return;
 assets=list;selected=list[0];dirty=false;example=false;tab=0;render();notice('Register opened.')}catch{notice('Cannot open this register. Check the file type, dates, activities and equipment IDs. Current data is unchanged.')}
};
window.addEventListener('beforeunload',e=>{if(dirty||draft){e.preventDefault();e.returnValue=''}});
render()
})();
