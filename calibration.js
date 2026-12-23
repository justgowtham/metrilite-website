const $=id=>document.getElementById(id);
let residual=false,report;
const physical=globalThis.MLSector&&['mechanical','manufacturing'].includes(MLSector.id);
if(physical){
 document.querySelector('label[for=pairs]').textContent='Reference value (x) and response (y)';
 $("unit").parentNode.firstChild.textContent='Reference unit';
 document.querySelector('main h1 + p').textContent='Fit a line to reference values and instrument readings. Review residuals and bias.';
}
for(const u of physical?['mm','µm','m','N','N·m','kPa','bar','g','kg','°C','V','unitless']:[...massVolume.map(x=>x[0]),"mg/kg","µg/kg","ng/kg","µmol/L","mmol/L","mol/L","%","ppm","ppb","unitless"])$("unit").add(new Option(u,u));
$("unit").value=physical?"mm":globalThis.MLSector?.id==="clinical"?"mmol/L":"mg/L";
let importedLevels=null;
const incoming=new URLSearchParams(location.hash.slice(1)).get("levels");
if(!physical&&incoming!==null){
 const levels=incoming.split(",").map(Number);
 $("pairs").value=levels.length<=100&&levels.every(x=>x>0&&Number.isFinite(x))?levels.map(x=>x+"\t").join("\n"):"";
 if($("pairs").value){
 importedLevels=levels;$("unit").value="mg/L";
 $("hint").textContent="Imported levels in mg/L. Paste one response column in the same order, or replace both columns.";
}
}
const readValues=setupReadings("pairs",true,()=>importedLevels);
function plot(){
 const {low,high,rows,unit,weight}=report;
 const ys=rows.flatMap(r=>residual?[0,r.residual]:[r.y,r.fitted]);
 const max=Math.max(...ys),min=Math.min(...ys),span=max-min;
 const x=v=>143+610*((v-low)/(high-low)),y=v=>span?288-222*((v-min)/span):177;
 const short=v=>fmt(v);
 let svg='<rect width="800" height="360" fill="#f5f8ff" rx="18"/><g font-family="system-ui" fill="#334264" font-size="14">';
 const title=(residual?"Residuals":"Response")+" · "+weight;
 svg+='<text x="18" y="30" font-weight="bold">'+title+'</text><text x="460" y="30">Metrilite · R² '+fmt(report.r2)+'</text>';
 for(let i=0;i<=4;i++){
 const a=low+(high-low)*(i/4),b=min+span*(i/4);
 svg+=`<text text-anchor="middle" x="${x(a)}" y="312">${short(a)}</text>`;
 if(span||!i)svg+=`<path d="M143 ${y(b)}H753" stroke="#dbe3f3"/><text x="132" y="${y(b)+5}" text-anchor="end">${short(b)}</text>`;
 }
 const end=v=>residual?0:rows.find(r=>r.x===v).fitted;
 svg+=`<text x="448" y="343" text-anchor="middle">${physical?"Reference":"Concentration"} (${unit})</text><path d="M143 ${y(end(low))} L753 ${y(end(high))}" stroke="#7854ed" stroke-width="2"/>`;
 for(const r of rows){
 const v=residual?r.residual:r.y;
 svg+=`<circle cx="${x(r.x)}" cy="${y(v)}" r="5" stroke="white" fill="#246bff"><title>${r.x} · ${fmt(v)}</title></circle>`;
 }
 $("graph").setAttribute("aria-label",title);
 $("graph").innerHTML=svg+"</g>";
}
function update(){
 $("analysis").hidden=true;report=null;
 try{
 const power=Number($("weight").value),weight=["Unweighted","1/x","1/x²"][power],unit=$("unit").value;
 const points=readValues();
 if(points.length<3){
  $("fit").textContent="n = "+points.length+" · n ≥ 3";
  $("limitsLink").removeAttribute("href");$("limitsLink").hidden=true;
  return
 }
 const fit=fitLine(points,power);
 report={schema:"metrilite.calibration.v1",unit,weight,...fit};
 const {slope,intercept,r2,rows}=fit;
 $("fit").innerHTML='<div class="result-label">'+weight+' · '+rows.length+' readings</div><div class="result-value">R² '+fmt(r2)+'</div><h3>y = '+fmt(slope)+'x '+(intercept<0?'−':'+')+' '+fmt(Math.abs(intercept))+'</h3><p>Slope · '+fmt(slope)+'<br>Intercept · '+fmt(intercept)+'</p>';
 $("fit").title="R² "+r2+" · "+slope+" · "+intercept;
 $("caption").textContent=(physical?"Reference values in ":"Concentrations in ")+unit+". Residuals in response units. A dash indicates undefined bias.";
 $("bodyRows").innerHTML=rows.map(r=>"<tr>"+[r.x,r.y,r.fitted,r.residual,r.back,r.biasPercent].map((v,i)=>'<td title="'+(v??"")+'">'+(v===null?"—":i<2?String(v):fmt(v))+"</td>").join("")+"</tr>").join("");
 $("limitsLink").href="limits.html#"+new URLSearchParams({slope,unit});$("limitsLink").hidden=slope<=0;plot();$("analysis").hidden=false;
 }catch(e){report=null;$("limitsLink").removeAttribute("href");$("limitsLink").hidden=true;$("fit").textContent=e.message}
}
$("pairs").oninput=$("weight").onchange=$("unit").onchange=update;

$("example").onclick=()=>{importedLevels=null;resetFormat();$("pairs").value=$("pairs").defaultValue;$("unit").value=physical?"mm":globalThis.MLSector?.id==="clinical"?"mmol/L":"mg/L";$("weight").value="0";$("hint").textContent="Example data. Replace both columns with your readings.";update()};
for(const id of ["curve","resid"])$(id).onclick=()=>{
 residual=id==="resid";$("curve").setAttribute("aria-pressed",String(!residual));$("resid").setAttribute("aria-pressed",String(residual));plot()
};
for(const id of ["save","json","csv"])$(id).onclick=()=>{
 if(!report)return;
 const {unit,weight,slope,intercept,r2,rows}=report;
 const ext=id==="save"?"svg":id;
 const csv=["unit,weighting,slope,intercept,r2,x,y,relative_weight,fitted,residual,back_calculated,bias_percent",...rows.map(r=>[unit,weight,slope,intercept,r2,...Object.values(r)].join(","))].join("\n");
 const content=ext==="svg"?$("graph").outerHTML:ext==="json"?JSON.stringify(report,null,2):csv;
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([content],{type:{svg:"image/svg+xml",json:"application/json",csv:"text/csv"}[ext]}));a.download="metrilite-"+(residual&&ext==="svg"?"residuals":"calibration")+"."+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
update();
