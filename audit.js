(()=>{
const items=[["7.7.1", "Monitor validity", "Plan and review how results are checked. Keep trend-sensitive records and use statistical review where practicable.", "Choose controls suited to the activity. Agree review frequency and responsibility. Follow one control across several dates.", "Monitoring procedure, control log, signed trend review", "Show how a slow drift would be detected before reporting."], ["7.7.2", "Compare performance", "Plan and review comparisons with other laboratories where suitable and available.", "Map activities to proficiency tests or other interlaboratory comparisons. Document coverage gaps and the search for suitable providers.", "Participation plan, provider assessment, comparison report", "How did you decide which activities the comparison represents?"], ["7.7.3", "Act on signals", "Use monitoring data to control and, where relevant, improve work. Prevent incorrect reports when predefined criteria fail.", "Trace an exception from detection through disposition. Check the release decision against the laboratory’s approved rules.", "Acceptance criteria, exception record, report release log", "What prevented an affected result from reaching a customer?"], ["7.10.1", "Control affected work", "Apply a defined procedure when work or results depart from procedures or customer agreements. Assign decision authority.", "Assess risk and prior results. Decide acceptability, whether to stop, repeat or hold reports, and whether notification or recall is needed. Identify who authorizes restart.", "Incident timeline, impact assessment, notification and restart decisions", "How far back was the review extended, and why?"], ["7.10.2", "Keep decision records", "Preserve records of affected work and the actions and decisions under 7.10.1 b–f.", "Trace a case from initial containment to disposition, customer communication where needed and restart authority.", "Case file, affected report list, approvals", "Can another reviewer reconstruct the decisions and their timing?"], ["7.10.3", "Escalate repeat risks", "Initiate corrective action when recurrence is possible or conformity with the management system is in doubt.", "Review related incidents and link qualifying cases to a corrective action record.", "Recurrence assessment, escalation decision, action reference", "Which trigger led to escalation and where is it recorded?"], ["8.7.1", "Address the cause", "Control and correct the issue, manage consequences and assess causes and similar risks elsewhere. Take necessary action and evaluate effectiveness.", "Compare related methods and sites. Assign follow-up checks. Update risks, opportunities or management arrangements where needed.", "Cause analysis, implementation evidence, effectiveness review", "What shows the action worked beyond the original incident?"], ["8.7.2", "Match action to impact", "Ensure corrective action is proportionate to the effects of the finding.", "Compare the consequences with the scale of the response and justify the choice.", "Impact evaluation and action rationale", "Why is this response adequate for affected customers?"], ["8.7.3", "Retain action evidence", "Keep evidence of the issue, its causes, subsequent actions and results.", "Link the original finding to supporting records and a dated review of outcomes.", "Finding record, action history, follow-up data", "Can the reviewer locate evidence of the actual outcome?"], ["8.8.1", "Evaluate the system", "Audit at planned intervals against the laboratory’s requirements and the standard. Assess implementation and continuing effectiveness.", "Trace a recent activity from procedure to actual practice and compare the outcome against both sets of criteria.", "Audit schedule, sampled jobs, interview notes", "What evidence shows the process works in routine use?"], ["8.8.2", "Manage the audit programme", "Maintain an audit programme that reflects activity importance, changes and prior findings. Define frequency, methods, roles, planning and reporting.", "Set scope and criteria for each audit. Report to relevant management, address findings promptly and retain programme and audit records.", "Programme revisions, scope, report distribution, follow-up log", "How did a recent change or prior finding affect this audit?"]],fields=["status", "evidence", "issue", "action", "owner", "due", "closure", "reviewer"];
const $=id=>document.getElementById(id),meta=["scope","sectorExample","auditor","auditDate"],schema="metrilite.17025.2017.v1";
const samples={
"Testing laboratory":"Trace a reported result to the method revision, raw data and review.",
"Calibration and metrology":"Trace a calibration certificate to the reference standard and intermediate checks.",
"Food and agriculture":"Sample a food matrix batch with recovery controls and a matching comparison round.",
"Chemical and environmental":"Follow a water result through a blank excursion and the release decision.",
"Manufacturing and materials":"Trace a tensile test to machine checks and the affected production lot.",
"Consumer products":"Trace one product report to sample identity, applicable test method and control records."
};
for(const name of Object.keys(samples))$("sectorExample").add(new Option(name,name));
const statuses=Array.from($("status").options,o=>o.value);
const blank=()=>Object.fromEntries(fields.map(k=>[k,k==="status"?statuses[0]:""]));
let rows=items.map(blank),i=0,dirty=false;
const group=j=>items[j][0].split(".").slice(0,2).join(".");
const has=v=>v.trim().length>0;
function state(r){
 if(r.status===statuses[0])return "Pending";
 if(!has(r.evidence))return r.status===statuses[3]?"Justify exclusion":"Add evidence";
 if(r.status!==statuses[2])return "Recorded";
 if(![r.issue,r.action,r.owner,r.due].every(has))return "Action plan incomplete";
 return has(r.closure)&&has(r.reviewer)?"Review recorded":"Open action";
}
function refresh(){
 $("sample").textContent="Sample to trace · "+samples[$("sectorExample").value];
 $("follow").hidden=rows[i].status!==statuses[2]&&!fields.slice(2).some(k=>has(rows[i][k]));
 $("register").replaceChildren();
 let pending=0,open=0;
 rows.forEach((r,j)=>{
 const stage=state(r),tr=document.createElement("tr"),td=document.createElement("td"),b=document.createElement("button");
 if(!["Recorded","Review recorded"].includes(stage))pending++;
 if(r.status===statuses[2]&&stage!=="Review recorded")open++;
 b.textContent=items[j][0];b.onclick=()=>{show(j);$("item").focus()};td.append(b);tr.append(td);
 for(const v of [r.status,stage,r.status===statuses[2]?r.owner:"",r.status===statuses[2]?r.due:""]){
 const t=document.createElement("td");t.textContent=v||"—";tr.append(t)
 }
 $("register").append(tr)
 });
 $("counts").textContent=(rows.length-pending)+" of "+rows.length+" reviews recorded · "+pending+" pending · "+open+" unresolved findings";
 $("note").textContent=state(rows[i])+(!$("follow").hidden&&rows[i].status!==statuses[2]?" · Earlier action details remain in exports. Review before saving.":"");
}
function show(j){
 i=j;
 for(const b of document.querySelectorAll("[data-section]")){
 const on=b.dataset.section===group(i);b.classList.toggle("active",on);b.setAttribute("aria-pressed",String(on))
 }
 $("item").replaceChildren();
 items.forEach(([id,title],k)=>{if(group(k)===group(i))$("item").add(new Option(id+" · "+title,String(k)))});
 $("item").value=String(i);
 const [id,title,intent,steps,examples,question]=items[i];
 $("topic").textContent=id+" · "+title+(id.startsWith("8.")?" · Option A":"");
 for(const [key,v] of Object.entries({intent,steps,examples,question}))$(key).textContent=v;
 $("related").hidden=group(i)!=="7.7";
 for(const k of fields)$(k).value=rows[i][k];
 $("prev").disabled=i===0;$("next").disabled=i===items.length-1;
 refresh();
}
for(const b of document.querySelectorAll("[data-section]"))b.onclick=()=>show(items.findIndex((_,j)=>group(j)===b.dataset.section));
$("prev").onclick=()=>show(i-1);$("next").onclick=()=>show(i+1);$("item").onchange=()=>show(+$("item").value);
for(const k of fields.concat(meta))$(k).oninput=()=>{
 if(fields.includes(k))rows[i][k]=$(k).value;
 dirty=true;$("message").textContent="Unsaved changes";refresh()
};
function snapshot(){
 return {schema,meta:Object.fromEntries(meta.map(k=>[k,$(k).value])),records:items.map(([clause],j)=>({clause,...rows[j]}))};
}
function restore(d){
 if(d.schema!==schema||!Array.isArray(d.records)||d.records.length!==items.length||!meta.every(k=>typeof d.meta[k]==="string")||!Object.hasOwn(samples,d.meta.sectorExample))throw Error();
 const date=v=>!v||(/^\d{4}-\d\d-\d\d$/.test(v)&&new Date(v).toISOString().slice(0,10)===v);
 if(!date(d.meta.auditDate))throw Error();
 return d.records.map((r,j)=>{
 if(r.clause!==items[j][0]||!fields.every(k=>typeof r[k]==="string")||!statuses.includes(r.status)||!date(r.due))throw Error();
 return Object.fromEntries(fields.map(k=>[k,r[k]]))
 });
}
function csv(d){
 const cell=v=>'"'+(/^\s*[=+@-]/.test(v)?"'":"")+v.replaceAll('"','""')+'"';
 return [["Standard",...meta,"Clause","Topic","Review",...fields],...d.records.map((r,j)=>["ISO/IEC 17025:2017",...meta.map(k=>d.meta[k]),r.clause,items[j][1],state(r),...fields.map(k=>r[k])])].map(a=>a.map(cell).join(",")).join("\r\n");
}
function download(type){
 const a=document.createElement("a"),d=snapshot();
 a.download="Metrilite-17025."+type;
 a.href=URL.createObjectURL(new Blob([type==="csv"?csv(d):JSON.stringify(d,null,2)],{type:type==="csv"?"text/csv":"application/json"}));
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
 $("message").textContent="Download requested. Check your file before leaving.";
}
$("saveAudit").onclick=()=>download("json");$("csvAudit").onclick=()=>download("csv");
$("loadAudit").onclick=()=>$("auditFile").click();
$("auditFile").onchange=async()=>{
 const f=$("auditFile").files[0];if(!f)return;$("replacePrompt").hidden=true;
 try{
 const d=JSON.parse(await f.text()),next=restore(d);
 const apply=()=>{ $("replacePrompt").hidden=true;
 rows=next;for(const k of meta)$(k).value=d.meta[k];dirty=true;show(0);$("message").textContent="Worksheet restored.";}; if(!dirty)apply();else{ $("replacePrompt").hidden=false;$("replaceAudit").onclick=apply;$("cancelAudit").onclick=()=>{$("replacePrompt").hidden=true};}
 }catch{$("message").textContent="Invalid audit file. Choose a Metrilite V11 audit JSON export."}
 finally{$("auditFile").value=""}
};
show(0);
})();
