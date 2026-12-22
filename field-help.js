(()=>{
 const hints={
 search:globalThis.MLSector?"Find tools in this sector. Use the arrow keys and Enter to open a match.":"Find a calculator or sector. Use the arrow keys and Enter to open a match.",
 query:"Type a tool name or keyword to filter this directory.",sector:"Open the chosen sector or return to all tools.",
 decimal:"Match the decimal separator in your pasted numbers. Choose point for 1.25 or comma for 1,25.",
 skip:"Ignore the first pasted row if it contains headings.",
 series:"Paste one set of measurements in the same unit. Each number counts as a reading.",
 slope:"Enter the positive calibration slope in response units per concentration unit.",
 units:"Label the result with its unit. This does not convert values.",
 amount:"Enter the quantity expressed in the From unit.",from:"Choose the unit of your original measurement.",to:"Choose the unit you want the result expressed in.",
 density:"Enter the sample density in kg/L to convert mass fraction to or from mass per volume.",
 mw:"Enter the analyte’s molar mass in g/mol.",valence:"Enter the magnitude of the ionic charge, for example 2 for Ca²⁺.",
 stock:"Enter the concentration of the starting solution.",stockUnit:"Choose the unit for your stock concentration.",
 target:"Enter the lower concentration you want to prepare.",targetUnit:"Choose the unit for the target concentration.",
 volume:"Enter the total volume after dilution, including the stock aliquot.",volumeUnit:"Choose the volume unit for the final solution and stock aliquot.",
 mass:"Enter the weighed mass in mg before correcting for purity.",purity:"Enter certified analyte purity as a percentage, for example 99.5.",
 stockVol:"Enter the total volume of the prepared stock in mL.",source:"Choose whether to prepare levels from the stock or an intermediate solution.",
 mid:"Enter the desired concentration of the intermediate solution in mg/L.",midVol:"Enter its final volume in mL, including the stock aliquot.",
 vol:"Enter the volume in mL to keep at each level after all transfers.",
 levels:"Paste the target concentrations in mg/L. Each value creates one calibration level.",
 pairs:"Paste concentration and response in two columns, with one pair per line.",
 weight:"Choose regression weights supported by your method. Inverse weights require positive concentrations.",
 unit:"Enter one common unit for these results. The numbers are not converted.",
 lower:"Optional minimum acceptable mean recovery (%) from your protocol.",
 upper:"Optional maximum acceptable mean recovery or RSD (%) for the selected study.",
 field:"Get guidance and references for your sector without changing the current model.",
 file:"Choose a saved validation or Type A JSON export to reuse its results.",
 rw:"Enter the relative standard deviation (%) from representative long-term within-lab data.",
 biasPct:"Enter signed bias as 100 × (mean − certified value) / certified value.",
 sd:"Enter 100 × CRM sample SD / certified value, not the standard error.",
 n:"Enter the number of independent CRM results used to estimate bias.",
 refU:"Enter relative standard uncertainty (%) of the certified value. Divide expanded uncertainty by its k first.",
 multi:"Paste bias (%) and relative reference standard uncertainty (%) in two columns, one CRM per row.",
 recoveries:"Enter individual recoveries as percentages, for example 98 and 102.",
 stockU:"Enter relative standard uncertainty (%) of the spiking solution concentration.",
 volU:"Enter relative standard uncertainty (%) of the volume delivered for spiking.",
 matrix:"Confirm that recovery studies represent the matrices and the method does not already correct recovery.",
 sr:"Enter interlaboratory reproducibility as an RSD (%), not a reproducibility limit.",
 suitable:"Confirm the collaborative study applies to your method, material and reporting level.",
 bulk:"Paste one component per row with its name, code, magnitude, sensitivity and certificate k if needed.",
 coverage:"Multiply combined standard uncertainty by this factor to calculate expanded uncertainty.",
 baseline:"Paste stable historical readings in time order. These establish the chart limits.",
 monitoring:"Paste later results in time order. These do not change your baseline limits.",
 qcMean:"Enter your established center line in the same units as the new readings.",
 qcSD:"Enter the established standard deviation for individual results, not the standard error of the mean.",
 qcFile:"Choose a Statistics JSON file containing time-ordered historical readings."
 };
 function help(e){
  if(e.getAttribute?.("data-help"))return e.getAttribute("data-help");
  const id=e.id,byId=id=>document.getElementById(id);
  if(e.closest(".part")){
   const i=[...e.closest(".part").querySelectorAll("input,select")].indexOf(e);
   const kind=e.closest(".part").querySelector("select").value;
   return ["Name this source of uncertainty, for example balance calibration.","Choose the form in which this uncertainty is supplied.",({U:"Enter the expanded uncertainty from the certificate.",R:"Enter the half-width of the rectangular interval.",T:"Enter the half-width of the triangular interval."})[kind]||"Enter one standard uncertainty for this component.","Enter the signed change in output per unit change of this input.","Enter the coverage factor printed on the calibration certificate."][i];
  }
  if(e.getAttribute("aria-label")==="Decimal format")return hints.decimal;
  if(id==="mode")return byId("levels")?"Independent levels use one source. Serial levels use the preceding solution.":"Choose the study design that matches how your readings were collected.";
  if(id==="values")return byId("slope")?"Paste replicate blank responses in the same response units as the slope.":"Paste independent repeat measurements of the same quantity.";
  if(id==="unit"&&byId("weight"))return "Choose the unit of x. This labels the calibration data without converting it.";
  if(id==="unit"&&byId("components"))return "Enter the unit after sensitivities have converted all contributions to one output basis.";
  if(id==="ref")return byId("mode").value==="crm"?"Enter the certified concentration in the same unit as the results.":"Enter the added concentration in the final sample after dilution.";
  if(id==="data")return byId("guide").textContent;
  if(id==="pairs"&&byId("hint")?.textContent.startsWith("Imported"))return "Paste one response per imported level in order, or replace both columns.";
  return hints[id]||(!id&&e.type==="checkbox"?hints.skip:"");
 }
 const selector="input,select,textarea,button[data-help]";
 const tip=document.createElement("div");
 tip.id="mlTip";tip.hidden=true;tip.setAttribute("aria-hidden","true");document.body.append(tip);
 const descriptions=new WeakMap();
 let count=0,active,timer;
 function describe(e){
  const text=help(e);if(!text)return "";
  let d=descriptions.get(e);
  if(!d){d=document.createElement("span");d.hidden=true;d.id="mlDesc"+(++count);document.body.append(d);descriptions.set(e,d);
   e.setAttribute("aria-describedby",[e.getAttribute("aria-describedby"),d.id].filter(Boolean).join(" "));}
  if(d.textContent!==text)d.textContent=text;
  return text;
 }
 function hide(){clearTimeout(timer);active=null;tip.hidden=true}
 function show(e,delay){
  hide();if(e.matches("button.active,button[aria-pressed=true]"))return;const text=describe(e);if(!text||e.disabled)return;
  active=e;timer=setTimeout(()=>{
   if(!e.isConnected||!e.getClientRects().length)return;
   const r=e.getBoundingClientRect(),v=window.visualViewport;
   const top=v?.offsetTop||0,left=v?.offsetLeft||0,w=v?.width||innerWidth,h=v?.height||innerHeight;
   tip.textContent=text;tip.hidden=false;tip.style.maxWidth=Math.min(300,w-24)+"px";
   const tw=tip.offsetWidth,th=tip.offsetHeight;
   let y=r.top-th-9;
   if(y<top+6)y=r.bottom+9;
   let x=Math.max(left+10,Math.min(left+w-tw-10,r.left));
   if(e.id==="search"&&!document.getElementById("matches")?.hidden){hide();return}
   if(y+th>top+h-6){hide();return}
   tip.style.top=y+"px";tip.style.left=x+"px";
  },delay);
 }
 document.querySelectorAll(selector).forEach(describe);
 document.addEventListener("pointerover",e=>{if(e.pointerType!=="touch"&&e.target.matches(selector))show(e.target,280)});
 document.addEventListener("pointerout",e=>{if(active===e.target&&e.pointerType!=="touch")hide()});
 document.addEventListener("focusin",e=>{if(e.target.matches(selector))show(e.target,120);else hide()});
 document.addEventListener("focusout",hide);document.addEventListener("click",e=>{if(e.target.closest("button"))hide()});
 document.addEventListener("pointerdown",e=>{if(!e.target.matches(selector))hide();else if(e.pointerType==="touch")show(e.target,200)});
 document.addEventListener("keydown",hide);
 document.addEventListener("input",hide,true);
 document.addEventListener("change",()=>document.querySelectorAll(selector).forEach(describe));
 document.addEventListener("scroll",hide,true);
 window.addEventListener("resize",hide);
 const host=document.getElementById("components")||document.getElementById("entries");
 if(host)new MutationObserver(changes=>{
  for(const change of changes){
   for(const n of change.removedNodes)n.querySelectorAll?.(selector).forEach(e=>descriptions.get(e)?.remove());
   for(const n of change.addedNodes)n.querySelectorAll?.(selector).forEach(describe);
  }
 }).observe(host,{childList:true});
})();
