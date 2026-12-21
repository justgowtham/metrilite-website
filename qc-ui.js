(()=>{
const $=id=>document.getElementById(id);
let historyMode=true,report;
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
 const x=i=>n===1?477:156+632*(i-1)/(n-1),y=v=>276-220*((v-lo)/(hi-lo));
 const label=(x,y,t)=>shape("text",{x,y,"font-size":14,"font-family":"system-ui",fill:"#334264"},t);
 shape("rect",{width:820,height:340,rx:18,fill:"#f5f8ff"});
 label(20,28,"Metrilite · Individuals chart "+r.unit);label(446,324,"Run");
 let last=43;
 for(const [t,v] of [["UCL",r.upper],["Mean",r.center],["LCL",r.lower]]){
 shape("line",{x1:155,x2:790,y1:y(v),y2:y(v),stroke:t==="Mean"?"#7652df":"#9c6b34","stroke-dasharray":t==="Mean"?"none":"6 5","stroke-width":1.6});
 last=Math.max(last+18,y(v)+4);label(9,last,t+" "+Number(v.toPrecision(5)));
 }
 shape("polyline",{points:r.points.map(p=>x(p.run)+","+y(p.value)).join(" "),fill:"none",stroke:"#2566ed","stroke-width":1.7});
 for(const p of r.points){
 const a=x(p.run),b=y(p.value);
 const marker=p.flag==="Inside"?shape("circle",{cx:a,cy:b,r:n>120?1.7:4,fill:"#246bff"}):shape("path",{d:"M"+a+" "+(b-7)+"l7 7 -7 7 -7 -7z",fill:"#c6520a",stroke:"white"});
 const title=document.createElementNS(svg.namespaceURI,"title");title.textContent="Run "+p.run+" · "+p.value+" · "+p.flag;marker.append(title);
 if((p.run-1)%Math.max(1,Math.ceil(n/10))===0)label(a-5,301,p.run);
 }
}
function update(){
 const panel=$("summary");report=null;$("qcResults").hidden=true;
 try{
 const r=qcStudy(historyMode?parse("baseline"):null,parse("monitoring"),$("qcMean").valueAsNumber,$("qcSD").valueAsNumber,$("rules").value);
 r.unit=$("unit").value.trim();
 panel.replaceChildren();
 const row=(text,cls="")=>{const a=document.createElement("div");a.textContent=text;a.className=cls;panel.append(a)};
 row("Runs to investigate","result-label");row(r.signals+" of "+r.points.length,"result-value");
 for(const [label,value] of [["Upper limit",r.upper],["Center",r.center],["Lower limit",r.lower],["SD",r.sd]])row(label+" · "+fmt(value)+" "+r.unit);
 if(historyMode)row(r.base.length+" historical readings · Mean MR "+fmt(r.mr));
 row(r.signals?"Review flagged runs and investigate possible causes.":"No signals under the selected rules.");
 for(const p of r.points.filter(p=>p.flag!=="Inside").slice(0,4))row("Run "+p.run+" · "+p.flag);
 if(r.signals>4)row("See individual runs for the full list.");
 $("qcRows").innerHTML=r.points.map(p=>"<tr><td>"+p.run+"</td><td>"+fmt(p.value)+"</td><td>"+fmt(p.z)+"</td><td>"+p.flag+"</td></tr>").join("");
 draw(r);report=r;$("qcResults").hidden=false;
 }catch(e){panel.textContent=e.message}
}
function mode(b){
 historyMode=b;$("basePanel").hidden=!b;$("fixedPanel").hidden=b;
 for(const name of ["past","fixed"]){const on=(name==="past")===b;$(name).classList.toggle("active",on);$(name).setAttribute("aria-pressed",String(on))}
 update()
}
$("past").onclick=()=>mode(true);$("fixed").onclick=()=>mode(false);
function reset(){
 for(const key of ["baseline","monitoring","qcMean","qcSD","unit"])$(key).value="";
 $("skip").checked=false;$("decimal").value="dot";$("importNote").textContent="Use historical readings in time order.";
}
$("example").onclick=()=>{
 reset();$("baseline").value="10.1 9.9 10.05 10 10.1 10.2 9.8 9.95 10 10.05 10.15 10.1 9.9 10 10.05 10.1 9.95 10.05 9.9 10.15";
 $("monitoring").value="10.05 10.15 9.95 10.02 10.1 10.6 10.04 10 9.95 10.1";$("unit").value="mg/L";$("qcMean").value=10;$("qcSD").value=0.12;update()
};
$("clear").onclick=()=>{reset();update()};
for(const id of ["baseline","monitoring"])$(id).onpaste=e=>{const t=e.clipboardData?.getData("text/plain");if(t){e.preventDefault();$(id).value=t;update()}};
document.querySelector("main").addEventListener("input",e=>{if(e.target.id!=="qcFile")update()});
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
 const r=report,csv=["series,run,value,center,SD,LCL,UCL,z,status,rules,unit",...(r.base||[]).map((v,i)=>["baseline",i+1,v].join(",")),...r.points.map(p=>["new",p.run,p.value,r.center,r.sd,r.lower,r.upper,p.z,p.flag,r.rules,'"'+(/^[=+@-]/.test(r.unit)?"'":"")+r.unit.replaceAll('"','""')+'"'].join(","))].join("\n");
 const data=type==="csv"?csv:type==="json"?JSON.stringify(r,null,2):$("plot").outerHTML;
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data],{type:{csv:"text/csv",json:"application/json",svg:"image/svg+xml"}[type]}));a.download="metrilite-qc."+type;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
update();
})();
