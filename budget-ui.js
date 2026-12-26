(()=>{
 const $=id=>document.getElementById(id);
 const titles={known:"Standard uncertainty of bias (%)",gum:"Name, code, magnitude, sensitivity, certificate k",one:"Bias, SD, n, reference u",many:"Bias, reference u",lab:"Relative sR",spike:"Recoveries, stock u, volume u"};
 let sample=null,fromExample=false;
 $('toDecision').onclick=()=>{
 if(!record)return;
 const sector=globalThis.MLSector?.id||'';
 const target=globalThis.MLSector?.route('decision.html')||'decision.html';
 try{
 sessionStorage.setItem('ml.decision.transfer',JSON.stringify({sector,time:Date.now(),u:record.expanded,relative:record.method!=='gum',unit:record.unit,example:record.example}));
 location.assign(target+'#budget')
 }catch{location.assign(target)}
};
let view="top" ,precision="within",bias="one",record=null,mode;
 const set=(id,x)=>$(id).value=x??"";
 const val=id=>$(id).valueAsNumber;
 const status=t=>$("source").textContent=t;
 
 uncertaintyGuide.forEach(([name],i)=>(!globalThis.MLSector||MLSector.fields.includes(i))&&$("field").add(new Option(name,i)));
 const sector=new URLSearchParams(location.search).get("field");
 set("field",globalThis.MLSector?.fields[0]||({clinical:1,mechanical:2,products:4,manufacturing:5,chemical:8,food:7})[sector]||0);
 function advise(){
 const [,title,note,refs]=uncertaintyGuide[+$("field").value];
 $("advice").textContent=title;$("why").textContent=note;
 $("sources").innerHTML=refs.map(key=>'<a target="_blank" rel="noopener" href="'+fieldRefs[key][1]+'">'+fieldRefs[key][0]+'</a>').join(" · ");
 $("scope").textContent="Select a calculation tab when ready. Your inputs stay in place.";
 }
 $("field").onchange=advise;advise();
 function part(name="",kind="B",amount="",c=1,d=""){
 const row=document.createElement("div");row.className="part";
 row.innerHTML='<div class="group"><label>Source<input maxlength="60"></label><label>Basis<select><option value="A">A · Statistical u</option><option value="B">B · Standard u</option><option value="U">U · Certificate</option><option value="R">R · Rectangular</option><option value="T">T · Triangular</option></select></label><label><span>Value</span><input type="number" step="any"></label><label>Sensitivity<input type="number" step="any"></label><label>Certificate k<input type="number" step="any"></label></div><button>Remove</button>';
 const fields=row.querySelectorAll("input,select");
 [name,kind,amount,c,d].forEach((x,i)=>fields[i].value=x??"");
 const refresh=()=>{fields[4].parentElement.hidden=fields[1].value!=="U";row.querySelector("span").textContent=({U:"Expanded U",R:"Half-width",T:"Half-width"})[fields[1].value]||"Standard u"};
 fields[1].onchange=refresh;refresh();
 row.querySelector("button").onclick=()=>{row.remove();update()};
 $("components").append(row);return fields;
 }
 function defaults(){ $("components").replaceChildren();part("Repeatability","A");part("Calibration","U");part("Bias correction","B","",-1) }
 function parse(text){
 const comma=$("decimal").value==="comma";
 return text.replace(/\r\n?/g,"\n").replace(/\n+$/,"").split("\n").slice(+$("skip").checked).map((line,i)=>{
 const cells=line.split(/[;\t]/).map(s=>s.trim());
 const nums=arr=>arr.map(x=>{const n=numericRows(x,comma);if(n.length!==1)throw Error("Check row "+(i+1));return n[0]});
 if(view==="gum"){
 const type=cells[1]?.toUpperCase();
 if(!cells[0]||!["A","B","U","R","T"].includes(type)||cells.length!==(type==="U"?5:4))throw Error("Check the source, code and columns in row "+(i+1));
 return [cells[0],type,...nums(cells.slice(2))];
 }
 if(cells.length!==2)throw Error("Enter one bias and reference u per row.");
 return nums(cells);
 });
 }
 $("apply").onclick=()=>{try{const rows=parse($("bulk").value);if(!rows.length||rows.length>200)throw Error("Use 1–200 rows.");$("components").replaceChildren();rows.forEach(r=>part(...r));$("tableIssue").textContent="Table applied.";update()}catch(e){$("tableIssue").textContent=e.message}};
 $("add").onclick=()=>{part()[0].focus();update()};
 function switchUI(){
 mode=view==="gum"?"gum":precision==="between"?"lab":bias;
 $("demoModel").value=mode;
 if(sample&&mode!==sample){sample=null;status("Example inputs remain. Load this model’s example or clear all for a new study.")}
 for(const [id,visible] of Object.entries({guide:view==="guide",work:view!=="guide",top:view==="top",gum:view==="gum",within:precision==="within",between:precision==="between",known:bias==="known",one:bias==="one",many:bias==="many",spike:bias==="spike"}))$(id).hidden=!visible;
 for(const [id,key,active] of [["approaches","view",view],["precision","p",precision],["bias","b",bias]]){
 for(const button of $(id).querySelectorAll("button")){
  const on=button.dataset[key]===active;
  button.classList.toggle("active",on);button.setAttribute("aria-pressed",String(on));
  button.onclick=()=>{if(key==="view")view=button.dataset.view;else if(key==="p")precision=button.dataset.p;else bias=button.dataset.b;switchUI()}
 }}
 update()
 }

 const choices={rw:"manual",sr:"manual",crm:"manual"};
 function choose(key,choice){
  choices[key]=choice;
  $(key+"Manual").hidden=choice!=="manual";$(key+"Calc").hidden=choice==="manual";
  for(const b of $(key+"Choice").querySelectorAll("button")){
   b.setAttribute("aria-pressed",String(choice===b.dataset.choice));
   b.onclick=()=>{sample=null;choose(key,b.dataset.choice);update()};
  }
  if(key!=="crm"){
   $(key+"Label").textContent=choice==="series"?"Long-term readings · one level, one routine result per occasion":"One row per "+(key==="rw"?"run":"laboratory")+" · equal replicate counts";
   $(key==="rw"?"decomp":"labcalc").hidden=choice!=="manual";
  }
 }
 for(const key of Object.keys(choices))choose(key,"manual");
 function partial(message){
 const output=$("output");output.textContent="";
 const add=text=>{const d=document.createElement("p");d.textContent=text;output.append(d)};
 if(view==="top"&&precision==="within"){
 const rw=val("rw"),b=val("biasPct"),u=val("knownBias");
 if(choices.rw==="manual"&&rw>0)add("Entered within-lab RSD · "+fmt(rw)+"%");
 if(choices.rw!=="manual"&&$("rwAnswer").textContent.startsWith("n ="))add($("rwAnswer").textContent);
 if(mode==="one"&&choices.crm==="manual"&&Number.isFinite(b))add("Entered signed bias · "+fmt(b)+"%");
 if(mode==="one"&&choices.crm==="crm"&&$("crmAnswer").textContent.startsWith("n ="))add($("crmAnswer").textContent);
 if(mode==="known"&&u>=0)add("Entered u(bias) · "+fmt(u)+"%");
 }
 add(message)
 }
 function capture(){
  const evidence={},comma=$("decimal").value==="comma",skip=$("skip").checked;
  for(const key of ["rw","sr","crm"]){
   if(choices[key]==="manual"||(key==="crm"?mode!=="one":key==="sr"?mode!=="lab":mode==="lab"||mode==="gum"))continue;
   const box=$(key+"Answer");
   try{
    const a=key==="crm"?crmEvidence($("crmData").value,val("crmValue"),comma,skip):readStudy($(key+"Data").value,choices[key],comma,skip);
    evidence[key]=a;
    box.textContent="n = "+a.n+" · Mean "+fmt(a.mean)+" · "+(key==="crm"?"Signed bias "+fmt(a.b)+"% · CRM SD "+fmt(a.relativeSD)+"%":"SD "+fmt(a.sd)+" · RSD "+(a.rsd===null?"undefined":fmt(a.rsd)+"%"));
   }catch(e){box.textContent=e.message}
  }
  return evidence;
 }
 function update(){
 record=null;$("analysis").hidden=true;$("preview").textContent="";
 if(view==="guide")return;
 try{
 let lines,rw=null;const evidence=capture();
 if(mode==="gum"){
 lines=[...$("components").children].flatMap((row,i)=>{
 const [name,type,x,c,d]=row.querySelectorAll("input,select");
 if(x.validity.badInput)throw Error("Check component "+(i+1));
 if(!x.value)return [];
 if(!name.value.trim())throw Error("Name component "+(i+1));
 return [[name.value.trim(),type.value,x.valueAsNumber,c.valueAsNumber,...(type.value==="U"?[d.valueAsNumber]:[])]];
 });
 if(!lines.length)throw Error("Enter a standard uncertainty or certificate value. Blank sources are excluded.");
 $("preview").textContent=lines.length+" active sources";
 }else if(mode==="lab"){
 rw=choices.sr==="manual"?val("sr"):evidence.sr?.rsd;lines=[[rw]];
 if(sample!=="lab"&&!$("suitable").checked)throw Error("Review the study conditions before using between-lab reproducibility.");
 }else{
 rw=choices.rw==="manual"?val("rw"):evidence.rw?.rsd;if(!(rw>0))throw Error("Complete the precision section with a positive RSD.");
 if(mode==="one"){
 const a=evidence.crm;if(choices.crm==="crm"&&!a)throw Error("Enter the certified value and at least two CRM readings.");if(choices.crm==="crm"&&!Number.isFinite(val("refU")))throw Error("Add the certificate standard uncertainty (%) to finish.");lines=[choices.crm==="manual"?["biasPct","sd","n","refU"].map(val):[a?.b,a?.relativeSD,a?.n,val("refU")]];
 if(!lines[0].every(Number.isFinite))throw Error("Complete the CRM fields, including its reference uncertainty.");
 }else if(mode==="known")lines=[[val("knownBias")]];else if(mode==="many")lines=parse($("multi").value);
 else{
 if(sample!=="spike"&&!$("matrix").checked)throw Error("Check whether the recovery model applies.");
 lines=[[numericRows($("recoveries").value,$("decimal").value==="comma",false,$("skip").checked),val("stockU"),val("volU")]];
 }
 }
 const coverage=val("coverage");
 if(!(coverage>0)){
  const {uc}=makeBudget(mode,lines,1,rw);
  partial("U — (k > 0)");
  const v=document.createElement("div");v.className="result-value";
  v.textContent="u_c = "+fmt(uc)+" "+(mode==="gum"?$("unit").value.trim():"%");$("output").prepend(v);
  return
 }
 const r=makeBudget(mode,lines,coverage,rw);
 r.example=fromExample;r.evidence=evidence;r.unit=mode==="gum"?$("unit").value.trim():"%";r.field=uncertaintyGuide[+$("field").value][0];
 r.reference=mode==="known"?"User-supplied standard uncertainty":mode==="gum"?"JCGM 100:2008":"NT TR 537 ed. 4 §"+(mode==="lab"?"7":mode==="spike"?"6.3":"6.1");
 render(r);record=r;$("analysis").hidden=false;
 }catch(e){partial(e.message)}
 }
  function render(r){
  const area=$("output");area.replaceChildren();
  function add(c,t){const node=document.createElement("div");node.className=c;node.textContent=t;area.append(node)}
  if(r.example)add("result-label","Illustrative example · verify before use");add("result-label","Expanded uncertainty U");add("result-value",fmt(r.expanded)+" "+r.unit);
  add("","Combined standard u = "+fmt(r.uc)+" "+r.unit);
  if(mode==="gum")add("",r.parts.length+" active sources · Blank rows excluded");
  if(r.uBias!==undefined)add("","u(bias) = "+fmt(r.uBias)+" %");
  add("","Coverage factor k = "+r.k);
  if(mode==="one"||mode==="many")add("notice","NT TR 537 §6.1 · ≥ 5 "+({"en": "Independent series per CRM", "ar": "سلاسل مستقلة لكل مادة مرجعية معتمدة", "nl": "Onafhankelijke reeksen per CRM", "es": "Series independientes por MRC", "pt-BR": "Séries independentes por MRC", "fr": "Séries indépendantes par MRC", "zh-Hans": "每种有证标准物质的独立分析批次", "de": "Unabhängige Serien je CRM", "it": "Serie indipendenti per CRM", "pl": "Niezależne serie na CRM", "te": "ప్రతి CRMకి స్వతంత్ర శ్రేణులు", "hi": "प्रति CRM स्वतंत्र शृंखलाएँ", "ml": "ഓരോ CRM നും സ്വതന്ത്ര പരമ്പരകൾ", "ta": "ஒவ்வொரு CRM க்கும் தனித்த தொடர்கள்"}[document.documentElement.lang]||"Independent series per CRM"));
  if(mode==="lab")add("notice","NT TR 537 §7 · u꜀ ≈ sR");
  $("rows").replaceChildren();
  const svg=$("plot");svg.replaceChildren();
  function draw(tag,attr,text){
   const e=document.createElementNS("http://www.w3.org/2000/svg",tag);
   for(const key in attr)e.setAttribute(key,attr[key]);if(text!=null)e.textContent=text;svg.append(e)
  }
  const ht=54+r.parts.length*36;
  svg.setAttribute("viewBox","0 0 720 "+ht);
  draw("rect",{width:720,height:ht,fill:"#f5f8ff",rx:18});
  function label(x,y,text){draw("text",{x,y,fill:"#334264","font-family":"system-ui","font-size":14},text)}
  label(20,25,(r.example?"Illustrative · ":"")+"Metrilite · Variance share (%)");
  r.parts.forEach((p,i)=>{
   const tr=document.createElement("tr");
   for(const x of [p.label,p.u,p.c,p.term,p.percent]){const td=document.createElement("td");td.textContent=typeof x==="string"?x:fmt(x);if(typeof x==="number")td.title=String(x);tr.append(td)}
   $("rows").append(tr);
   const y=56+i*36;
   label(20,y+4,p.label.length>20?p.label.slice(0,18)+"…":p.label);
   draw("rect",{x:210,y:y-7,width:412,height:14,rx:7,fill:"#dbe6ff"});
   draw("rect",{x:210,y:y-7,width:4.12*p.percent,height:14,rx:7,fill:i%2?"#7958ff":"#246bff"});
   label(635,y+4,fmt(p.percent)+"%");
  });
 }
 for(const [key,ext] of [['ux','xlsx'],['uw','docx']])$(key).onclick=async()=>{
 if(!record)return;
 const r={...record,test:$('utest').value,id:$('uid').value};
 try{(await import('./budget-office.js?v=670')).save(r,ext)}catch(e){console.error(e);alert('⚠ '+e.message)}
 };
 for(const type of ["csv" ,"json","svg"])$(type).onclick=()=>{
  if(!record)return;
  const r=record;
  const rows=[["Example data",String(r.example)],["Model",mode],["Guidance field",r.field],["Reference",r.reference],["Unit",r.unit],["Coverage factor",r.k],["Combined u",r.uc],["Expanded U",r.expanded],[r.method==="lab"?"Reproducibility RSD":"Within-lab u",r.rw],["u(bias)",r.uBias],[],["Input",titles[r.method]],...r.lines,[],["Source","u","Sensitivity","Absolute contribution","Variance share (%)"],...r.parts.map(p=>Object.values(p))];
  for(const [key,e] of Object.entries(r.evidence)){rows.push([],["Raw study",key,e.style,"Reference",e.ref],...e.data)}
  const csv=rows.map(row=>row.map(x=>'"'+(typeof x==="string"&&/^[=+@-]/.test(x)?"'":"")+String(x??"").replaceAll('"','""')+'"').join(",")).join("\n");
  const data=type==="svg"?$("plot").outerHTML:type==="json"?JSON.stringify(record,null,2):csv;
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data],{type:{csv:"text/csv",svg:"image/svg+xml",json:"application/json"}[type]}));a.download="metrilite-"+r.method+"."+type;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 };

 function importItems(items){
 const tags=[];
 if(globalThis.MLSector?.physical&&items.some(t=>!['equipment','mean','repeat'].includes(t.from))){status("Choose a Type A result or equipment certificate for this GUM budget.");return}
 if(fromExample)clear();
 set("decimal","dot");$("skip").checked=false;
 for(const t of items){
 if(t.from==="ip")choose("rw","manual");if(t.from==="lab")choose("sr","manual");if(t.from==="crm")choose("crm","manual");
 if(t.from==="ip"||t.from==="lab"){
 const target=t.from==="ip"?"decomp":"labcalc";
 $(target).textContent=[t.within,t.between,t.total,t.mean].every(x=>Number.isFinite(Number(x)))?
 "SD = √("+fmt(+t.within)+"² + "+fmt(+t.between)+"²) = "+fmt(+t.total)+" "+(t.unit||"")+". RSD = 100 × "+fmt(+t.total)+" / |"+fmt(+t.mean)+"| = "+fmt(+t.rw)+"%.":"";
 }
 if(t.from==="ip"){set("rw",t.rw);precision="within";view="top";tags.push("within-lab RSD")}
 else if(t.from==="lab"){set("sr",t.rw);precision="between";view="top";$("suitable").checked=false;tags.push("between-lab RSD")}
 else if(t.from==="crm"){view="top";precision="within";bias="one";set("biasPct",t.bias);set("sd",t.s);set("n",t.n);set("refU","");tags.push("CRM bias, SD and n")}
 else if(t.from==="spike"){view="top";precision="within";bias="spike";set("recoveries",t.values.join("\n"));$("matrix").checked=false;set("stockU","");set("volU","");tags.push("spike recoveries")}
 else if(t.from==="equipment"){
 if(!Number.isFinite(t.amount))throw Error("Choose a GUM source JSON.");
 const unit=$("unit").value.trim();
 if(unit&&unit!==t.unit)throw Error("Certificate uses "+t.unit+". Check unit conversion and sensitivity before combining sources.");
 const components=[...$("components").children];
 if(components.some(row=>row.querySelector("input").value===t.label))throw Error("This certificate point is already in the budget.");
 view="gum";part(t.label,"U",t.amount,1,t.k);set("unit",t.unit);tags.push(t.label+" · "+t.unit+" · confirm sensitivity 1 and avoid double counting")
 }
 else if(["mean","repeat"].includes(t.from)){
 view="gum";const label=t.from==="mean"?"Mean":"Repeatability";
 const row=[...$("components").children].find(row=>row.querySelector("input").value===label);
 if(row)row.remove();part(label,"A",t.u,1);set("unit",t.unit);tags.push(label+" standard uncertainty")
 }
 }
 status("Imported "+tags.join(" + ")+". Check the material, level, units and study conditions before reporting.");switchUI();
 }
 $("pick").onclick=()=>$("file").click();
 $("file").onchange=async()=>{
 try{
 const files=Array.from($("file").files);if(!files.length)return;
 const items=await Promise.all(files.map(async f=>transferStudy(JSON.parse(await f.text()))));
 if(items.length>1&&(items.length!==2||!items.some(t=>t.from==="ip")||!items.some(t=>["crm","spike"].includes(t.from))))throw Error("Import a single study or combine intermediate precision with one CRM or spike study.");
 importItems(items)
 }catch(e){status("Import failed. "+e.message)}finally{$("file").value=""}
 };
 function clear(){$('utest').value=$('uid').value='';
 sample=null;fromExample=false;
 for(const k of Object.keys(choices)){choose(k,"manual");set(k+"Data","")}set("crmValue","");set("knownBias","");
 $("decomp").textContent=$("labcalc").textContent=$("tableIssue").textContent="";
 for(const id of ["rw","sr","biasPct","sd","n","refU","multi","recoveries","stockU","volU","unit","bulk"])set(id,"");
 for(const id of ["matrix","suitable","skip"])$(id).checked=false;
 set("coverage",2);set("decimal","dot");defaults();status("Enter results or import a study.");$("tableIssue").textContent="";
 }
 $("clear").onclick=()=>{clear();switchUI()};
 if(globalThis.MLSector?.id==="microbiology"){
 document.querySelector('[data-b="spike"]')?.remove();
 document.querySelector('#demoModel option[value="spike"]')?.remove();
 }
 const examples={
 one:"A CRM certified at 100 units and six measured values give signed bias and the standard error of the CRM mean. Combine these with reference u and routine precision.",
 many:"Use the RMS of three signed biases and the mean of their reference standard uncertainties, combined with within-lab precision.",
 known:"A routine RSD of 3% and independently evaluated u(bias) of 2% give √(3² + 2²) = 3.606% before expansion.",
 spike:"Six recoveries are compared with 100%. Assume representative matrices, no recovery correction and independent stock and delivery contributions for this example only.",
 lab:"Each row represents a laboratory testing the same material in duplicate. This example assumes the study covers routine conditions and no extra common bias term is needed.",
 gum:"Combine independent terms in "+(globalThis.MLSector?.qc[2]||"mg/L")+". Divide certificate U by 2, convert the rectangular half-width using √3 and propagate the bias correction with sensitivity −1."
 };
 function loadExample(target){if(globalThis.MLSector?.id==="microbiology"&&target==="spike")return;
 clear();
 view=target==="gum"?"gum":"top";precision=target==="lab"?"between":"within";
 if(view==="top"&&precision==="within")bias=target;
 sample=target;fromExample=true;
 if(globalThis.MLSector?.id==="petroleum"){
 if(target==="gum"){
 $("components").replaceChildren();part("PET-D01 · A","A",0.041);part("PET-C01 · U","U",0.1,1,2);part("PET-D01 · ±","R",0.005);part("T · u(°C)","B",0.05,-0.7);set("unit","kg/m³")
 }else if(target==="lab"){
 choose("sr","labs");set("srData","849.8\t849.9\n850.1\t850.2\n849.9\t850.0\n850.3\t850.2\n849.7\t849.8\n850.1\t850.0")
 }else{
 set("rw",0.02);
 if(target==="known")set("knownBias",0.015);
 if(target==="one"){
 choose("rw","runs");set("rwData","849.8\t850.0\n850.2\t850.1\n849.9\t850.0\n850.2\t850.3\n849.8\t849.9");
 choose("crm","crm");set("crmValue",850);set("crmData","850.1 850.2 850 850.1 850.2 850");set("refU",0.005)
 }
 if(target==="many")set("multi","0.012\t0.005\n-0.015\t0.006\n0.008\t0.005");
 if(target==="spike"){set("rw",1.2);set("recoveries","99 101 98 100 99 102");set("stockU",0.4);set("volU",0.2)}
 }
 status(target==="spike"?"DEMO · PET-S01 · S · mg/kg · %":"DEMO · PET-U01 · 850 kg/m³ · 40 °C");switchUI();return
 }
 if(globalThis.MLSector?.id==="microbiology"){
 const notes={one:"MB-CRM-01 · 200 CFU/g · u = 1%",many:"MB-CRM-01 / 02 / 03 · %",known:"MB-QA-03 · RSD = 4% · u(bias) = 3%",lab:"MB-PT-04 · CFU/g",gum:"MB-T01 · 30 min · MB-C01"};
 if(target==="gum"){
 $("components").replaceChildren();part("MB-T01 · A","A",0.008);part("MB-C01 · U","U",0.04,1,2);part("MB-T01 · ±","R",0.005);set("unit","min")
 }else if(target==="lab"){
 choose("sr","labs");set("srData","197\t201\n206\t210\n192\t198\n202\t204\n198\t200\n204\t208")
 }else{
 set("rw",4);
 if(target==="known")set("knownBias",3);
 if(target==="one"){
 choose("rw","runs");set("rwData","196\t202\n204\t208\n198\t202\n194\t198\n202\t206");
 choose("crm","crm");set("crmValue",200);set("crmData","202 206 200 204 208 204");set("refU",1)
 }
 if(target==="many")set("multi","2\t1\n-1.5\t1.2\n3\t1.4");
 }
 status("Microbiology · "+notes[target]);switchUI();return
 }

 if(target==="gum"){
 $("components").replaceChildren();part("Repeatability","A",0.12);part("Calibration","U",0.4,1,2);part("Resolution","R",0.05);part("Bias correction","B",0.05,-1);set("unit",globalThis.MLSector?.qc[2]||"mg/L")
 }else if(target==="lab"){
 choose("sr","labs");set("srData","99\t101\n102\t104\n98\t100\n100\t102\n97\t99\n101\t103")
 }else{
 set("rw",3);
 if(target==="known")set("knownBias",2);
 if(target==="one"){
 choose("rw","runs");set("rwData","98\t100\n102\t104\n99\t101\n97\t99\n101\t103");
 choose("crm","crm");set("crmValue",100);set("crmData","101 103 100 102 104 102");set("refU",0.8)
 }
 if(target==="many")set("multi","3.48\t2.16\n-0.9\t1.8\n2.5\t1.8");
 if(target==="spike"){set("recoveries","95 98 97 96 99 96");set("stockU",0.6);set("volU",0.76)}
 }
 status("Illustrative data only. "+examples[target]);switchUI();
 }
 $("example").onclick=()=>loadExample(mode);
 $("demoLoad").onclick=()=>loadExample($("demoModel").value);
 $("work").addEventListener("input",e=>{
 if(["file","demoModel","uid","utest"].includes(e.target.id))return;
 if(sample){sample=null;status("Edited example. Clear all before entering a real study or verify every input and review the assumptions.")}
 update()
 });
 $("rw").oninput=()=>$("decomp").textContent="";
 $("sr").oninput=()=>$("labcalc").textContent="";
 const recent=$("recent");
 try{
 for(const [id,title] of [["ip","Within-lab RSD"],["crm","CRM bias"],["spike","Recovery"],["lab","Between-lab RSD"]]){
 const data=JSON.parse(sessionStorage.getItem("metrilite.study."+(globalThis.MLSector?MLSector.id+".":"")+id)||"null");
 if(!data||data.from!==id)continue;
 const btn=document.createElement("button");
 btn.textContent="Use "+title+" · "+(id==="spike"?data.values.length+" results":fmt(data.rw??data.bias)+"%");
 btn.onclick=()=>importItems([data]);recent.append(btn);recent.hidden=false;
 }
 if(!recent.hidden){
 const forget=document.createElement("button");forget.textContent="Forget saved studies";
 forget.onclick=()=>{for(const id of ["ip","lab","spike","crm","repeat"])sessionStorage.removeItem("metrilite.study."+(globalThis.MLSector?MLSector.id+".":"")+id);recent.hidden=true};
 recent.append(forget)
 }
 }catch{}
 if(globalThis.MLSector?.gum)view="gum";defaults();switchUI();
 const q=new URLSearchParams(location.hash.slice(1));
 if(q.has("from")&&q.get("from")!=="equipment"){
 const t=Object.fromEntries(q);
 if(t.from==="spike")t.values=(t.values||"").split(",");
 importItems([t]);
 }
})();
