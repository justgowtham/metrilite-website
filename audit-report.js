function reportData(doc,selected,mode,items,state,done,open){
 return doc.worksheets.flatMap((w,i)=>{
  if(selected!=='all'&&Number(selected)!==i)return [];
  const rs=w.records;
  const counts=[['Reviews complete',rs.filter(done).length+' / '+rs.length],['Pending reviews',rs.filter(r=>!done(r)).length],['Open findings',rs.filter(open).length]];
  for(const s of ['Conforming','Nonconforming','Not applicable','Not assessed'])counts.push([s,rs.filter(r=>r.status===s).length]);
  const entries=rs.flatMap((r,j)=>{
   const nc=r.status==='Nonconforming';
   if(mode==='summary'||mode==='findings'&&!nc||mode==='pending'&&done(r))return [];
   const lines=[['Evidence or reason for exclusion',r.evidence]];
   if(nc){
    lines.push(['Finding and impact',r.issue],['Action and cause',r.action],['Action owner',r.owner],['Due date',r.due]);
    const c=r.capa;
    if(c)lines.push(['Immediate containment',c.contain],['Extent and impact',c.extent],['Immediate correction',c.correction],['Root cause',c.cause],['Evidence for the cause',c.proof],['Preventive action',c.prevention],['Effectiveness criterion',c.target],['Review date',c.reviewDate],['Effectiveness review',c.decision,true]);
    lines.push(['Effectiveness evidence',r.closure],['Verified by',r.reviewer]);
   }
   return [{clause:r.clause,title:items[j][1],status:r.status,review:state(r),lines}];
  });
  return [{name:w.role,counts,entries}]
 })
}
function preview42(doc,standard,items,state,done,open){
 const tr=globalThis.mlText||String,body=document.body,scroll=window.scrollY;
 function el(parent,tag,text,cls){
  const n=document.createElement(tag);if(cls)n.className=cls;
  if(text!=null)n.textContent=text;parent.append(n);return n
 }
 const host=el(body,'section',null,'report42');host.dataset.local='';host.setAttribute('aria-label',tr('Audit report'));
 const tools=el(host,'div',null,'reportTools');
 const back=el(tools,'button',tr('Back to checklist'));
 function pick(label,opts,value){
  const field=el(tools,'label',tr(label)),select=el(field,'select');
  for(const [k,v] of opts)select.add(new Option(tr(v),k));
  select.value=value;select.onchange=render;return select
 }
 const who=pick('Audit role',[...doc.worksheets.map((w,i)=>[String(i),w.role]),['all','All audit roles']],String(doc.role));
 const what=pick('Report contents',[['summary','Management summary'],['findings','Findings and actions'],['pending','Pending reviews'],['full','Full checklist']],'summary');
 el(tools,'button',tr('Print / Save PDF'),'print42').onclick=()=>window.print();
 el(tools,'small',tr('Check names and evidence before sharing. Save JSON separately to resume.'));
 const page=el(host,'div',null,'paper42');page.lang='en';page.dir='ltr';page.dataset.local='';
 function pair(parent,label,value){
  const line=el(parent,'div',null,'pair42');el(line,'strong',String(label));el(line,'bdi',String(value??'').trim()||'—')
 }
 function render(){
  page.replaceChildren();
  const brand=el(page,'div',null,'brand42');el(brand,'bdi','Metrilite');el(brand,'bdi',standard);
  el(page,'h1',String('Audit report'));el(page,'h2',({summary:'Management summary',findings:'Findings and actions',pending:'Pending reviews',full:'Full checklist'})[what.value]);
  const meta=el(page,'div',null,'meta42');
  for(const [k,label] of [['scope','Audit scope'],['auditor','Auditor'],['auditDate','Audit date']])pair(meta,label,doc.meta[k]);
  el(page,'p',String('Internal review only. Completion measures recorded reviews, not certification.'),'notice42');
  const data=reportData(doc,who.value,what.value,items,state,done,open);
  for(const group of data){
   const summary=el(page,'div',null,'group42');el(summary,'h3',String(group.name));
   const stats=el(summary,'div',null,'metrics42');for(const [label,v] of group.counts)pair(stats,label,v);
   if(what.value!=='summary'&&!group.entries.length)el(summary,'p',String('No matching records'));
   for(const entry of group.entries){
    const row=el(page,'article',null,'entry42');
    const h=el(row,'h4');el(h,'bdi',entry.clause+' · '+String(entry.title));el(h,'span',String(entry.status)+' / '+String(entry.review));
    const lines=el(row,'div');for(const [label,value,translate] of entry.lines)pair(lines,label,translate?String(value):value);
   }
  }
 }
 function escape(e){if(e.key==='Escape')back.click()}
 back.onclick=()=>{window.removeEventListener('keydown',escape);host.remove();body.classList.remove('preview42');document.getElementById('report42').focus({preventScroll:true});window.scrollTo({top:scroll,behavior:'instant'})};
 render();body.classList.add('preview42');window.addEventListener('keydown',escape);window.scrollTo({top:0,behavior:'instant'});back.focus()
}
