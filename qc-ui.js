(()=>{
const $=id=>document.getElementById(id);
let runDates;let historyMode=true,report;
function parse(id){
 const s=$(id).value.replace(/\r\n?/g,"\n").trim();
 const lines=s.split("\n").slice(+$("skip").checked);
 const comma=$("decimal").value==="comma";
 if(!lines.length||!lines[0])throw Error(id==="baseline"?"Paste historical data or select Known mean & SD.":"Paste new readings to check.");
 const a=lines.map(line=>{
 if(!line.trim()||line.split(comma?/[;\t]/:/[;,\t]/).some(v=>!v.trim()))throw Error("Check for missing readings. Keep the original time order.");
 return numericRows(line,comma)
 });
 if(a.length>1&&a.some(row=>row.length!==1))throw Error("Paste a single row or a single column in time order.");
 return a.flat();
}
function draw(r){
 const svg=$("plot");svg.replaceChildren();
 function shape(tag,attrs,text){
 const node=document.createElementNS("http://www.w3.org/2000/svg",tag);
 for(const k in attrs)node.setAttribute(k,attrs[k]);
 if(text!=null)node.textContent=text;
 svg.append(node);return node
 }
 const n=r.points.length,lo=Math.min(r.lower,...r.points.map(p=>p.value)),hi=Math.max(r.upper,...r.points.map(p=>p.value));
 const x=i=>n===1?580:224+710*(i-1)/(n-1),y=v=>422-284*((v-lo)/(hi-lo));
 const label=(x,y,t,size=15,color="#334264",anchor="start")=>shape("text",{x,y,"font-size":size,"font-family":"system-ui","text-anchor":anchor,fill:color},t);
 shape("rect",{width:1000,height:530,rx:18,fill:"#f5f8ff"});
 label(24,30,"METRILITE    /    INDIVIDUALS CHART",14,"#365db7");
 label(974,30,r.rules==="weco"?"3 SD + WECO":"3 SD",14,"#365db7","end");
 label(24,60,"Test · "+(r.test||"Unspecified"),20);
 label(24,86,"Method · "+(r.method||"Unspecified"),16);
 label(24,110,"Unit · "+(r.unit||"—")+"     /     SD · "+fmt(r.sd)+"     /     "+n+" runs",14);
 const limits=[["UCL",r.upper],["UWL",r.uwl],["Mean",r.center],["LWL",r.lwl],["LCL",r.lower]];
 let last=86;
 limits.forEach(([t,v],i)=>{
 const color=i===2?"#6753cb":i===0||i===4?"#bf4254":"#b57710";
 const pos=Math.min(434-(4-i)*32,Math.max(last+32,y(v)));last=pos;
 shape("line",{x1:207,x2:965,y1:y(v),y2:y(v),stroke:color,"stroke-dasharray":i===2?"none":i%2?"3 5":"9 5","stroke-width":1.6});
 shape("line",{x1:184,x2:207,y1:pos,y2:y(v),stroke:color});
 label(18,pos+5,t,15,color);label(69,pos+5,fmt(v),13);
 });
 shape("polyline",{points:r.points.map(p=>x(p.run)+","+y(p.value)).join(" "),fill:"none",stroke:"#2566ed","stroke-width":1.7});
 const stride=Math.max(1,Math.ceil((n-1)/6));
 for(const p of r.points){
 const a=x(p.run),b=y(p.value);
 const marker=p.flag==="Inside"?shape("circle",{cx:a,cy:b,r:p.warning?5:n>120?2:4,fill:p.warning?"#ce8709":"#246bff"}):shape("path",{d:"M"+a+" "+(b-7)+"l7 7 -7 7 -7 -7z",fill:"#c63750",stroke:"white"});
 const title=document.createElementNS(svg.namespaceURI,"title");title.textContent=[p.date,"Run "+p.run,p.value+" "+r.unit,p.status].filter(Boolean).join(" · ");marker.append(title);
 if(n<=12&&String(fmt(p.value)).length<=8)label(a,b-13,fmt(p.value),12,"#214a95","middle");
 if(p.run===n||((p.run-1)%stride===0&&n-p.run>=stride))label(a,463,p.date||"Run "+p.run,13,"#334264","middle");
 }
 label(24,497,"Amber · warning only (±2 SD)       Red diamond · investigate       Control limits · ±3 SD",15);
 label(24,518,"Equal spacing by run order. Apply your approved release procedure.",13);
}
function update(){
 const panel=$("summary");report=null;$("qcResults").hidden=true;
 try{
 const dated=datedRuns($("monitoring").value,$("skip").checked,$("decimal").value==="comma");
 const r=qcStudy(historyMode?parse("baseline"):null,dated?.values??parse("monitoring"),$("qcMean").valueAsNumber,$("qcSD").valueAsNumber,$("rules").value);
 annotateQC(r,dated?.dates??runDates,$("testType").value.trim(),$("testMethod").value.trim(),$("unit").value.trim());
 $("readingHeader").textContent="Reading"+(r.unit?" · "+r.unit:"");
 panel.replaceChildren();
 const row=(text,cls="")=>{const a=document.createElement("div");a.textContent=text;a.className=cls;panel.append(a);return a};
 row("Runs to investigate","result-label");row(r.signals+" of "+r.points.length,"result-value");
 for(const [label,value] of [["UCL",r.upper],["UWL",r.uwl],["Mean",r.center],["LWL",r.lwl],["LCL",r.lower],["SD",r.sd]])row(label+" · "+fmt(value)+" "+r.unit).title=String(value);
 row("Warnings only · "+r.warnings);
 if(historyMode)row(r.base.length+" historical readings · Mean MR "+fmt(r.mr));
 row(r.signals?"Review flagged runs and investigate possible causes.":"No signals under the selected rules.");
 for(const p of r.points.filter(p=>p.flag!=="Inside").slice(0,4))row("Run "+p.run+" · "+p.flag);
 if(r.signals>4)row("See individual runs for the full list.");
 $("qcRows").innerHTML=r.points.map(p=>"<tr><td>"+p.run+"</td><td>"+(p.date||"—")+"</td><td>"+p.value+"</td><td title=\""+p.z+"\">"+fmt(p.z)+"</td><td>"+p.status+"</td></tr>").join("");
 draw(r);report=r;$("qcResults").hidden=false;
 }catch(e){
  panel.textContent=e.message;
  try{
   const data=historyMode?parse("baseline"):null;
   const center=historyMode?(data.length===1?data[0]:summarize(data).mean):$("qcMean").valueAsNumber;
   if(!Number.isFinite(center))return;
   const title=document.createElement("div"),v=document.createElement("div");
   title.textContent="Mean";title.className="result-label";v.className="result-value";v.textContent=fmt(center);
   panel.prepend(title,v);
  }catch{/* Keep the original input error. */}
 }
}
function mode(b){
 historyMode=b;$("basePanel").hidden=!b;$("fixedPanel").hidden=b;
 for(const name of ["past","fixed"]){const on=(name==="past")===b;$(name).classList.toggle("active",on);$(name).setAttribute("aria-pressed",String(on))}
 update()
}
$("past").onclick=()=>mode(true);$("fixed").onclick=()=>mode(false);
function reset(){runDates=null;
 for(const key of ["baseline","monitoring","qcMean","qcSD","unit","testType","testMethod"])$(key).value="";
 $("skip").checked=false;$("decimal").value="dot";$("importNote").textContent="Use historical readings in time order.";
}
$("example").onclick=()=>{
 if(globalThis.MLSector?.id==="petroleum"){reset();const [t,m,u]=MLSector.qc;
 $("testType").value=t+" · PET-024";$("testMethod").value=m;$("unit").value=u;
 $("baseline").value="850 849.9 850.1 850.2 849.8 850 850.1 849.9 850.1 849.9 850 850.2 849.8 850.1 849.9 850 850.1 849.9 850 850";
 $("monitoring").value=[850,850.1,849.9,850,850.2,850.6,850.1,850].join("\n");
 $("qcMean").value=850;$("qcSD").value=0.12;update();return}
 else if(globalThis.MLSector?.id==="microbiology"){
 reset();
 const [t,m,u]=MLSector.qc;
 $("testType").value=t+" · MB-01";$("testMethod").value=m;$("unit").value=u;
 $("baseline").value="24 22 26 23 25 21 27 24 23 25 26 22 25 23 24 26 22 24 23 25";
 $("monitoring").value=[23,25,22,24,26,23,31,25,24,22].join("\n");
 $("qcMean").value=24;$("qcSD").value=2;update();return
 }

 reset();$("baseline").value="10.1 9.9 10.05 10 10.1 10.2 9.8 9.95 10 10.05 10.15 10.1 9.9 10 10.05 10.1 9.95 10.05 9.9 10.15";
 $("testType").value="Nitrate in water · example";$("testMethod").value="Ion chromatography · demo SOP 01";
 $("monitoring").value=[10.05,10.15,9.95,10.02,10.29,10.6,10.04,10,9.95,10.1].join("\n");$("unit").value="mg/L";if(globalThis.MLSector){const [t,m,u]=MLSector.qc;$("testType").value=t+" · example";$("testMethod").value=m+" · demo SOP 01";$("unit").value=u}
 $("qcMean").value=10;$("qcSD").value=0.12;update()
};
$("clear").onclick=()=>{reset();update()};
for(const id of ["baseline","monitoring"])$(id).onpaste=e=>{const t=e.clipboardData?.getData("text/plain");if(t){e.preventDefault();$(id).value=t;
 if(id==="monitoring"){
 runDates=null;
 try{
 const comma=$("decimal").value==="comma",skip=$("skip").checked;
 const data=datedRuns(t,skip,comma);
 if(data){
 runDates=data.dates;
 $(id).value=(skip?"#\n":"")+data.values.map(v=>comma?String(v).replace(".",","):v).join("\n");
 }
 }catch{ /* update displays the original input error */ }
 }
 update()}};
document.querySelector("main").addEventListener("input",e=>{if(["monitoring","skip","decimal"].includes(e.target.id))runDates=null;if(e.target.id!=="qcFile")update()});
$("import").onclick=()=>$("qcFile").click();
$("qcFile").onchange=async()=>{
 try{
 const obj=JSON.parse(await $("qcFile").files[0].text());
 if(obj.schema!=="metrilite.statistics.v1"||!Array.isArray(obj.readings)||obj.readings.length<2||obj.readings.length>10000||!obj.readings.every(Number.isFinite))throw Error();
 $("baseline").value=($("skip").checked?"Historical\n":"")+obj.readings.map(v=>$("decimal").value==="comma"?String(v).replace(".",","):v).join("\n");
 $("importNote").textContent="Imported "+obj.readings.length+" readings. Confirm time order, stability and unit.";update();
 }catch{$("importNote").textContent="Import failed. Use a Statistics JSON export. Existing readings are unchanged."}
 $("qcFile").value="";
};
for(const type of ["csv","json","svg"])$(type).onclick=()=>{
 if(!report)return;
 const r=report,csv=qcCsv(r);
 const data=type==="csv"?csv:type==="json"?JSON.stringify(r,null,2):$("plot").outerHTML;
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data],{type:{csv:"text/csv",json:"application/json",svg:"image/svg+xml"}[type]}));a.download="metrilite-qc."+type;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
update();
})();
