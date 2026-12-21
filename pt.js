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
 $("ptReport").hidden=true;
 try{
 const ref=$("assigned").valueAsNumber,a=$(en?"labU":"sigmaPT").valueAsNumber,b=$("refU").valueAsNumber;
 const values=numericRows($("lab").value,$("ptDecimal").value==="comma");
 rows=values.map(x=>ptScore(en,x,ref,a,b));
 $("ptRows").innerHTML=rows.map(r=>"<tr>"+r.map(v=>"<td>"+v+"</td>").join("")+"</tr>").join("");
 $("feedback").textContent=(en?"Eₙ":"z")+" · "+values.length+" assessed · "+rows.filter(r=>!["Within criterion","Satisfactory"].includes(r[3])).length+" to review. Apply the scheme’s rules.";
 $("ptReport").hidden=false;
 $("ptCSV").onclick=()=>{
 const csv=[["Result","Difference",en?"En":"z","Screen","Assigned",en?"Lab U":"SDPA","Reference U"],...rows.map(r=>[...r,ref,a,en?b:""])].map(r=>r.join(",")).join("\n");
 const link=document.createElement("a");link.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));link.download="metrilite-pt.csv";link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
 };
 }catch(e){$("feedback").textContent=e.message}
 }
 for(const id of ["zMode","enMode"])$(id).onclick=()=>{
 en=id==="enMode";$("zFields").hidden=en;$("enFields").hidden=!en;
 for(const el of [$("zMode"),$("enMode")]){el.classList.toggle("active",el.id===id);el.setAttribute("aria-pressed",String(el.id===id))}
 refresh()
 };
 $("demo").onclick=()=>{$("lab").value="102 105 107";$("assigned").value=100;$("sigmaPT").value=2;$("labU").value=4;$("refU").value=3;refresh()};
 $("erase").onclick=()=>{for(const k of ["lab","assigned","sigmaPT","labU","refU"])$(k).value="";refresh()};
 document.querySelector("main").oninput=refresh;
 $("lab").onpaste=e=>{const t=e.clipboardData?.getData("text/plain");if(t){e.preventDefault();$("lab").value=t;refresh()}};
 refresh()
})();
