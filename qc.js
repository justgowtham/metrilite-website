// Shewhart individuals chart. Estimate sigma from successive historical differences only.
function qcStudy(base,monitor,center,sd){
 if(!Array.isArray(monitor)||!monitor.length||monitor.length>2000||!monitor.every(Number.isFinite))throw Error("Enter 1–2,000 new readings in time order.");
 let mr=null;
 if(base!==null){
  if(!Array.isArray(base)||base.length<2||base.length>10000||!base.every(Number.isFinite))throw Error("Enter 2–10,000 historical readings.");
  center=summarize(base).mean;
  mr=base.slice(1).reduce((sum,v,i)=>sum+Math.abs(v-base[i])/(base.length-1),0);
  sd=mr/1.128;
 }
 const lower=center-3*sd,upper=center+3*sd;
 if(![center,sd,lower,upper].every(Number.isFinite)||!(sd>0&&lower<center&&upper>center))throw Error("Check the center and positive SD. Constant historical data cannot estimate variation.");
 const points=monitor.map((value,i)=>({run:i+1,value,z:(value-center)/sd,flag:value>upper?"High":value<lower?"Low":"Inside"}));
 const min=Math.min(lower,...monitor),max=Math.max(upper,...monitor);
 if(!Number.isFinite(max-min)||points.some(p=>!Number.isFinite(p.z)))throw Error("Rescale readings to a more suitable unit.");
 return {schema:"metrilite.individuals.v1",base,center,sd,mr,lower,upper,points,signals:points.filter(p=>p.flag!=="Inside").length};
}
