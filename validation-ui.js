(()=>{
const $=id=>document.getElementById(id);
let record;
const guides={
 lab:"One laboratory per row. Use equal numbers of independent replicates of the same material and level under repeatability conditions. Only use qualified studies for uncertainty.",
 spike:"Paste two columns per row, unspiked first and spiked second. Use the same added concentration for every pair.",
 crm:"Paste independent results for the same certified material. Use a positive certified value.",
 repeat:"Paste independent results from one run under the same conditions.",
 ip:"Paste one run per row, with the same number of replicate results in each row. No run labels."
};
function setup(){
 const mode=$("mode").value,rec=["crm","spike"].includes(mode);
 $("guide").textContent=guides[mode];$("lowbox").hidden=$("refbox").hidden=!rec;
 $("refLabel").textContent=mode==="crm"?"Certified value":"Added concentration";
 $("criteria").textContent=(rec?"Mean recovery range":"Maximum RSD")+" from your protocol. Boundaries are inclusive.";
 for(const id of ["data","ref","lower","upper","unit"])$(id).value="";
 $("skip").checked=false;$("decimal").value="dot";update();
}
function number(id){
 const el=$(id);
 if(el.validity.badInput)throw Error("Check the numeric fields.");
 return el.value===""?null:el.valueAsNumber;
}
const names={n:"Results",mean:"Mean",bias:"Signed bias",relativeBias:"Relative bias (%)",recovery:"Mean recovery (%)",sdRecovery:"Recovery SD (pp)",runs:"Runs",perRun:"Replicates per run",sr:"Repeatability SD",between:"Between-run SD",sip:"Intermediate SD",rsd:"RSD (%)"};
function plot(a,label){
 const lo=Math.min(...a),hi=Math.max(...a),span=hi-lo;
 const x=i=>138+550*i/(a.length-1), y=v=>span?184-135*((v-lo)/span):115;
 const path=a.map((v,i)=>x(i)+","+y(v)).join(" ");
 const graph=$("plot");graph.setAttribute("aria-label",label);
 graph.innerHTML=`<rect width="720" height="235" rx="18" fill="#f5f8ff"/><g font-family="system-ui" font-size="14" fill="#334264"><text x="25" y="27">${label}</text><text x="126" text-anchor="end" y="${y(hi)+5}">${fmt(hi)}</text><text x="126" text-anchor="end" y="189">${span?fmt(lo):""}</text><text x="138" y="215">1</text><text x="688" text-anchor="end" y="215">${a.length}</text><path d="M138 42V195H688" stroke="#adc1df" fill="none"/><polyline points="${path}" stroke="#336bff" stroke-width="2" fill="none"/>${a.length<80?a.map((v,i)=>'<circle cx="'+x(i)+'" cy="'+y(v)+'" r="4" fill="#7655fa"/>').join(""):""}</g>`;
}
function update(){
 record=null;$("visual").hidden=true;$("preview").textContent="";
 const box=$("report");box.replaceChildren();
 try{
 const mode=$("mode").value,comma=$("decimal").value==="comma";
 const lines=$("data").value.replace(/\r\n?/g,"\n").replace(/\n+$/,"").split("\n").slice($("skip").checked?1:0);
 if(!lines.join("").trim())throw Error("Paste your readings or load an example.");
 let count=0;
 const rows=lines.map((line,i)=>{
 if(!line.trim()||line.split(comma?/[;\t]/:/[;,\t]/).some(s=>!s.trim()))throw Error("Missing value on data row "+(i+1)+".");
 let row;
 try{row=numericRows(line,comma)}catch{throw Error("Check numeric data on row "+(i+1)+".")}
 count+=row.length;if(count>20000)throw Error("Too many entries.");
 return row;
 });
 $("preview").textContent=rows.length+" rows · "+count+" numbers · First row: "+rows[0].slice(0,4).join(" / ");
 let r;
 try{r=evaluateStudy(mode,rows,number("ref"),number("lower"),number("upper"))}
 catch(err){
  const independent=evaluateStudy(mode,rows,number("ref"),null,null).results;
  const v=independent.recovery??independent.rsd;
  if(v===null)throw err;
  const label=document.createElement("div"),value=document.createElement("div"),msg=document.createElement("p");
  label.className="result-label";label.textContent=independent.recovery===undefined?names.rsd:names.recovery;
  value.className="result-value";value.textContent=fmt(v)+"%";msg.textContent=err.message;
  box.append(label,value,msg);$("budgetLink").hidden=true;return
 }
 r.unit=$("unit").value.trim();
 const add=(tag,text,cls)=>{const el=document.createElement(tag);el.textContent=text;el.className=cls||"";box.append(el)};
 const key=r.results.recovery===undefined?"rsd":"recovery";
 add("div",mode==="lab"?"Reproducibility RSD (%)":names[key],"result-label");add("div",r.results[key]===null?"Undefined":fmt(r.results[key])+"%","result-value");
 for(const [k,v] of Object.entries(r.results))if(k!==key&&names[k])add("div",(mode==="spike"&&k==="mean"?"Mean recovered addition":mode==="lab"?({runs:"Laboratories",perRun:"Replicates per lab",between:"Between-lab SD",sip:"Reproducibility SD"}[k]||names[k]):names[k])+" · "+fmt(v)+(["mean","bias","sr","between","sip"].includes(k)?" "+r.unit:""));
 if(r.results.clamped)add("p","Negative estimated between-run variance was set to zero.");
 add("p",r.decision);
 plot(r.series,mode==="lab"?"Laboratory means":mode==="ip"?"Run means by run":key==="rsd"?"Results by observation":"Recovery (%) by observation");
 const link=$("budgetLink");
 link.hidden=["ip","lab"].includes(mode)&&!(r.results.rsd>0);
 if(!link.hidden){
  const payload=transferStudy(r);
  const hash=new URLSearchParams(payload);
  link.href="uncertainty.html#"+hash;
  link.onclick=e=>{
   if(hash.toString().length>12000){e.preventDefault();alert("Export JSON, then use Import results on the uncertainty page for this large study.");return}
   try{sessionStorage.setItem("metrilite.study."+(globalThis.MLSector?MLSector.id+".":"")+mode,JSON.stringify(payload))}catch{}
  };
 }
 record=r;$("visual").hidden=false;
 }catch(e){box.textContent=e.message}
}
$("mode").onchange=setup;
document.addEventListener("input",e=>{if(e.target!==$("mode")&&$("ip").contains(e.target))update()});
$("data").onpaste=e=>{const text=e.clipboardData?.getData("text/plain");if(text){e.preventDefault();$("data").value=text;update()}};
$("clear").onclick=setup;
$("example").onclick=()=>{
 setup();const mode=$("mode").value;
 $("data").value={spike:"2\t11.8\n2.1\t12.2\n2\t12",crm:"9.9\n10.1\n10.0",repeat:"9.98\n10.02\n10\n10.01",lab:"10\t11\t12\n11\t12\t13\n9\t10\t11",ip:"10\t11\t12\n11\t12\t13\n9\t10\t11"}[mode];
 if(!$("refbox").hidden)$("ref").value=10;$("unit").value="mg/kg";update()
};
for(const type of ["csv","json","svg"])$(type).onclick=()=>{
 if(!record)return;
 let data;
 if(type==="svg")data=$("plot").outerHTML;
 if(type==="json")data=JSON.stringify(record,null,2);
 if(type==="csv"){
 const rows=[["parameter","value"],["study",record.mode],["unit","'"+record.unit],["reference",record.ref],["lower",record.lower],["upper",record.upper],...Object.entries(record.results),["decision",record.decision],[],["row","column","measurement"]];
 record.rows.forEach((r,i)=>r.forEach((v,j)=>rows.push([i+1,j+1,v])));
 rows.push([],["index","plotted_value"],...record.series.map((v,i)=>[i+1,v]));
 data=rows.map(r=>r.map(v=>'"'+String(v??"").replaceAll('"','""')+'"').join(",")).join("\n");
 }
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data],{type:{svg:"image/svg+xml",json:"application/json",csv:"text/csv"}[type]}));a.download="metrilite-"+record.mode+"."+type;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
};
if(["ip","lab","crm","spike"].includes(location.hash.slice(1)))$("mode").value=location.hash.slice(1);setup();
})();
