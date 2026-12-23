(()=>{
 const $=id=>document.getElementById(id);
 let active,record;
 function update(){
  if($("toSalt"))$("toSalt").hidden=true;const box=$("chemResult");record=null;$("chemExports").hidden=true;$("caution").textContent="";
  try{
   const controls=[...active.querySelectorAll("input")];
   const x=Object.fromEntries(controls.map(el=>[el.dataset.key,el.valueAsNumber]));
   const basis=active.id==="blend"?$("blendBasis").value:"";
   const results=chemistry(active.id,x,basis);
   if(active.id==="blend"&&x.buffer>0){
    $("toSalt").hidden=false;
    $("toSalt").onclick=()=>{
     $("salt-mm").value=results["Aqueous buffer (mM)"];$("salt-ml").value=results["Aqueous phase (mL)"];
     $("salt").preset("");$("salt-purity").value="";
     $("salt").dataset.demo="Transferred aqueous values. Confirm that the method defines concentration as salt molarity.";activate("salt");
    }
   }
   const notes=active.dataset.reagent?[active.dataset.reagent]:[];
   if(["weigh","weighN","acid","acidN","salt"].includes(active.id))notes.push("Final solution volume · "+x.ml+" mL. Follow the method for dissolution or dilution and adjust to volume after cooling.");
   if(active.id==="pair")notes.push("Stock volumes HA : base = 1 : "+fmt(results["Conjugate base stock (mL)"]/results["Weak acid stock (mL)"])+". Verify pH and make up to "+x.ml+" mL per method.");
   if(active.id==="pair"&&Math.abs(x.ph-x.pka)>1)notes.push("Outside the usual pKa ± 1 working range. Consider another buffer system.");
   if(active.id==="blend"&&x.buffer>0)notes.push("Confirm buffer solubility at this organic fraction before mixing.");
   if(results["Stock aliquot (mL)"]<0.1)notes.push("Small transfer. Check pipette capability or plan an intermediate dilution.");
   $("caution").textContent=notes.join(" ");
   box.replaceChildren();
   Object.entries(results).forEach(([name,value],i)=>{
    const el=document.createElement("div");el.className=i?"":"result-label";el.textContent=i?name+" · "+fmt(value):name;box.append(el);
    if(value>0&&value<1&&["Stock aliquot (mL)","Weak acid stock (mL)","Conjugate base stock (mL)","Measure A (mL)","Measure B (mL)"].includes(name)) {
     const hint=document.createElement("small");hint.textContent=fmt(value*1000)+" µL";el.append(" · ",hint)
    }
    if(!i){const n=document.createElement("div");n.className="result-value";n.textContent=fmt(value);box.append(n)}
   });
   record={schema:"metrilite.chemistry.v1",mode:active.id,basis,inputs:Object.fromEntries(controls.map(el=>[el.parentElement.textContent.trim(),el.valueAsNumber])),results,notes,example:$("exampleNote").textContent!==""};
   $("chemExports").hidden=false;
  }catch(e){
   box.textContent=e.message;
   const x=Object.fromEntries([...active.querySelectorAll("input")].map(el=>[el.dataset.key,el.valueAsNumber]));
   const ok=n=>n>0&&Number.isFinite(n);
   const show=(label,n)=>{if(!ok(n))return;
    const title=document.createElement("div"),value=document.createElement("div");
    title.className="result-label";title.textContent=label;
    value.className="result-value";value.textContent=fmt(n);box.prepend(title,value);
   };
   if(["acid","acidN"].includes(active.id)&&ok(x.assay)&&x.assay<=100&&ok(x.density)&&ok(x.mw)){
    const stock=10*x.assay*x.density/x.mw;
    if(active.id==="acidN"&&ok(x.z))show("Stock normality (eq/L)",stock*x.z);
    show("Stock molarity (mol/L)",stock)
   }
   if(active.id==="pair"&&Number.isFinite(x.ph)&&Number.isFinite(x.pka))show("Base / acid ratio",10**(x.ph-x.pka));
   if(["weighN","inverse","normal"].includes(active.id)&&ok(x.mw)&&ok(x.z))show("Equivalent mass (g/eq)",x.mw/x.z);
  }
 }
 function activate(id){
  active=$(id);for(const el of document.querySelectorAll("[data-panel]"))el.hidden=el!==active;
  for(const b of choices){const on=b.dataset.method===id;b.classList.toggle("active",on);b.setAttribute("aria-pressed",String(on))}
  $("exampleNote").textContent=active.dataset.demo||"";update()
 }
 for(const p of document.querySelectorAll("[data-panel]"))setupReagents(p,update);
 const choices=[...$("methods").querySelectorAll("button")];
 for(const b of choices)b.onclick=()=>activate(b.dataset.method);
 document.querySelector("main").oninput=()=>{if(active.dataset.demo)$("exampleNote").textContent=active.dataset.demo="Started from example values. Verify every field.";update()};
 for(const id of ["example","clear"])$(id).onclick=()=>{
  if(active.id==="blend")$("blendBasis").value="aqueous";for(const input of active.querySelectorAll("input"))input.value=id==="clear"?"":input.dataset.example;
  if(active.preset)active.preset(id==="clear"?"":({molar:"NaCl",weigh:"NaCl",weighN:"NaOH",molal:"NaCl",normal:"H2SO4",inverse:"H2SO4",acid:"HCl",acidN:"HCl",salt:"C2H7NO2",pair:"acetate"})[active.id]);
  $("exampleNote").textContent=active.dataset.demo=id==="clear"?"":"Illustrative values only. Check your method and certificate.";update()
 };
 for(const type of ["csv","json"])$(type).onclick=()=>{
  if(!record)return;
  const rows=[["Mode",record.mode],["Example",record.example],["Buffer basis",record.basis],["Input","Value"],...Object.entries(record.inputs),["Output","Value"],...Object.entries(record.results),...record.notes.map(t=>["Note",t])];
  const csv=rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(",")).join("\n");
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([type==="csv"?csv:JSON.stringify(record,null,2)],{type:type==="csv"?"text/csv":"application/json"}));a.download="metrilite-"+active.id+"."+type;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 };
 activate(choices[0].dataset.method)
})();
