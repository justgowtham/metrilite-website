// First-order propagation for uncorrelated inputs. Nordtest CRM estimates use % throughout.
function makeBudget(method,lines,k,rw=null){
 if(!Number.isFinite(k)||k<=0)throw Error("Enter a positive coverage factor.");
 if(!lines.length||lines.length>200)throw Error("Enter 1–200 rows.");
 const parts=[];
 function add(label,u,c=1){
  const term=Math.abs(u*c);
  if(!(u>=0&&Number.isFinite(term))||(!term&&u&&c))throw Error("Check input magnitudes and units.");
  parts.push({label,u,c,term});
 }
 const extra={};
 if(method==="gum"){
  lines.forEach(([name,kind,x,c,d],i)=>{
   if(!(x>=0&&Number.isFinite(c)))throw Error("Check row "+(i+1)+". Magnitudes must be nonnegative.");
   const div={A:1,B:1,R:Math.sqrt(3),T:Math.sqrt(6),U:d}[kind];
   if(!(div>0&&Number.isFinite(div)))throw Error("Check the type and divisor on row "+(i+1)+".");
   add(name,x/div,c);
  });
 }else if(method==="lab"){
  if(!(rw>0&&Number.isFinite(rw)))throw Error("Enter a positive reproducibility RSD.");
  add("Reproducibility",rw);
 }else{
  if(!(Number.isFinite(rw)&&rw>0))throw Error("Enter the within-lab standard uncertainty in percent.");
  add("Within laboratory",rw);
  if(method==="known"){
   if(!(lines[0][0]>=0&&Number.isFinite(lines[0][0])))throw Error("Enter the evaluated standard uncertainty of bias.");
   add("Bias uncertainty",lines[0][0]);
  }else if(method==="one"){
   if(lines.length!==1)throw Error("Use one row for a single CRM.");
   const [bias,s,n,ref]=lines[0];
   if(!(Number.isFinite(bias)&&s>=0&&Number.isSafeInteger(n)&&n>=2&&ref>=0))throw Error("Check SD, count and reference uncertainty.");
   add("Absolute bias",Math.abs(bias));add("SE of CRM mean",s/Math.sqrt(n));add("Reference",ref);
  }else if(method==="spike"){
   const [values,stock,volume]=lines[0];
   if(values.length<2||!values.every(Number.isFinite)||![stock,volume].every(x=>Number.isFinite(x)&&x>=0))throw Error("Enter the recoveries and both standard uncertainties.");
   add("RMS recovery bias",Math.hypot(...values.map(x=>x-100))/Math.sqrt(values.length));
   add("Stock standard",stock);add("Delivery volume",volume);
  }else if(method==="many"){
   if(lines.length<2||lines.some(([b,u])=>!Number.isFinite(b)||!(u>=0)))throw Error("Enter at least two CRM rows with nonnegative reference uncertainties.");
   add("RMS bias",Math.hypot(...lines.map(r=>r[0]))/Math.sqrt(lines.length));
   add("Mean reference u",lines.reduce((s,r)=>s+r[1]/lines.length,0));
  }else throw Error("Choose a model.");
  extra.uBias=Math.hypot(...parts.slice(1).map(p=>p.term));
 }
 const uc=Math.hypot(...parts.map(p=>p.term)),expanded=uc*k;
 if(!(uc>0&&expanded>0&&Number.isFinite(expanded)))throw Error("Check for a zero budget or an unsupported numeric range.");
 parts.forEach(p=>p.percent=100*(p.term/uc)**2);
 return {schema:"metrilite.uncertainty.v1",method,lines,k,rw,parts,...extra,uc,expanded};
}
