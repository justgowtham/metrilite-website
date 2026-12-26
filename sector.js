(()=>{
const id=new URLSearchParams(location.search).get('sector')||(/\/(?:petroleum|supplier-audit)(?:\.html)?$/.test(location.pathname)?'petroleum':null)||(/\/microbiology(?:\.html)?$/.test(location.pathname)?'microbiology':null);
const profiles={
 petroleum:['Petroleum','petroleum audit supplier-audit','mass volume pressure prefix',[9],['Oil density · 40 °C','ISO 12185:2024 · PET-D01','kg/m³'],{audit:[0],'supplier-audit':[0]}],
 microbiology:['Microbiology','microbiology audit medical-audit','mass volume prefix',[9],['Microbiology · report release delay','MB-QA-07 · authorization to release','min'],{audit:[6],'medical-audit':[2]}],
 clinical:['Medical & Clinical','dilution standards calibration validation limits materials medical-audit','clinical concentration mass volume pressure prefix',[1],['Glucose control','Enzymatic assay','mmol/L'],{'medical-audit':'*'}],
 mechanical:['Mechanical & Metrology','calibration audit','length pressure force mass volume prefix',[2,3],['Gauge block length','Comparator measurement','mm'],{audit:[1]}],
 food:['Food & Agriculture','dilution materials standards chemistry mobile-phase calibration validation limits audit food-audit','concentration mass volume length pressure prefix',[7],['Residue in flour','LC–MS/MS','µg/kg'],{audit:[2],'food-audit':'*'}],
 chemical:['Chemical & Environmental','dilution materials standards chemistry mobile-phase calibration validation limits audit ems-audit water','concentration mass volume pressure prefix',[8,6],['Nitrate in water','Ion chromatography','mg/L'],{audit:[3],'ems-audit':[0,4]}],
 manufacturing:['Manufacturing & Engineering','calibration audit qms-audit safety-audit','length force pressure mass volume prefix',[5],['Shaft diameter','Micrometer inspection','mm'],{audit:[4],'qms-audit':[0,4],'safety-audit':[1,5]}],
 products:['Commercial Products','dilution materials standards chemistry mobile-phase calibration validation limits audit qms-audit','mass length volume force pressure concentration prefix',[4],['Package net mass','Gravimetric check','g'],{audit:[5],'qms-audit':[1,5]}]
};
if(!Object.hasOwn(profiles,id))return;
const [name,extra,cats,fields,qc,audits]=profiles[id],units=cats.split(' ');
const page=location.pathname.split('/').pop().replace(/\.html$/,'');
const pages=new Set(('tools workspace documents-library guides uncertainty-guide privacy editorial contact metrilite-unit-converter statistics methods comparison outliers uncertainty decision type-a quality proficiency equipment volume-calibration dashboard '+extra).split(' '));
if(!['mechanical','microbiology'].includes(id))pages.add('suitability');
if(units.includes('concentration'))pages.add('concentration-guide');
if(['clinical','chemical','food','products','petroleum'].includes(id))pages.add('backcalc').add('mass-spec').add('titration');
const key=u=>u.split(/[?#]/)[0].replace(/\.html$/,'');
const allows=u=>pages.has(key(u));
if(id==='microbiology'||id==='petroleum')pages.delete('documents-library');
function route(u){
 if(id==='petroleum'&&key(u)==='documents-library')u='petroleum.html#documents';
 if(id==='microbiology'&&key(u)==='documents-library')u='microbiology.html#documents';
 if(!/^[a-z-]+\.html(?:[?#]|$)/.test(u)||key(u)==='index')return u;
 if(!allows(u))return null;
 const url=new URL(u,'https://local.invalid/');
 url.searchParams.set('sector',id);
 return url.pathname.slice(1)+url.search+url.hash;
}
const samples=(file,arr)=>id==='petroleum'&&key(file)==='audit'?['Petroleum']:arr.filter((_,i)=>audits[key(file)]==='*'||audits[key(file)]?.includes(i));
const physical=['mechanical','manufacturing'].includes(id);
const gum=['mechanical','manufacturing','products'].includes(id);
const unitNames={clinical:'Clinical chemistry',length:'Length',mass:'Mass',pressure:'Pressure',volume:'Volume',force:'Force & torque',prefix:'SI prefixes',concentration:'Concentration'};
const copy={
 guides:['Calculation guides',units.includes('concentration')?'Concentration conversions and certificate uncertainty':'Certificate uncertainty'],
 'metrilite-unit-converter':['Unit converter',units.map(u=>unitNames[u]).join(' · ')+'.'],
 dashboard:['Audit dashboard','Review sector checklists and follow corrective actions through closure.'],
 quality:['Control charts','Track individual results against mean, warning limits and control limits.'],
 uncertainty:['Measurement uncertainty',gum?'Build a GUM budget from calibration, repeatability and other sources.':'Review precision and bias or build a component budget.'],
 'qms-audit':['Quality management audit','ISO 9001 · Review quality processes and evidence.']
};
if(physical)copy.calibration=['Calibration curve','Fit instrument readings to reference values and review bias and residuals.'];
if(id!=='chemical')copy.validation=['Precision & recovery','Evaluate repeatability, intermediate precision, reference materials and recovery.'];
function search(rows){
 return rows.filter(r=>allows(r[1])&&key(r[1])!=='tools').map(([label,u,tags])=>{
 const c=copy[key(u)];
 const keywords={dashboard:' ISO CAPA audits corrective action findings',quality:' QC individuals Shewhart SD charts',uncertainty:' GUM budget bias precision',calibration:' weighted regression slope intercept'};

 return [c?.[0]||label,u,c?c[1]+(keywords[key(u)]||'')+(key(u)==='metrilite-unit-converter'&&units.includes('concentration')?' ppm ppb mg/kg':'')+(key(u)==='validation'?' validation':''):tags,name]
 });
}
globalThis.MLSector={id,name,fields,units,qc,allows,route,samples,search,copy,gum,physical,page,pages};
if(typeof document==='undefined')return;
const $=s=>document.querySelector(s);
const style=document.createElement('style');
 document.documentElement.classList.add('sectorLoading');
 window.addEventListener('load',()=>document.documentElement.classList.remove('sectorLoading'));
style.textContent='.sectorLoading main{visibility:hidden}.sectorNav{display:flex;flex-wrap:wrap;align-items:center;gap:8px 22px;padding-block:18px 0;font-size:14px}.sectorNav a:first-child{margin-right:auto;font-weight:650}.sectorNav a:hover{text-decoration:underline}.sectorNav a:last-child{opacity:.82}[data-outside]{display:none!important}';
document.head.append(style);
function fix(a){
 if(a.hasAttribute('data-exit')||a.hasAttribute('download'))return;
 const u=a.getAttribute('href');if(!u)return;
 const next=route(u);
 if(next===null){a.setAttribute('data-outside','');a.removeAttribute('href')}
 else if(next!==u)a.setAttribute('href',next);
}
function scan(n){if(n.nodeType!==1)return;if(n.matches('a[href]'))fix(n);n.querySelectorAll('a[href]').forEach(fix)}
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(a)fix(a)},true);
document.addEventListener('DOMContentLoaded',()=>{
 const nav=document.createElement('nav');nav.className='wrap sectorNav';nav.setAttribute('aria-label','Sector navigation');
 nav.innerHTML='<a href="tools.html">‹ '+name+'</a><a href="index.html#sectors">Switch sector</a><a data-exit href="tools.html">All tools ↗</a>';
 $('header').after(nav);
 if(!pages.has(page)){
 $('main').replaceChildren();const p=document.createElement('p');p.textContent='This page is outside '+name+'. Choose your sector tools above or open All tools.';$('main').append(p);
 }else{
 document.title=name+' · '+document.title;
 $('#search').placeholder=id==='microbiology'?'Search this sector':'Search '+name;
 if(page.endsWith('audit')||page==='dashboard'){
 const crumb=$('a[href="tools.html#quality"]');if(crumb){crumb.href='tools.html#checklists';crumb.textContent='Audit checklists'}
 }
 if(page==='equipment'&&id==='clinical'){
 const a=$('a[href="audit.html"]');if(a){a.href='medical-audit.html';a.textContent='ISO 15189 · Medical laboratory checklist'}
 }
 if(page==='type-a'||page==='limits')$('#units').placeholder='e.g. '+qc[2];
 if(page==='uncertainty'){
 $('[data-view="guide"]').textContent='Sector guidance';
 if(fields.length===1)$('#field').parentElement.hidden=true;
 if(physical){
 $('[data-view="top"]').remove();
 document.querySelectorAll('#demoModel option:not([value="gum"])').forEach(o=>o.remove());
 $('#demoModel').value='gum';
 $('#source').textContent='Import a Type A result or equipment certificate, or enter individual components.';
 $('#pick').title='Choose a Type A result or equipment certificate JSON';
 $('#guide h2 + p')?.remove();
 document.querySelectorAll('main a[href*="nordtest"],#guide a[href*="eurachem"]').forEach(a=>a.closest('p,details')?.remove());
 }
 if(id==='clinical'){
 $('[data-view="top"]').textContent='Precision & bias';
 $('#guide h2 + p')?.remove();
 const notice=document.createElement('p');notice.textContent='For clinical results, review calibrator uncertainty and internal QC in Sector guidance. The precision and bias examples use Nordtest equations. Check suitability for your assay.';
 $('#top').prepend(notice);
 }
 }
 if(page==='quality')$('#testType').placeholder='e.g. '+qc[0];
 if(['quality','uncertainty','validation'].includes(page)&&$('#unit'))$('#unit').placeholder='e.g. '+qc[2];
 if(page==='dashboard'){
 $('main h1 + p').textContent='Track findings for '+name+' and investigate their root causes. Open older files with a different scope in All tools.';
 if(!pages.has('qms-audit'))document.querySelectorAll('main a[href*="ISO-TC"]').forEach(a=>{if(a.nextSibling?.nodeType===3)a.nextSibling.remove();a.remove()});
 }
 if(page==='metrilite-unit-converter'){
 document.querySelectorAll('[data-cat]').forEach(b=>{if(!units.includes(b.dataset.cat))b.remove()});
 const first=$('[data-cat="'+units[0]+'"]');first.parentNode.prepend(first);
 if(units[0]!=='concentration'){history.length=0;first.click()}
 }
 if(page==='workspace')$('#preferred').closest('label').hidden=true;
 }
 if(id==='petroleum'){
 $('#search').placeholder='Search this sector';
 for(const link of document.querySelectorAll('a[href^="documents-library.html"]'))link.textContent='Petroleum laboratory';
 if(page==='dashboard')$('main h1 + p').textContent=copy.dashboard[1];
 if(['statistics','type-a','quality','proficiency','equipment','uncertainty','audit','dashboard','metrilite-unit-converter'].includes(page)){
 const line=document.createElement('p'),label=document.createElement('span');label.textContent='Example data';
 line.append(label,['audit','dashboard'].includes(page)?' · PET-024 · ISO 12185:2024':page==='uncertainty'?' · PET-U01 / PET-S01':page==='metrilite-unit-converter'?' · PET-024 · 170 kg':' · PET-D01 · 40 °C · kg/m³');
 $('main h1').after(line);
 }
 if(page==='metrilite-unit-converter'){$('#amount').value='170';$('#amount').dispatchEvent(new Event('input'))}
 }
 if(id==='microbiology'){

 const contexts={
 statistics:['Report release delay','min'],
 'type-a':['Report timer verification','min'],
 quality:['Report release delay','min'],
 proficiency:['Archived proficiency results','CFU/g'],
 equipment:['Report timer verification','min'],
 'metrilite-unit-converter':['Reference mass','kg → g'],
 uncertainty:['Archived quality records','MB-QA'],
 audit:['Microbiology','MB-QA'],
 'medical-audit':['Clinical microbiology','MB-MED'],
 dashboard:['Amended reports','MB-QA']
 };
 if(contexts[page]){
 const line=document.createElement('p');
 for(const text of ['Example data','Microbiology',...contexts[page]]){
 if(line.childNodes.length)line.append(' · ');
 const span=document.createElement('span');span.textContent=text;line.append(span)
 }
 line.style.cssText='font-size:14px;line-height:1.65;color:var(--accent);overflow-wrap:anywhere';
 $('main h1').after(line);
 }
 if(page==='metrilite-unit-converter'){
 $('#amount').value='0.5';$('#amount').dispatchEvent(new Event('input'));
 }
 for(const link of document.querySelectorAll('a[href^="documents-library.html"]'))link.textContent='Microbiology quality review';
 if(page==='dashboard')$('main h1 + p').textContent=copy.dashboard[1];
 }
 scan(document.body);document.documentElement.classList.remove('sectorLoading');
 new MutationObserver(records=>{for(const r of records)if(r.type==='attributes'){if(r.target.matches('a[href]'))fix(r.target)}else r.addedNodes.forEach(scan)}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['href']});
});
})();
