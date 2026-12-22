function datedRuns(text,skip,comma){
 const lines=(typeof mlNumbers==='function'?mlNumbers(text):text).trim().split(/\r\n?|\n/).slice(+skip);
 if(!lines.some(s=>/^\s*\d{1,4}[-/]/.test(s)))return null;
 const dates=[],values=[];
 for(const line of lines){
 const match=line.trim().match(/^(\d{4}-\d\d-\d\d|\d{1,2}\/\d{1,2}\/\d{4})(?:\s+|;|,)(.+)$/);
 if(!match)throw Error("Enter one date and reading per row. Use YYYY-MM-DD or DD/MM/YYYY.");
 const date=match[1].includes("/")?match[1].split("/").reverse().map(v=>v.padStart(2,"0")).join("-"):match[1];
 const d=new Date(date+"T00:00:00Z");
 if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==date)throw Error("Invalid date · "+date);
 if(date<dates.at(-1))throw Error("Sort dates from oldest to newest before checking runs.");
 const a=numericRows(match[2],comma);
 if(a.length!==1)throw Error("Provide exactly one result per date row.");
 dates.push(date);values.push(a[0]);
 }
 return {dates,values};
}
function annotateQC(r,dates,test,method,unit){
 r.test=test;r.method=method;r.unit=unit;r.uwl=r.center+2*r.sd;r.lwl=r.center-2*r.sd;
 r.points.forEach((p,i)=>{
 p.date=dates?.[i]||"";
 p.warning=p.flag==="Inside"&&(p.value>r.uwl||p.value<r.lwl);
 p.status=p.warning?(p.value>r.uwl?"Above UWL":"Below LWL"):p.flag==="High"?"Above UCL":p.flag==="Low"?"Below LCL":p.flag;
 });
 r.warnings=r.points.filter(p=>p.warning).length;
 return r;
}
function qcCsv(r){
 const cell=x=>typeof x==="string"?'"'+(/^[=+@-]/.test(x)?"'":"")+x.replaceAll('"','""')+'"':x;
 return [["Series","Run","Date","Reading","Unit","Test","Method","Mean","SD","LCL","LWL","UWL","UCL","z","Status","Rules"],
 ...(r.base||[]).map((v,i)=>["Baseline",i+1,"",v,r.unit,r.test,r.method]),
 ...r.points.map(p=>["Monitoring",p.run,p.date,p.value,r.unit,r.test,r.method,r.center,r.sd,r.lower,r.lwl,r.uwl,r.upper,p.z,p.status,r.rules])].map(a=>a.map(cell).join(",")).join("\r\n");
}
