// Sample statistics for a single numeric series.
function summarize(values){
 const n=values.length;
 if(n<2||n>10000||!values.every(Number.isFinite))throw Error("Enter 2 to 10,000 finite numbers.");
 const sorted=[...values].sort((a,b)=>a-b),mid=Math.floor(n/2);
 const median=n%2?sorted[mid]:sorted[mid-1]/2+sorted[mid]/2;
 const min=sorted[0],max=sorted[n-1],range=max-min;
 // Center before summing to retain precision for tightly grouped readings.
 const offset=values.reduce((a,x)=>a+(x-median),0)/n;
 const mean=median+offset;
 const variance=values.reduce((a,x)=>a+((x-median)-offset)**2,0)/(n-1);
 const sd=Math.sqrt(variance);
 const rsd=mean===0?null:100*sd/Math.abs(mean);
 if(![mean,variance,range,rsd??0].every(Number.isFinite)||(range>0&&variance===0))throw Error("Rescale readings to a more suitable unit.");
 return {n,mean,median,sd,rsd,variance,min,max,range,se:sd/Math.sqrt(n)};
}
function readSeries(text){
 const tokens=text.trim().split(/[\s,;]+/);
 if(!tokens.every(t=>/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(t)))throw Error("Use numeric readings only, with a decimal point and no units.");
 return tokens.map(Number);
}
