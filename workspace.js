(()=>{
const tools=[["Supplier audit", "supplier-audit.html", "petroleum oil supplier ISO 29001", "Petroleum"], ["Petroleum calculations", "petroleum.html", "API gravity volume CTL viscosity index petroleum oil fuel lubricant viscosity density ISO 3104 12185 29001", "Petroleum"],["Microbiology quality review", "microbiology.html", "microbiology reports audit ISO 7218 19036 16140-3 15189 17025", "Microbiology"],["Everyday calculators", "everyday.html", "percentage percent change ratio split share dates days duration unit price comparison discount day-to-day day to day", "Everyday"], ["Solution chemistry", "chemistry.html", "molarity molality normality molar mass normal acid HCl sulfuric concentration equivalents purity density", "Solution preparation"], ["Mobile phase & buffers", "mobile-phase.html", "HPLC LC-MS buffer pH pKa salt aqueous acetonitrile methanol organic additive formate acetate phosphate", "Solution preparation"], ["Reference materials and reagents", "materials.html", "CRM inventory lot expiry retest purity potency stock preparation working solution", "Solution preparation"], ["Volume calibration", "volume-calibration.html", "volumetric calibration micropipette burette pipette cylinder syringe dispenser flask dilutor ISO 8655 4787 Z water glassware", "Quality control"], ["Equipment register", "equipment.html", "calibration certificate instruments maintenance verification intermediate checks traceability due", "Quality control"], ["Audit dashboard", "dashboard.html", "ISO audit findings overdue owners corrective actions CAPA progress root cause fishbone 5 whys investigation", "Quality control"], ["Workplace safety audit", "safety-audit.html", "ISO 45001 OHS PPE occupational health safety risk hazards incident checklist", "Quality control"], ["Environmental audit", "ems-audit.html", "ISO 14001 EMS waste water emissions compliance environmental checklist", "Quality control"], ["Quality management audit", "qms-audit.html", "ISO 9001 2026 QMS quality management products services suppliers manufacturing checklist", "Quality control"], ["Food safety audit", "food-audit.html", "ISO 22000 HACCP CCP PRP OPRP food agriculture recall checklist", "Quality control"], ["Medical laboratory audit", "medical-audit.html", "ISO 15189 clinical POCT patient EQA checklist", "Quality control"], ["Laboratory audit", "audit.html", "ISO IEC 17025 checklist compliance evidence nonconforming corrective action", "Quality control"], ["Proficiency testing", "proficiency.html", "PT z score En comparison laboratory", "Quality control"], ["System suitability","suitability.html","SST HPLC GC MS UV chromatography precision resolution plates tailing suitability","Quality control"], ["Control charts", "quality.html", "QC individuals shewhart control chart run history monitoring control limits", "Quality control"], ["Decision rule & guard band", "decision.html", "ISO 17025 ILAC G8 conformity specification limit acceptance uncertainty pass fail", "Method validation & uncertainty"], ["Measurement uncertainty", "uncertainty.html", "GUM Nordtest uncertainty budget field guide assessment clinical consumer product metrology type B", "Method validation & uncertainty"], ["Unit Converter", "metrilite-unit-converter.html", "ppm ppb ppt mg/kg ng/g µg/g torque force SI prefixes femto density clinical chemistry Units & measurements", "Units & measurements"], ["Dilution Calculator", "dilution.html", "solution working standard c1v1 c2v2 Solution preparation", "Solution preparation"], ["Standard Preparation", "standards.html", "intermediate stock serial dilution Solution preparation", "Solution preparation"], ["Titration", "titration.html", "standardization standardisation assay Karl Fischer KF titrant KHP NaOH AgNO3 HCl water purity acid base", "Data analysis"], ["Mass spectrometry", "mass-spec.html", "MRM dwell cycle adduct m/z LC-MS GC-MS scheduled peak", "Data analysis"], ["Instrument to final result", "backcalc.html", "extract moisture dry weight dilution factor purity salt concentration mg/kg", "Data analysis"], ["Method comparison", "methods.html", "Bland Altman Deming Passing Bablok bias agreement validation", "Data analysis"], ["Statistical tests", "comparison.html", "t-test Welch paired pooled F-test ANOVA variance p-value", "Data analysis"], ["Outlier tests", "outliers.html", "Grubbs Dixon Q Cochran C data analysis variance", "Data analysis"], ["Descriptive Statistics", "statistics.html", "median variance standard deviation standard error plot sd precision chart Data analysis", "Data analysis"], ["Calibration Curve", "calibration.html", "weighted regression linearity slope intercept r2 r² Data analysis", "Data analysis"], ["Method validation", "validation.html", "ICH Q2 specificity selectivity robustness range linearity recovery accuracy spike recovery certified reference material CRM bias repeatability intermediate precision anova rsd Method validation & uncertainty", "Method validation & uncertainty"], ["LOD & LOQ", "limits.html", "detection quantitation sensitivity blank slope Method validation & uncertainty", "Method validation & uncertainty"], ["Type A uncertainty", "type-a.html", "repeatability standard deviation sd standard error Method validation & uncertainty", "Method validation & uncertainty"], ["Water calculators", "water.html", "water calculators langelier ryznar carbonate saturation pH hardness TDS conductivity EC water calculators charge balance ion analysis ionic strength activity Davies osmotic pressure molar molecular mass water calculators sand multimedia filter ion exchange resin separation desalination RO seawater reverse osmosis cost water calculators municipal COD BOD TKN population equivalent sludge oxygen HRT levy water calculators rain roof harvesting energy heat lake pan evaporation relative humidity wind chill water calculators pipe velocity area flow process volume viscosity dynamic kinematic temperature ideal gas", "Water & environment"]];
const scope28=globalThis.MLSector,visible28=u=>!scope28||scope28.allows(u),catalog28=scope28?scope28.search(tools):tools;
const lookup=new Map(tools.map(row=>[row[1],row])),key='metrilite.workspace.v1',page=location.pathname.split('/').pop().replace(/(?:\.html)?$/,'.html'),$=id=>document.getElementById(id);
function node(p,t,text='',cls=''){const el=document.createElement(t);el.textContent=text;el.className=cls;p.append(el);return el}
function link(p,url,text){const a=node(p,'a',text);a.href=url;return a}
function button(p,text,fn,tip){const b=node(p,'button',text);b.type='button';b.title=b.dataset.help=tip;b.onclick=fn;return b}
const empty=()=>({pins:[],last:[],remember:false,sector:''});
let local=true;
function read(){
 try{
 const v=JSON.parse(localStorage.getItem(key)||'{}')||{},list=x=>Array.isArray(x)?[...new Set(x.filter(i=>lookup.has(i)))]:[];
 return {pins:list(v.pins),last:v.remember===true?list(v.last).slice(0,6):[],remember:v.remember===true,sector:['food','products','clinical','mechanical','manufacturing','chemical','microbiology','petroleum'].includes(v.sector)?v.sector:''}
 }catch{local=false;return empty()}
}
let state=read();
function say(s){if($('workMsg'))$('workMsg').textContent=local?s:'Browser storage unavailable. Changes last only on this page.'}
function save(message){try{localStorage.setItem(key,JSON.stringify(state))}catch{local=false}say(message)}
function pin(url){if(local)state=read();const add=!state.pins.includes(url);state.pins=add?[...state.pins,url]:state.pins.filter(x=>x!==url);save(lookup.get(url)[0]+(add?' added to favorites.':' removed from favorites.'))}
const resume={'equipment.html':'loadEq','materials.html':'openLots','dashboard.html':'addFiles'};
for(const url of lookup.keys())if(url.endsWith('audit.html'))resume[url]='loadAudit';
if(lookup.has(page)){
 if(state.remember){state.last=[page,...state.last.filter(x=>x!==page)].slice(0,6);save('')}
 const anchor=document.querySelector('main .eyebrow');
 if(!anchor)return;
 const row=document.createElement('span');row.style.cssText='display:inline-flex;gap:10px;align-items:center;margin-left:14px;font-size:13px;vertical-align:middle';
 anchor.after(row);
 const b=button(row,'',()=>{pin(page);sync();if(!local)b.textContent='Storage unavailable'},'Add or remove this tool from My workspace');
 b.style.cssText='font:inherit;color:var(--accent);border:1px solid var(--line);border-radius:20px;background:var(--surface);padding:6px 12px;cursor:pointer';
 function sync(){const on=state.pins.includes(page);b.textContent=on?'★ Saved':'☆ Save tool';b.setAttribute('aria-pressed',String(on))}
 sync();if(page!=='everyday.html')link(row,'workspace.html','Workspace');
 window.addEventListener('pageshow',()=>{if(local){state=read();sync()}});
 if(location.hash==='#resume'&&resume[page]&&$(resume[page])){
 const wrap=document.createElement('div');wrap.className='controls';document.querySelector('main h1').after(wrap);
 button(wrap,'Choose saved JSON',()=>$(resume[page]).click(),'Open a saved file in this tool');
 }
 return
}
if(page!=='workspace.html')return;
const shelf=$('shelf'),prefs=$('preferences'),recent=$('recentOpt'),sector=$('preferred');
const labels=['Shortcuts',scope28?'Sector tools':'All tools','Recent','Resume work'],tips=['Open favorites and your preferred directory.','Search tools and choose which to save.','Review recently opened tools on this device.','Open your saved audit, equipment or materials JSON in its original tool.'];
let tab=0,query='';
const tabs=labels.map((t,i)=>button($('workTabs'),t,()=>{tab=i;say('');render()},tips[i]));
function row(p,url){
 if(!visible28(url))return;const [title,,,group]=catalog28.find(x=>x[1]===url)||lookup.get(url),r=node(p,'div','','row22'),a=link(r,url,title);node(a,'small',group);
 const set=()=>{const on=state.pins.includes(url);b.textContent=on?'★ Saved':'☆ Save';b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',(on?'Remove from favorites · ':'Save to favorites · ')+title)};
 const b=button(r,'',()=>{pin(url);if(!tab)render();else set()},'Toggle favorite for '+title);set()
}
function render(){
 tabs.forEach((b,i)=>{b.className='tab'+(i===tab?' active':'');b.setAttribute('aria-pressed',String(i===tab))});
 recent.checked=state.remember;sector.value=state.sector;shelf.replaceChildren();
 if(!tab){
 const tiles=node(shelf,'div','','tiles22');
 for(const [url,title,desc] of scope28?[["tools.html",scope28.name,"Browse sector tools"]]:[['everyday.html','Everyday calculations','Percentages, ratios, dates & prices'],['tools.html'+(state.sector?'?sector='+state.sector:''),sector.selectedOptions[0].textContent,'Explore tools by sector']])node(link(tiles,url,title+' ↗'),'small',desc);
 node(shelf,'h2','Favorites');
 if(!state.pins.some(visible28)){
 node(shelf,'p','Save a tool to add it here. Start with these suggestions or browse the directory.');
 for(const u of ['metrilite-unit-converter.html','statistics.html','dilution.html'])row(shelf,u)
 }else state.pins.forEach(u=>row(shelf,u))
 }else if(tab===1){
 const input=node(node(shelf,'label','Find a tool'),'input');input.type='search';input.value=query;input.placeholder='Search by name, task or standard';input.dataset.help='Filter the tools below. Use Save to pin any result.';
 const list=node(shelf,'div');input.oninput=()=>{query=input.value;list.replaceChildren();for(const tool of catalog28)if(query.toLowerCase().trim().split(/\s+/).every(x=>tool.join(' ').toLowerCase().includes(x)))row(list,tool[1]);if(!list.children.length)node(list,'p','No matches. Try a shorter term.')};input.oninput()
 }else if(tab===2){
 if(!state.remember){node(shelf,'p','Recent tools are off. Enable this on a personal device to remember up to six tools.');button(node(shelf,'div','','controls'),'Enable recent tools',()=>{recent.checked=true;recent.onchange()},'Keep only tool names in this browser.')}
 else if(!state.last.some(visible28))node(shelf,'p','Open a tool and return here to see it.');
 else state.last.forEach(u=>row(shelf,u))
 }else{
 node(shelf,'p','Select the original tool, then choose your saved JSON. Files remain on your device. For combined audit follow-up, choose Audit dashboard.');
 const tiles=node(shelf,'div','','tiles22');
 for(const u of Object.keys(resume)){if(!visible28(u)||scope28&&u==="validation.html"&&scope28.id!=="chemical")continue;const a=link(tiles,u+'#resume',lookup.get(u)[0]+' ↗');node(a,'small',u==='dashboard.html'?'One or more audit files':u.endsWith('audit.html')?lookup.get(u)[2].match(/\d{4,5}/)?.[0]+' · role checklist':'Full register JSON')}
 }
}
recent.onchange=()=>{state.remember=recent.checked;if(!state.remember)state.last=[];save(state.remember?'Recent tools enabled.':'History cleared and tracking off.');render()};
sector.onchange=()=>{state.sector=sector.value;save('Directory shortcut updated.');render()};
$('clearRecent').onclick=()=>{state.last=[];save('Recent tools cleared.');render()};
$('clearWorkspace').onclick=()=>{if(!confirm('Remove favorites, recent tools and sector preference from this browser?'))return;state=empty();try{localStorage.removeItem(key)}catch{local=false}tab=0;query='';say('Workspace reset.');render()};
function reload(){if(local){state=read();render()}}
window.addEventListener('pageshow',reload);window.addEventListener('storage',e=>{if(e.key===key||e.key===null)reload()});say('');render()
})();
