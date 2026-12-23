(()=>{
if(globalThis.MLSector){
 const list=auditModels.filter(m=>MLSector.allows(m.page));
 for(const m of list)m.samples=MLSector.samples(m.page,m.samples);
 auditModels.splice(0,auditModels.length,...list);
}
const $=id=>document.getElementById(id),docs=[],has=v=>!!v.trim();
const capKeys=['contain','extent','correction','why1','why2','why3','why4','why5','people','method','equipment','materials','measurement','environment','cause','proof','prevention','target','reviewDate','decision'];
function checkCap(c){
 if(!c||!capKeys.every(k=>typeof c[k]==='string')||!['Pending','Effective','Ineffective'].includes(c.decision))throw Error('Invalid investigation');
 if(c.reviewDate&&(!/^[1-9]\d{3}-\d\d-\d\d$/.test(c.reviewDate)||new Date(c.reviewDate).toISOString().slice(0,10)!==c.reviewDate))throw Error('Invalid date');
 return c
}
function capReady(r){
 const c=r.capa;if(!c)return true;
 const now=new Date(),day=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
 return c.decision==='Effective'&&c.reviewDate<=day&&['contain','extent','correction','cause','proof','target','reviewDate'].every(k=>c[k].trim())
}
const capLabels=[
 ['Immediate containment','How was further impact limited while the issue was investigated?'],
 ['Extent and impact','Which other reports, batches, sites or customers may be affected? Record the review boundary.'],
 ['Correction','What fixed the detected problem? Record the date and evidence reference.'],
 ...Array.from({length:5},(_,i)=>['Why '+(i+1),i?'Why did the preceding condition occur? Cite the evidence.':'Why did the finding occur? Identify a condition you can check.']),
 ['People','Consider handover, training and workload.'],
 ['Method','Look for unclear steps, outdated versions or a missing check.'],
 ['Equipment','Consider settings, maintenance or instrument failure.'],
 ['Materials','Check identity, suitability, storage and traceability.'],
 ['Measurement','Consider calibration, sampling, calculations and units.'],
 ['Environment','Consider temperature, vibration, access or interruptions.'],
 ['Verified root cause(s)','Which underlying conditions explain the finding? Distinguish contributors from confirmed causes.'],
 ['Evidence for the cause','What did you test? Include record IDs, results and alternatives ruled out.'],
 ['Prevention elsewhere','Where else could this recur? Record any wider change or the reason none is needed.'],
 ['Effectiveness criterion','Define a measurable outcome, sample size, review window and acceptance rule before verification.'],
 ['Actual review date','When did the reviewer assess the outcome against the criterion?'],
 ['Effectiveness decision','Choose Effective only after verifying results. Ineffective keeps the action open.']
];
const stages=[
 ['Correction','Limit impact and correct the immediate problem.',0,3],
 ['5 Whys','Trace one causal chain. Stop when evidence runs out. Five is a guide, not a quota.',3,8],
 ['Fishbone','Explore possible contributors by category. Test each relevant idea before accepting a cause.',8,14],
 ['Root cause','Record supported causes and link them to the corrective action above.',14,17],
 ['Verification','Compare the observed results in closure evidence above with your criterion. If ineffective, revise the action and repeat the review.',17,20]
];
function report(row){
 const {doc,r,role,title}=row,c=r.capa,a=doc.d.meta;
 const escape=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const pair=(name,v)=>'<dt>'+escape(name)+'</dt><dd>'+escape(v||'—')+'</dd>';
 const section=(name,fields)=>'<h2>'+escape(name)+'</h2><dl>'+fields.map(([k,v])=>pair(k,v)).join('')+'</dl>';
 const fields=doc.m.fields.map((k,i)=>[['Status','Audit evidence','Finding','Corrective action','Responsible person','Due date','Effectiveness evidence','Reviewer'][i],r[k]]);
 return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Metrilite · Investigation report</title><style>body{max-width:760px;margin:5% auto;padding:0 5%;font:16px/1.55 system-ui;color:#162942;overflow-wrap:anywhere}h2{border-top:1px solid #ccd9e7;padding-top:12px;font-size:19px;color:#135889}dt{font-weight:650;break-after:avoid}dd{margin:3px 0 15px;white-space:pre-wrap}h2{break-after:avoid}@media print{body{margin:0;font-size:11pt}}</style><body>Metrilite · '+today()+'<h1>Investigation report</h1>'+
 section('ISO '+doc.m.num+' · '+r.clause+' · '+title,[['Scope',a.scope],['Audit date',a.auditDate],['Auditor',a.auditor],['Worksheet',role],['Review status',state(row).reviewed?'Review recorded':'Open'],...fields.slice(0,3)])+
 stages.map(([name,help,lo,hi],j)=>section(name,[...capKeys.slice(lo,hi).map((k,i)=>[capLabels[i+lo][0],c[k]]),...(j===3?fields.slice(3,6):j===4?fields.slice(6):[])])).join('')+
 '<p>Independent working record. Confirm evidence and approval under your own procedure.</p></body></html>'
}
function investigation(form,row){
 const {r,doc}=row;
 const panel=node(form,'div','','cap19'),controls=node(panel,'div','','controls');
 const start=button(controls,'Start CAPA investigation',()=>{r.capa=Object.fromEntries(capKeys.map(k=>[k,k==='decision'?'Pending':'']));doc.dirty=true;overview();build()});
 start.type='button';
 function build(){
 start.hidden=true;
 const c=r.capa;
 node(panel,'h3','Root cause & effectiveness');
 node(panel,'p','Use either analysis tool or both. Changes to the finding or investigation reset an effective decision. All investigation fields stay in the audit JSON.');
 const tabs=node(panel,'div','','tabs'),area=node(panel,'div'),sections=[],buttons=[];
 function select(j){sections.forEach((p,i)=>{p.hidden=i!==j;buttons[i].className='tab'+(i===j?' active':'');buttons[i].setAttribute('aria-pressed',String(i===j))})}
 const msg=node(panel,'p');msg.setAttribute('role','status');
 const update=()=>{
 const missing=[...['evidence','issue','action','owner','due','closure','reviewer'].filter(k=>!r[k].trim()).map(k=>({issue:'finding',closure:'effectiveness evidence'}[k]||k)),...['contain','extent','correction','cause','proof','target','reviewDate'].filter(k=>!c[k].trim()).map(k=>capLabels[capKeys.indexOf(k)][0])];
 msg.textContent=state(row).reviewed?'Review recorded. Save the audit JSON.':(c.decision==='Ineffective'?'Ineffective · revise the corrective action. ':'Open · ')+(missing.length?'Complete '+missing.join(', ')+'. ': '')+(c.reviewDate>today()?'Review date is in the future. ': '')+(c.decision==='Pending'?'Decision pending.':'')
 };
 for(const [j,[name,help,lo,hi]] of stages.entries()){
 const b=button(tabs,name,()=>select(j));b.type='button';b.title=help;b.dataset.help=help;buttons.push(b);
 const p=node(area,'div');sections.push(p);node(p,'p',help);
 const grid=node(p,'div','',j===2?'bones19':j===1?'why19':'grid18');
 for(let i=lo;i<hi;i++){
 const k=capKeys[i],[title,hint]=capLabels[i],l=node(grid,'label',title),input=node(l,k==='decision'?'select':k==='reviewDate'?'input':'textarea');
 if(k==='decision'){for(const v of ['Pending','Effective','Ineffective'])input.add(new Option(v,v));form.outcome=input}
 else if(k==='reviewDate'){input.type='date';input.min='1000-01-01';input.max=today()}
 else input.placeholder=hint;
 input.title=hint;input.dataset.help=hint;input.value=c[k];
 input.oninput=()=>{if(k==='reviewDate'&&(!input.validity.valid||!valid(input.value))){c[k]='';return}c[k]=input.value};
 }
 }
 select(0);form.checkInvestigation=update;update();
 const bar=node(panel,'div','','controls');
 button(bar,'Download report',()=>download('Investigation-'+doc.m.num+'-'+r.clause.replace(/[^A-Za-z0-9.-]/g,'')+'.html',report(row),'text/html;charset=utf-8')).type='button';
 button(bar,'Save audit JSON',()=>save(doc)).type='button';
 node(panel,'p','Open the downloaded report to print or save as PDF. Only the JSON can resume the investigation.')
 }
 if(r.capa)build()
}
function today(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function valid(v){return v===''||typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)&&!v.startsWith('0000')&&new Date(v).toISOString().slice(0,10)===v}
function read(d){
 // Migrate the previous field label only on imported audit metadata.
 if(typeof d?.meta?.sectorExample==='string')d.meta.sectorExample=d.meta.sectorExample.replace(/^(Microbiology|Petroleum) testing$/,'$1');
 const m=auditModels.find(x=>x.schema===d.schema),w=d.worksheets,a=d.meta;
 if(!m||!m.meta.every(k=>typeof a[k]==='string')||!m.samples.includes(a.sectorExample)||!valid(a.auditDate)||!Array.isArray(w)||!(w.length===3||w.length===4&&m.num==='17025')||!Number.isInteger(d.role)||!w[d.role]||!m.sections.includes(d.section))throw Error();
 const key=JSON.stringify([m.num,a.scope.trim(),a.auditor.trim(),a.auditDate]),doc={key,d,m,dirty:false};
 doc.rows=w.flatMap(({role,records},i)=>{
  if(role!==m.roles[i]||!Array.isArray(records)||records.length!==m.items.length)throw Error();
  return records.map((r,j)=>{
   if(!m.fields.every(k=>typeof r[k]==='string')||!valid(r.due)||r.clause!==m.items[j][0]||!m.statuses.includes(r.status))throw Error();
   if(r.capa!==undefined)checkCap(r.capa);return {r,role,doc,title:m.items[j][1]}
  })
 });
 return doc
}
function state({r}){
 const nc=r.status==='Nonconforming',pending=r.status==='Not assessed',gap=!pending&&!has(r.evidence);
 const reviewed=nc&&capReady(r)&&!gap&&[r.issue,r.owner,r.due,r.action,r.closure,r.reviewer].every(has);
 const open=nc&&!reviewed,late=open&&!!r.due&&r.due<today();
 return {nc,open,late,reviewed,pending,gap,done:!pending&&!gap&&!open}
}
function match(row,idx,num,role,q){
 const {r,doc}=row,s=state(row);
 return (!num||num===doc.m.num)&&(!role||role===row.role)&&[s.open,s.late,s.open&&!has(r.owner),s.open&&!r.due,s.nc,s.reviewed,s.gap,s.pending,true,!!r.capa&&s.nc][idx]&&[row.title,row.role,globalThis.mlText?.(row.title),globalThis.mlText?.(row.role),...Object.values(r.capa||{}),...Object.values(doc.d.meta),...Object.values(r)].join(' ').toLowerCase().includes(q.trim().toLowerCase())
}
const rows=()=>docs.flatMap(d=>d.rows);
function node(parent,tag,text='',cls=''){const el=document.createElement(tag);el.textContent=text;el.className=cls;parent.append(el);return el}
function button(p,t,fn){const b=node(p,'button',t);b.onclick=fn;return b}
function link(p,m,t){node(p,'a',t).href=m.page}
function notice(t){$('notice18').textContent=t}
function download(name,content,type){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function save(doc){
 download('Metrilite-'+doc.m.num+'-'+(doc.d.meta.auditDate||today())+'-updated.json',JSON.stringify(doc.d,null,2),'application/json');
 doc.dirty=false;overview();notice('Download requested. Confirm the JSON was saved before leaving.')
}
function overview(){
 const list=rows().map(state),n=k=>list.filter(x=>x[k]).length;
 const box=$('metrics');box.replaceChildren();
 for(const [v,t] of [[list.length?n('done')+' / '+list.length:'—','Reviews recorded'],[n('nc'),'Nonconformities'],[n('open'),'Open actions'],[n('late'),'Overdue']]){
 const el=node(box,'div','','metric');node(el,'strong',v);node(el,'span',t)}
 const src=$('sources18');src.replaceChildren();
 for(const doc of docs){
 const a=doc.d.meta,p=node(src,'article'),count=doc.rows.filter(x=>state(x).done).length;
 node(p,'h3','ISO '+doc.m.num+' · '+(a.scope||'Untitled scope')+(doc.dirty?' · Unsaved edits':''));
 node(p,'p',[a.auditDate||'Undated',a.auditor||'No auditor',count+' of '+doc.rows.length+' recorded',doc.rows.filter(x=>state(x).open).length+' open'].join(' · '));
 const bar=node(p,'progress');bar.max=doc.rows.length;bar.value=count;bar.setAttribute('aria-label','Reviews recorded for ISO '+doc.m.num);
 const controls=node(p,'div','','controls');button(controls,'Save audit JSON',()=>save(doc));
 button(controls,'Remove',()=>{if(doc.dirty&&!confirm('Discard unsaved edits to this audit?'))return;docs.splice(docs.indexOf(doc),1);refresh();notice('Removed from this tab.')});link(controls,doc.m,'Open checklist →')
 }
 const links=node(src,'div','','grid18');
 for(const m of auditModels)if(!docs.some(d=>d.m===m)){
 const p=node(links,'article');link(p,m,'ISO '+m.num+' →');node(p,'p',m.label)}
}
let limit=20;
const filtered=()=>rows().filter(x=>match(x,$('view18').selectedIndex,$('iso18').value,$('role18').value,$('find18').value)).sort((a,b)=>(a.r.due||'z').localeCompare(b.r.due||'z'));
function queue(){
 const list=filtered(),p=$('queue18');p.replaceChildren();
 $('count18').textContent=!docs.length?'Open a saved audit to see its records.':list.length?'Showing '+Math.min(limit,list.length)+' of '+list.length+' · Earliest due first':'No matching records. Try another view.';
 $('more18').hidden=list.length<=limit;$('csv18').disabled=!list.length;
 for(const row of list.slice(0,limit)){
 const {r,doc,role,title}=row,s=state(row),a=node(p,'article','',s.late?'late':'');
 node(a,'h3','ISO '+doc.m.num+' · '+r.clause+' · '+title);
 node(a,'p',[doc.d.meta.scope,doc.d.meta.auditDate,doc.d.meta.auditor,role].filter(Boolean).join(' · ')).dataset.local='';
 if(s.nc){
 const status=node(a,'p',s.reviewed?'Review recorded':s.late?'Overdue':'Open action');
 for(const [val,fallback] of [[r.owner,'Unassigned'],[r.due,'No due date'],[r.issue,'']]){
 if(!val&&!fallback)continue;
 node(status,'span',' · ').dataset.local='';
 const part=node(status,'bdi',val||fallback);if(val)part.dataset.local='';
 }
 }else{node(a,'p',r.status+(s.gap?' · Missing evidence':''));}
 if(!s.nc&&!s.gap)continue;
 const detail=node(a,'details');node(detail,'summary',s.nc?r.capa?'Continue CAPA · '+r.capa.decision:'Edit action or start CAPA':'Record evidence');
 const form=node(detail,'form'),grid=node(form,'div','','grid18'),inputs={};
 for(const [k,t] of Object.entries({evidence:r.status==='Not applicable'?'Reason for exclusion':'Audit evidence',issue:'Finding',action:'Corrective action',owner:'Responsible person',due:'Due date',closure:'Closure and effectiveness evidence',reviewer:'Reviewer'})){
 if(!s.nc&&k!=='evidence')continue;
 const l=node(grid,'label',t),el=inputs[k]=node(l,k==='due'?'input':'textarea');if(k==='due'){el.type='date';el.max='9999-12-31'}el.value=r[k];el.title='Enter '+t.toLowerCase()+' for clause '+r.clause;el.dataset.help=el.title;
 }
 if(s.nc)investigation(form,row);node(form,'p','Edits update this tab as you type. Finish editing to refresh the queue, then save the audit JSON above. Enter review details only after verification.');
 node(form,'button','Finish editing').type='submit';
 form.oninput=event=>{
 if(inputs.due&&(!valid(inputs.due.value)||inputs.due.validity.badInput))return;
 for(const [k,el] of Object.entries(inputs))r[k]=el.value;
 if(r.capa&&event&&event.target!==form.outcome){r.capa.decision='Pending';form.outcome.value='Pending'}
 form.checkInvestigation?.();doc.dirty=true;overview()
 };
 form.onsubmit=e=>{e.preventDefault();if(inputs.due&&!valid(inputs.due.value))return;form.oninput();refresh();notice('ISO '+doc.m.num+' · '+r.clause+' updated. Save the revised JSON under Audit files.');$('notice18').scrollIntoView({block:'center'})
 }
 }
}
function refresh(){overview();queue()}
function csv(list){
 const cell=v=>'"'+(/^\s*[=+@-]/.test(v)?"'":'')+v.replaceAll('"','""')+'"';
 return [['Standard','Scope','Audit date','Auditor','Role','Clause','Subject','Status','Evidence','Finding','Action','Owner','Due','Closure','Reviewer','Tracking','CAPA decision','Root cause','Review date'],...list.map(row=>{
 const {r,doc,role,title}=row,a=doc.d.meta,s=state(row);return ['ISO '+doc.m.num,a.scope,a.auditDate,a.auditor,role,r.clause,title,...doc.m.fields.map(k=>r[k]),s.late?'Overdue':s.open?'Open':s.reviewed?'Review recorded':s.gap?'Missing evidence':s.pending?'Pending':'Recorded',row.r.capa?.decision||'',row.r.capa?.cause||'',row.r.capa?.reviewDate||'']
 })].map(line=>line.map(cell).join(',')).join('\r\n')
}
$('csv18').onclick=()=>download('Metrilite-queue-'+today()+'.csv','\ufeff'+csv(filtered()),'text/csv;charset=utf-8');
$('demo19').onclick=()=>{
 if(docs.length){notice('Remove loaded audits before trying the example. Save any changes first.');return}
 const m=auditModels[0],d={schema:m.schema,role:0,section:'4',meta:{scope:'DEMO · Balance checks',auditor:'Example only',sectorExample:m.samples[0],auditDate:today()},worksheets:m.roles.slice(0,3).map(role=>({role,records:m.items.map(([clause])=>({clause,...Object.fromEntries(m.fields.map(k=>[k,k==='status'?'Not assessed':'']))}))}))};
 const r=d.worksheets[0].records.find(r=>r.clause===(globalThis.MLSector?.id==="petroleum"?'7.5.1':globalThis.MLSector?.id==="microbiology"?'7.8.8.2':m.num==='15189'?'6.4.7':'6.4.10'));Object.assign(r,{status:'Nonconforming',issue:'A required intermediate balance check was missed.',evidence:'Demonstration log B-12 shows a gap on shift change.',owner:'Shift lead',due:today(),action:'Assign a backup and require handover confirmation.'});
 if(m.num==='15189'){
 d.meta.scope='DEMO · Analyzer records';r.issue='The analyzer maintenance record is incomplete.';r.evidence='The demonstration log lacks a service entry for analyzer A-12.';r.action='Reconcile the log with the service report and verify record completeness.'
 }
 if(globalThis.MLSector?.id==="microbiology"){
 d.meta.scope='DEMO · Microbiology · MB-QA-07';
 Object.assign(r,{issue:'The amended microbiology report does not identify the original report.',evidence:'MB-024-R1 · MB-024',owner:'Quality Manager',action:'Check the report ID, review date, authorized signatory and amendment history.'})
 }
 if(globalThis.MLSector?.id==='petroleum'){
 d.meta.scope='DEMO · PET-024 · ISO 12185:2024';
 Object.assign(r,{issue:'The oil density record lacks the measurement temperature.',evidence:'PET-024 · PET-D01',owner:'Quality Manager',action:'Trace the oil density report to its temperature record, instrument certificate and approval.'})
 }
 const sample=read(d);sample.demo=true;docs.push(sample);$('view18').selectedIndex=0;for(const id of ['iso18','role18','find18'])$(id).value='';refresh();
 const detail=$('queue18').querySelector('details');detail.open=true;detail.querySelector('.cap19 button').click();docs[0].dirty=false;overview();detail.scrollIntoView({block:'start'});notice('Example only. Remove this audit before working with real records.')
};
$('addFiles').onclick=()=>$('files18').click();
$('files18').onchange=async e=>{
 const files=Array.from(e.target.files),notes=[];
 if(docs.some(doc=>doc.demo)){notice('Remove the example before opening real records.');e.target.value='';return}e.target.value='';
 for(const f of files)try{
 const doc=read(JSON.parse(await f.text()));
 if(docs.some(x=>x.key===doc.key)){notes.push(f.name+' already represented. Remove the loaded copy to replace it.');continue}
 docs.push(doc);notes.push(f.name+' opened.')
 }catch{notes.push(f.name+' skipped. Choose a valid Metrilite role audit JSON.')}
 refresh();notice(notes.join(' '))
};
for(const m of auditModels)$('iso18').add(new Option('ISO '+m.num,m.num));
for(const r of new Set(auditModels.flatMap(m=>m.roles)))$('role18').add(new Option(r,r));
for(const id of ['view18','iso18','role18','find18'])$(id).oninput=()=>{limit=20;queue()};
$('more18').onclick=()=>{limit+=20;queue()};
window.addEventListener('beforeunload',e=>{if(docs.some(d=>d.dirty)){e.preventDefault();e.returnValue=''}});
refresh()
})();
