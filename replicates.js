const $=id=>document.getElementById(id);
const limits=!!$("slope"),readValues=setupReadings("values");
let record=null;
if(limits){
 const params=new URLSearchParams(location.hash.slice(1));
 const slope=Number(params.get("slope"));
 if(Number.isFinite(slope)&&slope>0){
 $("slope").value=slope;$("units").value=(params.get("unit")||"").slice(0,30);
 $("origin").textContent="Imported from calibration. Verify slope and units.";
 $("slope").oninput=()=>$("origin").textContent="";
 }
}
function update(){
 record=null;$("exports").hidden=true;
 const box=$("result");
 try{
 const readings=readValues(),unit=$("units").value.trim();
 if(!limits&&readings.length===1){
  $("budgetLink").hidden=true;$("budgetLink").removeAttribute("href");
  box.innerHTML='<div class="result-label">Mean</div><div class="result-value">'+fmt(readings[0])+'</div><p>n = 1 · SD, u(x̄) — (n ≥ 2)</p>';
  return
 }
 let results;
 if(limits)results=detectionLimits(readings,$("slope").valueAsNumber);
 else{
 const {n,mean,sd,se}=summarize(readings);
 results={n,mean,sd,uMean:se,degreesOfFreedom:n-1};
 }
 const labels=limits?[["Estimated LOD",results.lod],["Estimated LOQ",results.loq]]:[["Standard uncertainty of mean",results.uMean],["Mean",results.mean]];
 box.replaceChildren();
 for(const [label,value] of labels){
 const title=document.createElement("div"),number=document.createElement("div");
 title.className="result-label";title.textContent=label;
 number.className="result-value";number.textContent=fmt(value)+" "+unit;box.append(title,number);
 }
 const sub=document.createElement("p");
 sub.textContent=results.n+" readings · "+(limits?"Blank response SD ":"Sample SD ")+fmt(results.sd)+(limits?"":" · df "+(results.n-1));
 box.append(sub);
 record={schema:limits?"metrilite.limits.v1":"metrilite.typeA.v1",unit,readings,results};
 if(!limits){
 const a=$("budgetLink");a.hidden=!(results.uMean>0);
 a.href="uncertainty.html#"+new URLSearchParams({from:"mean",u:results.uMean,unit});
 }
 $("exports").hidden=false;
 }catch(e){box.textContent=e.message;if($("budgetLink")){$("budgetLink").hidden=true;$("budgetLink").removeAttribute("href")}}
}
$("example").onclick=()=>{
 if(globalThis.MLSector?.id==="petroleum"){resetFormat();$("values").value="849.9 850.1 850.0 850.2 849.8 850.0";$("units").value="kg/m³";update();return}
 else if(globalThis.MLSector?.id==="microbiology"&&!limits){resetFormat();$("values").value="29.98\n30.02\n30.01\n29.99\n30.00\n30.03";$("units").value="min";update();return}

 resetFormat();$("values").value=limits?"0.10\n0.12\n0.09\n0.11\n0.13\n0.10":"9.98\n10.02\n10.01\n9.99\n10.00";
 if(limits){$("slope").value=2;$("origin").textContent="Example slope";}
 $("units").value=globalThis.MLSector?.qc[2]||"mg/L";update()
};
document.addEventListener("input",update);update();
for(const type of ["csv","json"])$(type).onclick=()=>{
 if(!record)return;
 const {readings,unit,results}=record;
 const keys=Object.keys(results);
 const safeUnit='"'+(/^[=+@-]/.test(unit)?"'":"")+unit.replaceAll('"','""')+'"';
 const csv=["observation,reading,parameter,value,output_unit",...Array.from({length:Math.max(keys.length,readings.length)},(_,i)=>[i<readings.length?i+1:"",readings[i],keys[i],results[keys[i]],i===0?safeUnit:""].join(","))].join("\n");
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([type==="csv"?csv:JSON.stringify(record,null,2)],{type:type==="csv"?"text/csv":"application/json"}));a.download=(limits?"limits":"type-a")+"."+type;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
