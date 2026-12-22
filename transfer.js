function transferStudy(r){
 if(r.schema==="metrilite.material.v1"){
 const day=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
 if(r.kind!=="CRM"||r.basis!=="mg/L"||!(r.value>0&&Number.isFinite(r.value))||!r.until||r.until<day||!/^\d{4}-\d{2}-\d{2}$/.test(r.until)||new Date(r.until).toISOString().slice(0,10)!==r.until)throw Error("Select a current CRM concentration with expanded uncertainty.");
 r={schema:"metrilite.certificate.v1",unit:r.basis,id:r.id,cert:r.ref,point:r.value+" mg/L",U:r.U,k:r.k}
 }
 if(r.schema==="metrilite.certificate.v1"){
 if(![r.unit,r.id,r.cert,r.point].every(x=>typeof x==="string"&&x.trim())||r.unit.length>30||![r.U,r.k,r.U/r.k].every(n=>Number.isFinite(n)&&n>0))throw Error("Invalid certificate component.");
 return {from:"equipment",unit:r.unit.trim(),amount:r.U,k:r.k,label:[r.id,r.cert,r.point].join(" · ")};
 }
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
