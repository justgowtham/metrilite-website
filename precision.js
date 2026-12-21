function readStudy(text,style,comma,skip){
 const rows=text.replace(/\r\n?/g,"\n").replace(/\n+$/,"").split("\n").slice(+skip);
 if(!rows.length||!rows.join("").trim())throw Error("Paste readings to calculate.");
 const data=rows.map((line,i)=>{
 if(line.split(comma?/[;\t]/:/[;,\t]/).some(c=>!c.trim()))throw Error("Check empty cells in row "+(i+1)+".");
 return numericRows(line,comma);
 });
 if(style==="runs"||style==="labs"){
 const s=evaluateStudy(style==="runs"?"ip":"lab",data,null,null,null).results;
 return {data,style,n:s.n,mean:s.mean,sd:s.sip,rsd:s.rsd};
 }
 const s=summarize(data.flat());
 return {data,style,n:s.n,mean:s.mean,sd:s.sd,rsd:s.rsd};
}
function crmEvidence(text,ref,comma,skip){
 if(!(ref>0&&Number.isFinite(ref)))throw Error("Enter the positive certified value.");
 const s=readStudy(text,"crm",comma,skip);
 const b=100*((s.mean-ref)/ref),relativeSD=100*(s.sd/ref);
 if(!Number.isFinite(b)||!Number.isFinite(relativeSD))throw Error("Rescale the CRM data.");
 return {...s,ref,b,relativeSD};
}
