(()=>{
 const $=id=>document.getElementById(id),drafts={};
 let mode="gum",record;
 const entries=$("entries");
 const configs={
 gum:["Component budget","Only uncorrelated inputs. Use A or B for standard u, R or T for rectangular or triangular half-width, or U for expanded uncertainty. Add a fifth column with the certificate k only for U. Enter signed sensitivities.","Name · code · magnitude · sensitivity [· certificate k]","Repeatability; A; 0.12; 1\nCalibration; U; 0.4; 1; 2\nResolution; R; 0.05; 1","mg/L"],
 one:["Single reference material","Enter the signed relative bias and CRM sample SD, both relative to the certified value. Supply the number of replicates and relative standard uncertainty of the certified value.","Bias (%) · SD (%) · n · reference u (%)","3.48; 2.2; 12; 2.16",""],
 many:["Multiple reference materials","Enter the signed relative bias and relative standard reference uncertainty for each CRM. Use representative, comparable materials.","Bias (%) · reference u (%)","3.48; 2.16\n-0.9; 1.8\n2.5; 1.8",""]
 };
 uncertaintyGuide.forEach(([name],i)=>$("field").add(new Option(name,i)));
 const sectors={clinical:1,mechanical:2,products:4,manufacturing:5,chemical:8,food:7};
 const selected=sectors[new URLSearchParams(location.search).get("field")];
 if(Number.isInteger(selected))$("field").value=String(selected);
 function advise(){
  const [field,heading,why,refs,kind]=uncertaintyGuide[+$("field").value];
  $("advice").textContent=heading;$("why").textContent=why;$("sources").replaceChildren();
  refs.forEach((id,i)=>{const a=document.createElement("a");[a.textContent,a.href]=fieldRefs[id];a.target="_blank";a.rel="noopener";if(i)$("sources").append(" · ");$("sources").append(a)});
  $("scope").textContent=kind==="clinical"&&mode!=="gum"?"Review model choice. These CRM equations are for environmental laboratories.":kind==="gum"&&mode!=="gum"?"Check whether the environmental CRM model fits this test. A GUM model is usually the starting point here.":kind==="nord"&&mode==="gum"?"For the CRM workflow, select one of the Nordtest models.":"Field guidance is advisory. Select the model separately.";
 }
 function parseTable(text,comma,skip){
  const lines=text.replace(/\r\n?/g,"\n").replace(/\n+$/,"").split("\n").slice(+skip);
  if(!lines.join("").trim())throw Error("Paste your data or load the worked example.");
  const number=(s,i)=>{
   if(!s||/\s/.test(s)||(!comma&&s.includes(",")))throw Error("Check the numeric format on row "+i+".");
   const ns=numericRows(s,comma);
   if(ns.length!==1)throw Error("Check row "+i+".");
   return ns[0];
  };
  return lines.map((line,j)=>{
   const cells=line.split(/[;\t]/).map(x=>x.trim());
   const i=j+1;
   if(mode==="gum"){
    const [name,code]=cells,kind=code?.toUpperCase();
    if(!name||!["A","B","R","T","U"].includes(kind)||cells.length!==(kind==="U"?5:4))throw Error("Row "+i+" needs a name, code, magnitude and sensitivity. U also needs a certificate k.");
    return [name,kind,...cells.slice(2).map(s=>number(s,i))];
   }
   if(cells.length!==(mode==="one"?4:2))throw Error("Check the column count on row "+i+".");
   return cells.map(s=>number(s,i));
  });
 }
 function render(r){
  const area=$("output");area.replaceChildren();
  function add(c,t){const node=document.createElement("div");node.className=c;node.textContent=t;area.append(node)}
  add("result-label","Expanded uncertainty U");add("result-value",fmt(r.expanded)+" "+r.unit);
  add("","Combined standard u = "+fmt(r.uc)+" "+r.unit);
  if(r.uBias!==undefined)add("","u(bias) = "+fmt(r.uBias)+" %");
  add("","Coverage factor k = "+r.k);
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
  label(20,25,"Metrilite · Variance share (%)");
  r.parts.forEach((p,i)=>{
   const tr=document.createElement("tr");
   for(const x of [p.label,p.u,p.c,p.term,p.percent]){const td=document.createElement("td");td.textContent=typeof x==="string"?x:fmt(x);tr.append(td)}
   $("rows").append(tr);
   const y=56+i*36;
   label(20,y+4,p.label.length>20?p.label.slice(0,18)+"…":p.label);
   draw("rect",{x:210,y:y-7,width:412,height:14,rx:7,fill:"#dbe6ff"});
   draw("rect",{x:210,y:y-7,width:4.12*p.percent,height:14,rx:7,fill:i%2?"#7958ff":"#246bff"});
   label(635,y+4,p.percent.toFixed(2)+"%");
  });
 }
 function update(){
  record=null;$("analysis").hidden=true;$("preview").textContent="";advise();
  try{
   const lines=parseTable(entries.value,$("decimal").value==="comma",$("skip").checked);
   $("preview").textContent=lines.length+" rows · First row: "+lines[0].join(" / ");
   const r=makeBudget(mode,lines,$("coverage").valueAsNumber,mode==="gum"?null:$("rw").valueAsNumber);
   r.unit=mode==="gum"?$("unit").value.trim():"%";
   r.field=uncertaintyGuide[+$("field").value][0];r.guidanceReferences=uncertaintyGuide[+$("field").value][3].map(key=>fieldRefs[key]);r.reference=mode==="gum"?"JCGM 100:2008 §§4–6":"NT TR 537 ed. 4, p. 20";
   render(r);record=r;$("analysis").hidden=false;
  }catch(e){$("output").textContent=e.message}
 }
 function configure(){
  const [title,intro,columns]=configs[mode];
  $("title").textContent=title;$("intro").textContent=intro;$("columns").textContent=columns;
  $("rwbox").hidden=mode==="gum";$("unitbox").hidden=mode!=="gum";
  update();
 }
 function load(d={}){
  entries.value=d.text||"";$("rw").value=d.rw||"";$("unit").value=d.unit||"";$("skip").checked=!!d.skip;$("decimal").value=d.decimal||"dot";$("coverage").value=d.k??2;
  configure()
 }
 $("model").onchange=()=>{
  drafts[mode]={text:entries.value,rw:$("rw").value,unit:$("unit").value,skip:$("skip").checked,decimal:$("decimal").value,k:$("coverage").value};
  mode=$("model").value;load(drafts[mode])
 };
 document.querySelector("main").addEventListener("input",e=>{if(e.target!==$("model"))update()});
 $("field").onchange=update;
 entries.onpaste=e=>{const data=e.clipboardData?.getData("text/plain");if(data){e.preventDefault();entries.value=data;update()}};
 $("example").onclick=()=>load({text:configs[mode][3],unit:configs[mode][4],rw:"3"});
 $("clear").onclick=()=>load();
 for(const type of ["csv","json","svg"])$(type).onclick=()=>{
  if(!record)return;
  const r=record;
  const rows=[["Model",mode],["Guidance field",r.field],["Reference",r.reference],["Unit",r.unit],["Coverage factor",r.k],["Combined u",r.uc],["Expanded U",r.expanded],["Within-lab u",r.rw],["u(bias)",r.uBias],[],["Input",configs[mode][2]],...r.lines,[],["Source","u","Sensitivity","Absolute contribution","Variance share (%)"],...r.parts.map(p=>Object.values(p))];
  const csv=rows.map(row=>row.map(x=>'"'+(typeof x==="string"&&/^[=+@-]/.test(x)?"'":"")+String(x??"").replaceAll('"','""')+'"').join(",")).join("\n");
  const data=type==="svg"?$("plot").outerHTML:type==="json"?JSON.stringify(record,null,2):csv;
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data],{type:{csv:"text/csv",svg:"image/svg+xml",json:"application/json"}[type]}));a.download="metrilite-"+mode+"."+type;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 };
 const q=new URLSearchParams(location.hash.slice(1));
 const num=k=>q.has(k)&&Number.isFinite(+q.get(k))?+q.get(k):NaN;
 if(q.get("from")==="mean"&&num("u")>0)load({text:"Mean; A; "+num("u")+"; 1",unit:(q.get("unit")||"").slice(0,30)});
 else if(q.get("from")==="crm"&&Number.isFinite(num("bias"))&&num("s")>=0&&num("n")>1){
  mode=$("model").value="one";load({text:[num("bias"),num("s"),num("n"),""].join("; ")});
 }else if(q.get("from")==="ip"&&num("rw")>0){
  mode=$("model").value="one";load({rw:String(num("rw"))});
 }else configure();
 if(["mean","crm","ip"].includes(q.get("from"))){
  const note=document.createElement("p");note.textContent={mean:"Imported the uncertainty of the mean with sensitivity 1. Check the coefficient and add all other relevant sources before reporting.",crm:"Imported CRM bias, relative SD and n. Complete the fourth column with the relative standard reference uncertainty, then enter u(Rw).",ip:"Imported intermediate RSD as a candidate u(Rw). Confirm that it represents routine long-term performance for the reported result before use."}[q.get("from")];$("title").after(note);
  $("model").addEventListener("change",()=>note.remove());for(const id of ["clear","example"])$(id).addEventListener("click",()=>note.remove());
 }
})();
