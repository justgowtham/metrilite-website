function transferStudy(r){
 if(r.schema==="metrilite.typeA.v1"){
 const s=summarize(r.readings);return {from:"mean",u:s.se,unit:String(r.unit||"").slice(0,30)};
 }
 if(r.schema!=="metrilite.validation.v1"||!["crm","spike","repeat","ip","lab"].includes(r.mode)||!Array.isArray(r.rows)||!r.rows.every(x=>Array.isArray(x)&&x.length&&x.every(Number.isFinite)))throw Error("Choose a Metrilite validation or Type A JSON export.");
 const v=evaluateStudy(r.mode,r.rows,r.ref,null,null),s=v.results;
 if(r.mode==="crm")return {from:"crm",bias:s.relativeBias,s:s.sdRecovery,n:s.n};
 if(r.mode==="spike")return {from:"spike",values:v.series};
 if(r.mode==="repeat")return {from:"repeat",u:s.sr,unit:String(r.unit||"").slice(0,30)};
 if(!(s.rsd>0))throw Error("A positive relative precision is required.");
 return {from:r.mode,rw:s.rsd,within:s.sr,between:s.between,total:s.sip,mean:s.mean,unit:String(r.unit||"").slice(0,30)};
}
