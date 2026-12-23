(()=>{
 const $=id=>document.getElementById(id),q=s=>document.querySelector("#pasteOptions "+s);
 const series=$("values"),decimal=q("select"),skip=q("input"),slope=$("slope"),units=$("units");
 const modes={
 blank:["Blank responses · same response unit as calibration","0.05 0.07 0.06 0.04 0.08 0.05"],
 fit:["Low-range concentration and response · two columns, one pair per row","0.02\t0.045\n0.04\t0.079\n0.06\t0.118\n0.08\t0.165\n0.10\t0.198"],
 series:["Y-intercepts · one per independent low-range curve, same response units","0.012 0.018 0.009 0.014 0.016"],
 sn:["Concentration and measured S/N · two columns, one pair per row","0.01\t2\n0.02\t4\n0.05\t10\n0.10\t21"]
 };
 const params=new URLSearchParams(location.hash.slice(1)),imported=Number(params.get("slope"));
 let mode,record;
 const drafts={},buttons=document.querySelectorAll("[data-limit]");
 function update(){
  record=null;$("exports").hidden=true;
  const box=$("result");box.replaceChildren();
  const paired=mode==="fit"||mode==="sn";
  q("output").textContent="";
  try{
   if(!series.value.trim())throw Error("Paste your readings or load an example.");
   const data=numericRows(series.value,decimal.value==="comma",paired,skip.checked);
   q("output").textContent=data.length+(paired?" pairs":" readings");
   if(!paired){
    const sd=data.length>=2?summarize(data).sd:null;
    if(sd===null||sd===0||!(slope.valueAsNumber>0)){
     const number=document.createElement("div");number.className="result-value";
     number.textContent=sd===null?"n = 1":"SD = "+fmt(sd);
     const note=document.createElement("p");note.textContent="LOD / LOQ —  "+(sd===null?"n ≥ 2":sd===0?"SD > 0":"Δy/Δx > 0");
     box.append(number,note);return
    }
   }
   const results=limitEstimate(mode,data,slope.valueAsNumber),unit=units.value.trim();
   function row(t,c=""){const el=document.createElement("div");el.className=c;el.textContent=t;box.append(el)}
   for(const k of ["lod","loq"]){
    row(k.toUpperCase()+(mode==="sn"?" · tested candidate":" · estimate"),"result-label");
    row(results[k]===null?"Not reached":fmt(results[k])+" "+unit,"result-value");
   }
   if(mode==="sn")row("Lowest tested level where every replicate meets S/N ≥ 3 for LOD or ≥ 10 for LOQ. Confirm performance.");
   else {
    row("SD · "+fmt(results.sd)+"   /   Slope · "+fmt(results.slope));
    row("LOD = 3.3 × SD / slope · LOQ = 10 × SD / slope");
    if(mode==="fit"&&(results.lod<Math.min(...data.map(r=>r[0]))||results.loq>Math.max(...data.map(r=>r[0]))))row("An estimate lies outside the tested range. Verify near the limits.");
   }
   record={mode,unit,data,results};
   $("exports").hidden=false;
  }catch(e){box.textContent=e.message}
 }
 function select(next){
  if(mode)drafts[mode]=[series.value,decimal.value,skip.checked,slope.value,units.value,$("origin").textContent];
  mode=next;
  const use=Number.isFinite(imported)&&imported>0&&["blank","series"].includes(mode);
  [series.value,decimal.value,skip.checked,slope.value,units.value,$("origin").textContent]=drafts[mode]||["","dot",false,use?imported:"",use?(params.get("unit")||"").slice(0,30):"",use?"Calibration slope imported. Verify units and range.":""];
  for(const b of buttons){const on=b.dataset.limit===mode;b.classList.toggle("active",on);b.setAttribute("aria-pressed",String(on))}
  document.querySelector('label[for="values"]').textContent=modes[mode][0];
  slope.hidden=document.querySelector('label[for="slope"]').hidden=mode==="fit"||mode==="sn";
  series.setAttribute("data-help",modes[mode][0]);series.placeholder=modes[mode][1];update();
 }
 for(const b of buttons)b.onclick=()=>select(b.dataset.limit);
 series.onpaste=e=>{const t=e.clipboardData?.getData("text/plain");if(t){e.preventDefault();series.value=t;update()}};
 q("button").onclick=()=>{series.value="";update()};
 $("example").onclick=()=>{series.value=modes[mode][1];skip.checked=false;decimal.value="dot";slope.value=2;units.value=globalThis.MLSector?.qc[2]||"mg/L";$("origin").textContent="Illustrative data. Verify all inputs.";update()};
 document.querySelector("main").oninput=e=>{if(e.target===slope)$("origin").textContent="";update()};
 for(const type of ["csv","json"])$(type).onclick=()=>{
 if(!record)return;
 const {unit,data,results}=record;
 const rows=[["Method",mode],["Unit",/^[=+@-]/.test(unit)?"'"+unit:unit],...Object.entries(results).map(([k,v])=>[k,v??"Not reached"]),Array.isArray(data[0])?["Concentration",mode==="fit"?"Response":"S/N"]:[mode==="series"?"Intercept":"Blank"],...data.map(v=>[v].flat())];
 const csv=rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(",")).join("\n");
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([type==="csv"?csv:JSON.stringify(record,null,2)]));a.download="limits-"+mode+"."+type;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 };
 select("blank");
})();
