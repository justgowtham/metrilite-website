function detectionLimits(values,slope){
 const stats=summarize(values);
 if(!(slope>0&&Number.isFinite(slope)))throw Error("Enter a positive calibration slope.");
 if(stats.sd===0)throw Error("Blank responses have no observed variation. Check instrument resolution and source data.");
 const lod=3.3*(stats.sd/slope),loq=10*(stats.sd/slope);
 if(!(lod>0&&Number.isFinite(loq)))throw Error("Check the scale of the input values.");
 return {n:stats.n,mean:stats.mean,sd:stats.sd,slope,lod,loq};
}
