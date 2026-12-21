// Straight line with an estimated intercept. Weights are relative.
function fitLine(points,power=0){
 if(![0,1,2].includes(power))throw Error("Unknown weighting.");
 if(points.length<3||points.length>1000)throw Error("Enter 3 to 1,000 paired readings.");
 if(points.some(([x,y])=>!Number.isFinite(x)||!Number.isFinite(y)||x<0))throw Error("Use finite responses and nonnegative concentrations.");
 const xs=points.map(p=>p[0]),low=Math.min(...xs),high=Math.max(...xs);
 if(low===high)throw Error("At least two distinct concentrations are required.");
 if(power&&low===0)throw Error("Inverse weighting requires positive concentrations. A blank cannot be weighted this way.");
 const w=xs.map(x=>power?(low/x)**power:1);
 const sum=f=>points.reduce((s,[x,y],i)=>s+w[i]*f(x,y),0);
 const sw=sum(()=>1),mx=sum(x=>x)/sw,my=sum((x,y)=>y)/sw;
 const xx=sum(x=>(x-mx)**2),yy=sum((x,y)=>(y-my)**2);
 const slope=sum((x,y)=>(x-mx)*(y-my))/xx,intercept=my-slope*mx;
 if(yy===0||slope===0)throw Error("No usable slope. Check the responses.");
 const predict=x=>my+slope*(x-mx);
 const r2=1-sum((x,y)=>(y-predict(x))**2)/yy;
 const rows=points.map(([x,y],i)=>{
 const fitted=predict(x),back=mx+(y-my)/slope;
 return {x,y,relativeWeight:w[i],fitted,residual:y-fitted,back,biasPercent:x===0?null:100*((back-x)/x)};
 });
 if(w.includes(0)||![xx,yy,slope,intercept,r2,...rows.flatMap(Object.values)].every(x=>x===null||Number.isFinite(x)))throw Error("Rescale the data to a more suitable unit.");
 return {power,slope,intercept,r2,low,high,rows};
}
