// Shewhart individuals chart. Estimate sigma from successive historical differences only.
function qcStudy(base,monitor,center,sd,rules="single"){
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
 if(rules==="weco")points.forEach((p,i)=>{
 const flags=p.flag==="Inside"?[]:[p.flag+" beyond 3 SD"];
 for(const [n,k,d] of [[3,2,2],[5,4,1],[8,8,0]]){
 if(i+1<n)continue;
 for(const sign of [1,-1]){
 const edge=center+sign*d*sd;
 if(points.slice(i+1-n,i+1).filter(q=>sign*(q.value-edge)>0).length>=k)
 flags.push(k+" of "+n+(sign>0?" above ":" below ")+(d?d+" SD from mean":"mean"));
 }}
 if(flags.length)p.flag=flags.join(" / ");
 });
 const min=Math.min(lower,...monitor),max=Math.max(upper,...monitor);
 if(!Number.isFinite(max-min)||points.some(p=>!Number.isFinite(p.z)))throw Error("Rescale readings to a more suitable unit.");
 return {rules,schema:"metrilite.individuals.v1",base,center,sd,mr,lower,upper,points,signals:points.filter(p=>p.flag!=="Inside").length};
}
