(()=>{
 const el=id=>document.getElementById(id);
 const field=el("search"),popup=el("matches"),menu=el("menu"),links=el("mobile"),opener=el("openSearch");
 const wrap=field.closest(".searchArea");
 const items=[["Solution chemistry", "chemistry.html", "molarity molality normality molar mass normal acid HCl sulfuric concentration equivalents purity density", "Solution preparation"], ["Mobile phase & buffers", "mobile-phase.html", "HPLC LC-MS buffer pH pKa salt aqueous acetonitrile methanol organic additive formate acetate phosphate", "Solution preparation"],["Reference materials and reagents","materials.html","CRM inventory lot expiry retest purity potency stock preparation working solution","Solution preparation"],["Equipment register","equipment.html","calibration certificate instruments maintenance verification intermediate checks traceability due","Quality control"],["Audit dashboard","dashboard.html","ISO audit findings overdue owners corrective actions CAPA progress root cause fishbone 5 whys investigation","Quality control"],["Workplace safety audit","safety-audit.html","ISO 45001 OHS PPE occupational health safety risk hazards incident checklist","Quality control"],["Environmental audit","ems-audit.html","ISO 14001 EMS waste water emissions compliance environmental checklist","Quality control"],["Quality management audit","qms-audit.html","ISO 9001 2026 QMS quality management products services suppliers manufacturing checklist","Quality control"],["Food safety audit","food-audit.html","ISO 22000 HACCP CCP PRP OPRP food agriculture recall checklist","Quality control"],["Medical laboratory audit","medical-audit.html","ISO 15189 clinical POCT patient EQA checklist","Quality control"],["Laboratory audit","audit.html","ISO IEC 17025 checklist compliance evidence nonconforming corrective action","Quality control"],["Proficiency testing","proficiency.html","PT z score En comparison laboratory","Quality control"],["Quality control","quality.html","QC individuals shewhart control chart run history monitoring control limits","Quality control"],["Measurement uncertainty","uncertainty.html","GUM Nordtest uncertainty budget field guide assessment clinical consumer product metrology type B","Method validation & uncertainty"],["Unit Converter", "metrilite-unit-converter.html", "ppm ppb ppt mg/kg ng/g µg/g torque force SI prefixes femto density clinical chemistry Units & measurements", "Units & measurements"], ["Dilution Calculator", "dilution.html", "solution working standard c1v1 c2v2 Solution preparation", "Solution preparation"], ["Standard Preparation", "standards.html", "intermediate stock serial dilution Solution preparation", "Solution preparation"], ["Descriptive Statistics", "statistics.html", "median variance standard deviation standard error plot sd precision chart Data analysis", "Data analysis"], ["Calibration Curve", "calibration.html", "weighted regression linearity slope intercept r2 r² Data analysis", "Data analysis"], ["Recovery & Precision", "validation.html", "accuracy spike recovery certified reference material CRM bias repeatability intermediate precision anova rsd Method validation & uncertainty", "Method validation & uncertainty"], ["LOD & LOQ", "limits.html", "detection quantitation sensitivity blank slope Method validation & uncertainty", "Method validation & uncertainty"], ["Type A uncertainty", "type-a.html", "repeatability standard deviation sd standard error Method validation & uncertainty", "Method validation & uncertainty"], ["Medical & Clinical", "tools.html?sector=clinical", "Clinical units and measurement statistics", "Sector"], ["Mechanical & Metrology", "tools.html?sector=mechanical", "Dimensions, pressure and force", "Sector"], ["Food & Agriculture", "tools.html?sector=food", "Concentrations and sample analysis", "Sector"], ["Chemical & Environmental", "tools.html?sector=chemical", "Standards, solutions and calibration", "Sector"], ["Manufacturing & Engineering", "tools.html?sector=manufacturing", "Measurements and process data", "Sector"], ["Commercial Products", "tools.html?sector=products", "Product testing and data analysis", "Sector"]];
 function toggle(open){links.hidden=!open;menu.setAttribute("aria-expanded",String(open))}
 function hide(){wrap.classList.remove("expanded");popup.hidden=true;field.setAttribute("aria-expanded","false");opener.setAttribute("aria-expanded","false")}
 function render(){
  const terms=field.value.trim().toLowerCase().split(/\s+/);
  popup.replaceChildren();
  const rows=items.filter(([label,url,tags])=>terms.every(t=>(label+" "+tags).toLowerCase().includes(t)));
  for(const [label,url,tags,category] of rows){
   const a=document.createElement("a"),small=document.createElement("small");
   a.href=url;a.textContent=label;small.textContent=category;a.append(small);popup.append(a);
  }
  if(!rows.length){const a=document.createElement("a");a.href="tools.html";a.textContent="No matches · Explore all tools →";popup.append(a)}
  popup.hidden=false;field.setAttribute("aria-expanded","true");
 }
 field.addEventListener("input",e=>{e.stopPropagation();render()});
 field.addEventListener("focus",render);
 opener.onclick=()=>{toggle(false);if(wrap.classList.contains("expanded")){hide();return}wrap.classList.add("expanded");opener.setAttribute("aria-expanded","true");field.focus();render()};
 menu.onclick=()=>{hide();toggle(links.hidden)};
 document.addEventListener("click",e=>{if(!menu.contains(e.target))toggle(false);if(!wrap.contains(e.target)&&!opener.contains(e.target))hide()});
 document.addEventListener("focusin",e=>{if(!wrap.contains(e.target)&&!opener.contains(e.target))hide();if(!links.contains(e.target)&&!menu.contains(e.target))toggle(false)});
 document.addEventListener("keydown",e=>{
  if(e.key==="Escape"){if(wrap.classList.contains("expanded"))opener.focus();else if(wrap.contains(e.target))field.focus();if(!links.hidden)menu.focus();toggle(false);hide();return}
  if(!wrap.contains(e.target))return;
  if(e.key==="ArrowDown"||e.key==="ArrowUp"){
   e.preventDefault();if(popup.hidden)render();
   const nodes=[field,...popup.children],step=e.key==="ArrowDown"?1:-1;
   nodes[(nodes.indexOf(e.target)+step+nodes.length)%nodes.length].focus();
  }else if(e.target===field&&e.key==="Enter"){e.preventDefault();if(popup.hidden)render();popup.firstChild.click()}
 });
})();
