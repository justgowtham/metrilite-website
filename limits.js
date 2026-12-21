function detectionLimits(values,slope){
 const stats=summarize(values);
 if(!(slope>0&&Number.isFinite(slope)))throw Error("Enter a positive calibration slope.");
 if(stats.sd===0)throw Error("Readings have no observed variation. Check instrument resolution and source data.");
 const lod=3.3*(stats.sd/slope),loq=10*(stats.sd/slope);
 if(!(lod>0&&Number.isFinite(loq)))throw Error("Check the scale of the input values.");
 return {n:stats.n,mean:stats.mean,sd:stats.sd,slope,lod,loq};
}

function limitEstimate(mode,data,slope){
 if(mode==="sn"){
  if(!data.length||data.some(([x,y])=>x<=0||y<0))throw Error("Use positive concentrations and nonnegative measured S/N.");
  const levels=new Map();
  for(const [x,y] of data)levels.set(x,Math.min(levels.get(x)??Infinity,y));
  const sorted=[...levels].sort((a,b)=>a[0]-b[0]);
  function first(k){
   const i=sorted.findIndex(([,v])=>v>=k);
   if(i<0)return null;
   if(sorted.slice(i).some(([,v])=>v<k))throw Error("A higher level fails S/N ≥ "+k+". Investigate inconsistent responses.");
   return sorted[i][0];
  }
  return {lod:first(3),loq:first(10),n:data.length};
 }
 if(mode==="fit"){
  const fit=fitLine(data);
  const sd=Math.hypot(...fit.rows.map(r=>r.residual))/Math.sqrt(data.length-2);
  const lod=3.3*sd/fit.slope,loq=10*sd/fit.slope;
  if(!(fit.slope>0&&lod>0&&Number.isFinite(loq))||sd<=Number.EPSILON*8*Math.max(...data.map(r=>Math.abs(r[1]))))throw Error("Use a positive slope and measurable residual variation.");
  return {lod,loq,sd,slope:fit.slope,intercept:fit.intercept,n:data.length};
 }
 return detectionLimits(data,slope);
}
