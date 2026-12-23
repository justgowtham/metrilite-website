function ptScore(en,x,ref,a,b){
 const d=x-ref,den=en?Math.hypot(a,b):a;
 if(!(a>0)||en&&!(b>0)||!Number.isFinite(den)||!Number.isFinite(d/den))throw Error("Enter the assigned value and positive scoring parameters.");
 const score=d/den,t=Math.abs(score);
 const status=en?(t<1?"Within criterion":t===1?"Check boundary":"Investigate"):(t<=2?"Satisfactory":t<3?"Questionable":"Unsatisfactory");
 return [x,d,score,status];
}
(()=>{
 const $=id=>document.getElementById(id);
 let en=false,rows;
 function refresh(){
 $("ptReport").hidden=true;rows=null;$("ptCSV").onclick=null;$("ptRows").replaceChildren();
 try{
 const ref=$("assigned").valueAsNumber,a=$(en?"labU":"sigmaPT").valueAsNumber,b=$("refU").valueAsNumber;
 const values=numericRows($("lab").value,$("ptDecimal").value==="comma");
 rows=values.map(x=>ptScore(en,x,ref,a,b));
 $("ptRows").innerHTML=rows.map(r=>"<tr>"+r.map((v,i)=>{
 if(en||i<2)return typeof v==='number'&&i>0?'<td title="'+v+'">'+fmt(v)+'</td>':"<td>"+v+"</td>";
 const [fg,bg]={Satisfactory:["#08633d","#dbf8e9"],Questionable:["#704800","#fff1a3"],Unsatisfactory:["#a2182c","#ffe1e6"]}[r[3]];
 return '<td title="'+(i===2?v:'')+'"><span style="display:inline-block;padding:4px 9px;border-radius:9px;font-weight:700;color:'+fg+';background:'+bg+'">'+(i===2?fmt(v):v)+'</span></td>';
 }).join("")+"</tr>").join("");
 $("feedback").textContent=(en?"Eₙ":"z")+" · "+values.length+" assessed · "+rows.filter(r=>!["Within criterion","Satisfactory"].includes(r[3])).length+" to review. Apply the scheme’s rules.";
 $("ptReport").hidden=false;
 $("ptCSV").onclick=()=>{
 const csv=[["Result","Difference",en?"En":"z","Screen","Assigned",en?"Lab U":"SDPA","Reference U"],...rows.map(r=>[...r,ref,a,en?b:""])].map(r=>r.join(",")).join("\n");
 const link=document.createElement("a");link.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));link.download="metrilite-pt.csv";link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
 };
 }catch(e){
  const box=$("feedback");box.textContent=e.message;
  try{
   const a=numericRows($("lab").value,$("ptDecimal").value==="comma"),ref=$("assigned").valueAsNumber;
   if(a.length===1&&Number.isFinite(a[0]-ref)){
    const n=document.createElement("div");n.className="result-value";n.textContent="Δ = "+fmt(a[0]-ref);box.prepend(n)
   }
  }catch{}
 }
 }
 for(const id of ["zMode","enMode"])$(id).onclick=()=>{
 en=id==="enMode";$("zFields").hidden=en;$("enFields").hidden=!en;
 for(const el of [$("zMode"),$("enMode")]){el.classList.toggle("active",el.id===id);el.setAttribute("aria-pressed",String(el.id===id))}
 refresh()
 };
 $("demo").onclick=()=>{if(globalThis.MLSector?.id==="petroleum"){$("ptDecimal").value="dot";$("lab").value="850.2 850.5 850.7";$("assigned").value=850;$("sigmaPT").value=0.2;$("labU").value=0.3;$("refU").value=0.15;refresh();return}
 else if(globalThis.MLSector?.id==="microbiology"){
 $("ptDecimal").value="dot";$("lab").value="208 220 228";$("assigned").value=200;$("sigmaPT").value=8;$("labU").value=12;$("refU").value=9;refresh();return}
$("lab").value="102 105 107";$("assigned").value=100;$("sigmaPT").value=2;$("labU").value=4;$("refU").value=3;refresh()};
 $("erase").onclick=()=>{for(const k of ["lab","assigned","sigmaPT","labU","refU"])$(k).value="";refresh()};
 document.querySelector("main").oninput=refresh;
 $("lab").onpaste=e=>{const t=e.clipboardData?.getData("text/plain");if(t){e.preventDefault();$("lab").value=t;refresh()}};
 refresh()
})();
