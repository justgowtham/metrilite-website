// One material and concentration per evaluation. Each run is a row.
function evaluateStudy(mode,rows,ref,lower,upper){
 const recovery=mode==="spike"||mode==="crm",ip=mode==="ip"||mode==="lab";
 if(!rows.length||rows.flat().length>10000)throw Error("Enter up to 10,000 results.");
 if(recovery&&!(ref>0&&Number.isFinite(ref)))throw Error("Enter a positive reference or added concentration.");
 if(mode==="spike"&&rows.some(r=>r.length!==2))throw Error("Use one unspiked and one spiked result per row.");
 if(ip&&(rows.length<2||rows[0].length<2||rows.some(r=>r.length!==rows[0].length)))throw Error("Use at least two runs with equal numbers of replicates, at least two per run.");
 const values=mode==="spike"?rows.map(([a,b])=>b-a):rows.flat();
 const stats=summarize(values);
 const results={n:stats.n,mean:stats.mean};
 let series=values,metric;
 if(recovery){
  results.bias=stats.mean-ref;
  results.relativeBias=100*(results.bias/ref);
  metric=results.recovery=100*(stats.mean/ref);
  series=values.map(v=>100*(v/ref));
  results.sdRecovery=summarize(series).sd;
 }else if(ip){
  const r=rows[0].length,k=rows.length;
  const runs=rows.map(summarize);
  const within=runs.reduce((s,a)=>s+a.variance/k,0);
  series=runs.map(a=>a.mean);
  const raw=summarize(series).variance-within/r;
  results.runs=k;results.perRun=r;
  results.sr=Math.sqrt(within);
  results.between=Math.sqrt(Math.max(0,raw));
  results.sip=Math.sqrt(within+Math.max(0,raw));
  results.clamped=raw<0;
  metric=results.rsd=stats.mean===0?null:100*results.sip/Math.abs(stats.mean);
 }else{
  results.sr=stats.sd;metric=results.rsd=stats.rsd;
 }
 if([...Object.values(results),...series].some(x=>typeof x==="number"&&!Number.isFinite(x)))throw Error("Rescale your values before evaluating.");
 if([lower,upper].some(x=>x!==null&&!Number.isFinite(x))||lower!==null&&upper!==null&&lower>upper||!recovery&&upper!==null&&upper<0)throw Error("Check your acceptance limits.");
 const decision=lower===null&&upper===null?"No limits specified":metric===null?"RSD undefined at zero mean":(lower===null||metric>=lower)&&(upper===null||metric<=upper)?"Within entered limits":"Outside entered limits";
 return {schema:"metrilite.validation.v1",mode,rows,ref,lower,upper,series,results,decision};
}
