(()=>{
const items=[["4.1", "Environmental context", "", "Examine internal and external conditions affecting the site and its surroundings. Consider climate, resource availability, pollution, biodiversity and ecosystem health in both directions.", "Site context review and local environmental data", ""], ["4.2", "Interested parties", "", "Identify regulators, neighbours, customers and other relevant groups. Determine their environmental expectations and which become compliance obligations.", "Stakeholder register and communication history", ""], ["4.3", "System boundaries", "", "Check the documented scope against sites, organizational units, activities, products, services and the ability to control or influence them through their life cycle.", "Scope statement, site map and activity list", ""], ["4.4", "Linked environmental processes", "", "Trace how activities interact to manage environmental impacts, meet obligations and improve performance. Check that context and stakeholder information inform the system.", "Process map and handover records", ""], ["5.1", "Leadership commitment", "", "Assess how top management integrates environmental priorities into business decisions, resources the system, supports staff and takes responsibility for results.", "Budget decisions and leadership follow-up", ""], ["5.2", "Environmental policy", "", "Check policy commitments reflect site impacts, environmental protection, pollution prevention, compliance and ongoing improvement. Review accessibility and communication.", "Current policy, staff briefing and published version", ""], ["5.3", "Authority and reporting", "", "Check responsibility for system conformity and reporting environmental performance to leadership. Confirm staff understand delegated authority.", "Responsibility matrix and performance reports", ""], ["6.1.1", "Planning process", "", "Trace how environmental aspects, applicable obligations, risks and opportunities feed coordinated planning. Check the information needed for consistent execution.", "Planning procedure and linked registers", ""], ["6.1.2", "Environmental aspects and impacts", "", "Identify activities that interact with the environment and the resulting effects. Include life-cycle stages, changes, abnormal operations and foreseeable emergencies. Apply defined significance criteria and communicate significant aspects.", "Aspect register, significance criteria and assessment records", ""], ["6.1.3", "Compliance obligations", "", "Determine which laws, permits and accepted commitments apply to particular activities. Verify current access, applicability decisions and integration into operational controls.", "Permit register, applicability rationale and assigned duties", ""], ["6.1.4", "Risks and opportunities", "", "Connect context, interested parties, scope, environmental aspects and obligations to risks and opportunities requiring action. Include environmental conditions that could disrupt the organization.", "Risk assessment and opportunity register", ""], ["6.1.5", "Planning action", "", "Trace significant aspects, obligations and selected risks and opportunities to planned action. Consider feasible technology, operational needs and resources. Check how effectiveness will be evaluated.", "Action plan and effectiveness measures", ""], ["6.2.1", "Environmental objectives", "", "Check objectives at relevant functions and levels against policy, significant aspects, obligations and priorities. Examine measurement where practicable, communication and progress.", "Objectives register and baseline data", ""], ["6.2.2", "Delivering objectives", "", "Verify planned activities, owners, deadlines, resources and evaluation methods including progress indicators and integration with normal business work.", "Implementation plan and milestone reviews", ""], ["6.3", "Planned changes", "", "Review changes that could affect the environmental management system before implementation. Check how impacts on responsibilities, controls and intended results are addressed.", "Change review and implementation evidence", ""], ["7.1", "Resources", "", "Evaluate whether people, funding, equipment, technical support and infrastructure are available for environmental responsibilities.", "Resource plan and service records", ""], ["7.2", "Competence", "", "Identify competence needs for jobs that affect performance or obligations. Examine qualifications, training needs, supervised practice and effectiveness of action taken.", "Competence criteria, observations and contractor records", ""], ["7.3", "Awareness", "", "Check understanding of policy, significant aspects linked to each job, actual or potential impacts, individual contributions and consequences of missed controls.", "Interviews and observed work", ""], ["7.4.1", "Communication planning", "", "Review what environmental information is shared, when, with whom and how. Check obligations, consistency, reliability and responses to relevant communications.", "Communication plan and source records", ""], ["7.4.2", "Internal communication", "", "Trace relevant information and system changes between levels and functions. Check staff can contribute improvement ideas.", "Shift handover and feedback records", ""], ["7.4.3", "External communication", "", "Compare external reporting with the communication process and applicable obligations. Trace the source, authorization, recipients and timing of selected messages.", "Submitted reports, receipt confirmations and enquiry records", ""], ["7.5.1", "Documentation needs", "", "Review information required by the standard and any additional material necessary to operate the site’s environmental controls consistently.", "Document register and sampled records", ""], ["7.5.2", "Information creation and revision", "", "Verify identification, version, format, suitability and approval of new or revised documents before use.", "Revision history and approved form", ""], ["7.5.3", "Document control", "", "Review access, protection, retrieval, storage, revision history, retention and disposal. Include relevant external sources and archived evidence.", "Archive test and external document list", ""], ["8.1", "Operational controls", "", "Translate environmental priorities into operating criteria. Verify routine work, planned and unintended changes, external providers and relevant life-cycle controls from design and purchasing through end of life.", "Operating procedures, transfer records and contractor reviews", ""], ["8.2", "Emergency preparedness", "", "Connect foreseeable environmental emergencies with response arrangements, mitigation, communication, training, periodic testing where practicable and review after events.", "Emergency plan, exercise record and action tracker", ""], ["9.1.1", "Environmental monitoring", "", "Check what is monitored, methods, indicators, criteria, timing, analysis and reporting. Verify suitable equipment status and reliable records for evaluating performance and system effectiveness.", "Monitoring plan, original readings and equipment records", ""], ["9.1.2", "Compliance evaluation", "", "Verify the frequency and method of checking each applicable obligation. Review actual evidence, conclusions, action on gaps and the organization’s knowledge of its current compliance status.", "Completed evaluation, source obligation and follow-up evidence", ""], ["9.2.1", "Internal audit objectives", "", "Check planned audits assess conformity with organizational and standard requirements and whether the system works in practice.", "Coverage plan and audit reports", ""], ["9.2.2", "Audit programme", "", "Review frequency, methods, responsibilities, scope, objectives and criteria. Consider environmental importance, changes and earlier findings. Review auditor objectivity, reporting and retained evidence.", "Programme, assignments and sampled findings", ""], ["9.3.1", "Leadership review", "", "Check top management reviews system suitability, adequacy and effectiveness at planned intervals.", "Review schedule and leadership minutes", ""], ["9.3.2", "Review inputs", "", "Reconcile prior actions, context changes, interested parties, obligations, significant aspects, risks, objectives, performance trends, resources, complaints and improvement opportunities.", "Management review input pack", ""], ["9.3.3", "Review decisions", "", "Trace conclusions on the system and decisions on improvement, resources, missed objectives, business integration and strategic implications to recorded outcomes.", "Decision register and action history", ""], ["10.1", "Continual improvement", "", "Assess how management system improvements contribute to better environmental performance. Check whether results persist and unwanted impacts are considered.", "Improvement project and outcome measurements", ""], ["10.2", "Nonconformity and corrective action", "", "Review containment, correction, mitigation of adverse impacts, analysis of causes and similar exposure, corrective action, effectiveness and necessary system changes.", "Incident file and effectiveness review", ""]],fields=["status", "evidence", "issue", "action", "owner", "due", "closure", "reviewer"];
const $=id=>document.getElementById(id),meta=["scope","sectorExample","auditor","auditDate"];

const samples={"Laboratory": "Trace an analytical waste stream from a work area through collection and documented transfer to the receiving provider.", "Manufacturing": "Compare a reported air emission with the source record, equipment status and applicable permit conditions.", "Food and agriculture": "Review a wastewater obligation alongside seasonal water consumption, production volume and discharge records.", "Commercial products": "Trace a packaging change through procurement, transport damage, returns and end-of-life information.", "Facilities and services": "Compare electricity and water data across occupied sites, checking meter coverage and changes in occupancy.", "Transport and logistics": "Review fleet fuel records, contractor responsibilities and response to a simulated environmental incident."};
if(globalThis.MLSector){
 const allowed=MLSector.samples(MLSector.page,Object.keys(samples));
 for(const n of Object.keys(samples))if(!allowed.includes(n))delete samples[n];
 }
for(const name of Object.keys(samples))$("sectorExample").add(new Option(name,name));
const cardMarkup="<h2 id=\"ROW-title\"></h2><div class=\"card-body\"><div class=\"directions\"><p dir=\"auto\" id=\"ROW-check\"></p><details id=\"ROW-extra\"><summary>Review guidance</summary><p dir=\"auto\" id=\"ROW-detail\"></p></details><details><summary>Sample action</summary><p dir=\"auto\" id=\"ROW-task\"></p></details><details><summary>How to maintain this control</summary><p dir=\"auto\" id=\"ROW-maintain\"></p></details><details><summary>Evidence to sample</summary><p dir=\"auto\" id=\"ROW-proof\"></p></details><details><summary>Ask during the audit</summary><p dir=\"auto\" id=\"ROW-ask\"></p></details><a class=\"pack41\" id=\"ROW-docs\" target=\"_blank\" rel=\"noopener\">Open sample documents ↗</a></div><div class=\"auditRecord\"><p id=\"ROW-note\" aria-live=\"polite\"></p><label>Assessment<select id=\"ROW-status\" data-help=\"Choose a review outcome for this subclause.\"><option value=\"Not assessed\">Not assessed</option><option value=\"Conforming\">Conforming</option><option value=\"Nonconforming\">Nonconforming</option><option value=\"Not applicable\">Not applicable</option></select></label><label>Evidence or reason for exclusion<textarea id=\"ROW-evidence\" data-help=\"List sampled record IDs and observations. Justify any exclusion.\" rows=\"2\"></textarea></label><div id=\"ROW-follow\" hidden><h3>Follow-up for findings</h3><label>Finding and impact<textarea id=\"ROW-issue\" data-help=\"Describe the gap and affected work or customers.\" rows=\"2\"></textarea></label><label>Action and cause<textarea id=\"ROW-action\" data-help=\"Record containment, cause assessment and planned action.\" rows=\"2\"></textarea></label><label>Action owner<input id=\"ROW-owner\" data-help=\"Identify the responsible role or person.\" type=\"text\"></label><label>Due date<input id=\"ROW-due\" data-help=\"Record the agreed follow-up deadline.\" type=\"date\"></label><label>Effectiveness evidence<textarea id=\"ROW-closure\" data-help=\"Identify the follow-up sample, date and observed outcome.\" rows=\"2\"></textarea></label><label>Verified by<input id=\"ROW-reviewer\" data-help=\"Identify the reviewer who checked effectiveness.\" type=\"text\"></label><p class=\"hint41\">Save JSON first, then open it in the dashboard</p><a href=\"dashboard.html\" target=\"_blank\" rel=\"noopener\">CAPA dashboard ↗</a></div></div></div>";
const actions={"4.1": ["Identify a seasonal condition that affects your operation and an impact your work may cause", "Compare context decisions with monitoring trends and site conditions", "Assign owners to address material changes in the operating environment", "Revisit assumptions after extreme weather, supply disruption or changes in nearby land use."], "4.2": ["Trace a community concern to the person responsible for review", "Check the documented basis for adopting or excluding an expectation", "Resolve conflicting commitments and allocate accountability for accepted obligations", "Review new agreements, complaints and stakeholder changes against existing commitments."], "4.3": ["Follow a waste stream across the physical site boundary", "Compare scope claims with remote work and outsourced activities", "Approve defensible boundaries and make the scope available to interested parties", "Review the scope after acquisitions, new product lines or changes in contractor responsibilities."], "4.4": ["Show how an observation reaches operational decision makers", "Follow an environmental concern across purchasing, operations and compliance", "Resolve ownership gaps between departments or locations", "Recheck responsibilities and outcomes after business processes change."], "5.1": ["Explain how to raise an environmental concern despite time pressure", "Trace an escalated issue to leadership action and measured results", "Demonstrate how environmental impacts influenced a procurement or investment decision", "Review delayed actions and check whether leadership decisions reached each shift."], "5.2": ["Link one policy commitment to a routine check", "Compare actual objectives with commitments relevant to local conditions", "Approve a policy appropriate to the scale and nature of the organization", "Update obsolete copies and review commitments after major operational changes."], "5.3": ["Identify who can act on an abnormal observation outside normal hours", "Compare actual signatories with assigned authority and cover arrangements", "Designate responsible personnel and clear reporting routes", "Review authority after staff transfers and test the escalation path."], "6.1.1": ["Locate the assessment behind an operating control", "Reconstruct the route from a new activity to approved actions", "Provide the expertise and resources needed to maintain planning processes", "Reconcile planning records when scope, obligations or operations change."], "6.1.2": ["Trace a waste, water or emissions source from the activity to the affected environment", "Repeat the significance assessment for a sampled activity and challenge omitted conditions", "Confirm responsibility for significant aspects including those influenced through suppliers", "Review after incidents, process changes or new environmental information and brief affected teams."], "6.1.3": ["Find the approved source behind one monitoring requirement", "Trace a changed permit condition to its responsible person and current procedure", "Resolve gaps in ownership and arrange competent interpretation when needed", "Monitor changes and renewals and verify that all affected instructions are updated."], "6.1.4": ["Describe a condition that could undermine an existing control", "Check how the organization selected priorities and recorded the reasons", "Prioritize actions that protect system outcomes and improve environmental performance", "Reassess after new obligations, incidents or material shifts in resource availability."], "6.1.5": ["Show where a planned action appears in routine work", "Compare the expected benefit with a meaningful indicator", "Assign resources and integrate environmental actions into business processes", "Review results against the intended effect and revise actions that fall short."], "6.2.1": ["Explain how your records contribute to a site objective", "Recalculate one reported indicator using original data and stated boundaries", "Approve objectives that address actual environmental priorities", "Review progress and update objectives when baseline conditions change."], "6.2.2": ["Locate your assigned task and evidence of completion", "Compare milestone evidence with the baseline and intended outcome", "Resolve resource constraints and agree review dates", "Compare actual outcomes with planned improvements and follow up overdue work."], "6.3": ["Identify revised checks needed after an equipment replacement", "Trace a proposed change to updated aspects, obligations and competence needs", "Authorize a transition with assigned resources and decision points", "Review initial performance after the change and address unintended effects."], "7.1": ["Report unavailable monitoring equipment through the designated route", "Compare missed environmental tasks with capacity or equipment gaps", "Prioritize resources for significant impacts and compliance duties", "Review recurring shortages and provide continuity during outages or absences."], "7.2": ["Demonstrate an assigned environmental check and explain when to escalate", "Sample competence evidence for employees and contractors doing equivalent tasks", "Arrange qualified cover and close gaps before independent work", "Reassess competence after changes and confirm training improves practice."], "7.3": ["Explain what could happen if a waste transfer record is incomplete", "Compare responses across shifts and temporary staff", "Ensure relevant environmental expectations reach personnel under site control", "Use incident lessons and job changes to refresh understanding."], "7.4.1": ["Locate the source for a figure submitted in a report", "Reconcile a published claim with approved monitoring data", "Assign responsibility for reviewing and communicating material information", "Refresh contact lists and reconcile reporting changes with applicable requirements."], "7.4.2": ["Demonstrate how a revised condition reached your team", "Check a concern raised by a contractor reached the process owner", "Provide channels for feedback and timely updates", "Verify understanding after changes and follow up unresolved suggestions."], "7.4.3": ["Show the approved route for a request from outside the organization", "Compare a submitted report with the applicable instructions and due date", "Designate authorized contacts and provide contingency cover", "Check outstanding responses and adjust reporting arrangements after changes."], "7.5.1": ["Locate current instructions for a significant environmental aspect", "Compare required evidence with actual work and identify missing records", "Define documentation appropriate to complexity and operational risk", "Update documentation needs when activities or obligations change."], "7.5.2": ["Check the issue date and revision of the form in use", "Trace a changed limit to its source and technical review", "Assign competent reviewers and provide accessible formats", "Verify the revised information reaches affected workstations."], "7.5.3": ["Retrieve the procedure in force on a historical monitoring date", "Verify obsolete permits and methods cannot be mistaken for current ones", "Provide secure storage and appropriate retention arrangements", "Test recovery after migration and reconcile active versions with controlled sources."], "8.1": ["Trace one waste collection or discharge check from instruction to completed evidence", "Compare contractor practice and actual operating records with agreed criteria", "Provide controls and communicate environmental expectations to external providers", "Review abnormal operations and supplier changes and verify controls remain effective."], "8.2": ["Demonstrate the notification route for a simulated release under the approved site plan", "Check exercise observations were investigated and repeat weaknesses addressed", "Assign decision authority and coordinate resources and external communication", "Review arrangements after an exercise or incident and verify changes in a follow-up test."], "9.1.1": ["Trace an air emission, effluent or resource-use figure to its original reading and units", "Recalculate the reported result and check measurement validity and missing data", "Resolve gaps in coverage and arrange appropriate communication of results", "Review data quality and equipment suitability when methods or operating conditions change."], "9.1.2": ["Match one reporting period to a permit condition and supporting records", "Independently check applicability, units, deadlines and the documented conclusion", "Assign competent review and resolve potential noncompliance through approved channels", "Track action to verified resolution and repeat evaluations when obligations change."], "9.2.1": ["Show one environmental control through a real work record", "Compare written procedures with observations and performance evidence", "Provide audit coverage of relevant sites, activities and shifts", "Reassess coverage following major operational changes or identified gaps."], "9.2.2": ["Provide evidence for an audit across a shift boundary", "Check auditor independence and follow a finding to relevant management", "Allocate competent auditors and remove barriers to follow-up", "Revise priorities after incidents, changes and previous audit results."], "9.3.1": ["Identify an environmental concern submitted for management attention", "Compare review timing and participation with the planned arrangements", "Evaluate whether the system still supports environmental performance", "Schedule further review when operating conditions or strategy change."], "9.3.2": ["Provide underlying data for an environmental trend", "Check that audit results, compliance evaluations and corrective actions are represented", "Challenge incomplete or inconsistent evidence before drawing conclusions", "Assign input owners and carry unresolved issues into the next review."], "9.3.3": ["Explain how a review decision changed routine work", "Confirm assigned owners received actions and reported progress", "Provide resources and address objectives that were not achieved", "Review effects at the next meeting and reopen incomplete decisions."], "10.1": ["Demonstrate one change that reduced waste or resource demand", "Compare like-for-like performance and investigate shifts to another impact", "Prioritize effective measures and authorize wider implementation", "Review gains after rollout and update operating controls to sustain them."], "10.2": ["Preserve the original observation and link it to authorized action", "Verify the cause explains the event and examine similar processes elsewhere", "Assign action proportionate to environmental consequences and track recovery", "Verify effectiveness after sufficient routine operation and retain the evidence of results."]};
const details={"4.1": "For a site near a waterway, consider how flooding might affect operations and how site activities might affect water quality. Check the relevance of resource availability, climate, pollution, habitats and local ecosystems using actual location evidence.", "4.2": "Compare a binding permit condition, a commitment accepted under contract and a community request. Ask how each was evaluated. A request does not automatically carry the same status as a legal duty.", "4.3": "Trace activities before and after the site boundary, including contracted transport and disposal. Consider where the organization can influence outcomes even when another company performs the work.", "5.2": "For example, compare a pollution prevention commitment with purchasing specifications and maintenance priorities. Check that the policy is available to relevant interested parties and reflects actual environmental impacts.", "6.1.2": "Distinguish the aspect, such as water withdrawal, from the impact, such as pressure on local water resources. Examine normal use, start-up, shutdown, abnormal conditions and potential emergencies. Trace significance decisions to the site’s documented criteria. Consider procurement through end of life without assuming a full life-cycle assessment is required.", "6.1.3": "Pick one discharge point or waste stream. Record the applicable authority, source and revision, location, condition, required evidence, timing and named owner. Use 9.1.2 to evaluate actual performance against that condition.", "6.1.4": "Consider how water scarcity might disrupt an existing control and whether redesign could reduce dependence on the resource. Record the basis for deciding what needs action. A generic numerical risk score is not prescribed here.", "6.1.5": "For a significant packaging impact, follow the proposed reduction into purchasing criteria and supplier review. Check whether the change led to greater damage, returns or transport impacts elsewhere.", "6.2.1": "A site reporting less waste per tonne may still generate more total waste. Compare both measures against the baseline, production mix and scope. Keep the calculation basis consistent between periods.", "6.3": "For a proposed equipment change, check energy use, noise, material flows, discharges and waste routes before approval. Verify affected records, permits, training and emergency arrangements have been reviewed.", "7.2": "Select an employee and a contracted worker whose tasks affect the same environmental aspect. Compare task criteria, evidence of practical performance and actions taken when a gap was identified.", "7.4.3": "Follow one submission from the original measurements through checking, approval, transmission and confirmation of receipt. Check obligations for corrections and deadlines against the current site requirements.", "8.1": "Waste example. Follow one collection from its classification and on-site records to the authorized provider, transfer documentation and receiving confirmation as applicable. Compare dates, quantities and units. Investigate missing receipts rather than assuming that collection proves final disposition. Extend the review to procurement, product design, use and disposal where the site has control or influence.", "8.2": "Use a tabletop exercise based on a credible site incident. Trace the alert, trained decision maker, communication route, potential off-site consequences and review of lessons. Follow the approved emergency plan for live incidents.", "9.1.1": "Air emissions example. Trace one reported figure to the correct source, method, operating period, equipment status and reference conditions. Confirm units and averaging periods match the reporting basis. Identify gaps, substitutions and corrections before interpreting trends.", "9.1.2": "Wastewater example. Match a monitoring location and reporting period to the effective permit. Verify the required parameter, sample type, frequency, units, averaging rule, applicable limits and submission evidence. Identify missing information explicitly. A single acceptable result cannot establish compliance with every condition.", "9.2.2": "Compare audit coverage with the importance of activities, planned changes and previous results. Check that auditor selection protects objectivity and that findings reached those accountable for the activity.", "9.3.2": "Reconcile actual measures, nonconformities, corrective work, compliance evaluations, audit findings and communications with the leadership record. Identify missed objectives, changes to significant aspects and unresolved resource needs.", "10.2": "For a missed monitoring event, separate the immediate response from the underlying cause. Assess consequences and applicable notifications using the approved procedure. Look for similar scheduling weaknesses elsewhere and verify that later checks occurred as required."};
const roles=["Analyst","Quality Manager","Laboratory / Site Manager","Imported audit"];
const prompts=[
"Trace a site activity to its environmental impact, the controls applied and the evidence recorded.",
"Compare the approved process with actual records. Identify the sample reviewed, gaps, follow-up and evidence of effectiveness.",
"Check the decision, authority and resources behind the activity. Identify the person accountable for follow-up and how effectiveness will be reviewed.",
"Earlier entries had no assigned role. Review the original findings here. The three role worksheets remain independent."
];
const sections=["4", "5", "6", "7", "8", "9", "10"],names=["Context", "Leadership", "Planning", "Support", "Operations", "Evaluation", "Improvement"];
const statuses=["Not assessed","Conforming","Nonconforming","Not applicable"];
const capKeys=['contain','extent','correction','why1','why2','why3','why4','why5','people','method','equipment','materials','measurement','environment','cause','proof','prevention','target','reviewDate','decision'];
function checkCap(c){
 if(!c||!capKeys.every(k=>typeof c[k]==='string')||!['Pending','Effective','Ineffective'].includes(c.decision))throw Error('Invalid investigation');
 if(c.reviewDate&&(!/^[1-9]\d{3}-\d\d-\d\d$/.test(c.reviewDate)||new Date(c.reviewDate).toISOString().slice(0,10)!==c.reviewDate))throw Error('Invalid date');
 return c
}
function capReady(r){
 const c=r.capa;if(!c)return true;
 const now=new Date(),day=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
 return c.decision==='Effective'&&c.reviewDate<=day&&['contain','extent','correction','cause','proof','target','reviewDate'].every(k=>c[k].trim())
}
const blank=()=>Object.fromEntries(fields.map(k=>[k,k==="status"?statuses[0]:""]));
const fresh=()=>items.map(blank);
let books=[fresh(),fresh(),fresh()],role=0,section="4",dirty=false;
const has=v=>v.trim().length>0;
function state(r){
 if(r.status===statuses[0])return "Pending";
 if(!has(r.evidence))return r.status===statuses[3]?"Justify exclusion":"Add evidence";
 if(r.status!==statuses[2])return "Recorded";
 if(![r.issue,r.action,r.owner,r.due].every(has))return "Action plan incomplete";
 return capReady(r)&&has(r.closure)&&has(r.reviewer)?"Review recorded":"Open action";
}
const done=r=>["Recorded","Review recorded"].includes(state(r));
const open=r=>r.status===statuses[2]&&state(r)!=="Review recorded";
const local=(j,k)=>$("row"+j+"-"+k);
function workload(){
 const rows=books[role];
 const n=rows.filter(done).length;
 summary41(rows,n);
 $("counts").textContent=n+" / "+rows.length;
 $("bar").value=n;
}
function register(){
 if(!$("register41").open)return;
 const body=$("register"),filter=$("filterRows").value;
 body.replaceChildren();
 books[role].forEach((r,j)=>{
 if(filter==="open"&&!open(r)||filter==="pending"&&done(r)||filter==="section"&&section!==items[j][0].split(".")[0])return;
 const tr=document.createElement("tr"),td=document.createElement("td"),b=document.createElement("button");
 b.textContent=items[j][0]+" · "+items[j][1];b.onclick=()=>jump(j);td.append(b);tr.append(td);
 for(const v of [r.status,state(r),r.status===statuses[2]?r.owner:"",r.status===statuses[2]?r.due:""]){
 const t=document.createElement("td");if(tr.children.length>2)t.setAttribute("data-local","");t.textContent=v||"—";tr.append(t)
 }
 body.append(tr);
 });
 $("empty").hidden=body.children.length>0;
}
function edited(){dirty=true;$("saveHint41").textContent="Save JSON before leaving. The file includes all roles.";$("message").textContent="Unsaved changes · Save JSON before leaving."}
function setNote(j){
 const r=books[role][j];
 local(j,"follow").hidden=r.status!==statuses[2];
 local(j,"extra").hidden=local(j,"detail").hidden;
 local(j,"status").dataset.level=String(statuses.indexOf(r.status));
 local(j,"note").textContent=state(r)+(r.capa?" · CAPA in dashboard · "+r.capa.decision:"")+(r.status!==statuses[2]&&fields.slice(2).some(k=>has(r[k]))?" · Earlier action details remain in exports. Review before saving.":"");
}
function createCard(j){
 const [id,title,intent,step,example,question]=items[j],r=books[role][j],a=document.createElement("article");
 a.id="entry"+j;a.tabIndex=-1;a.className="review";
 a.innerHTML=cardMarkup.replaceAll("ROW-", "row"+j+"-");
 $("entries").append(a);
 const put=(k,v)=>{local(j,k).textContent=v};
 put("title",id+" · "+title);
 put("check",step);
 const pack=/calibrat|traceability|equipment|intermediate check|reference material/i.test(title)?'trace':/corrective|nonconform|complaint|incident/i.test(title)?'capa':/validation|verification|method/i.test(title)?'method':'sop';
 local(j,"docs").href="documents-library.html#"+pack;
 put("detail",details[id]||(!intent.startsWith("Review the applicable")?intent:""));
 local(j,"detail").hidden=!local(j,"detail").textContent;
 put("task",role===3?"Compare the saved observation with the current guidance and record what still needs verification.":actions[id][role]+".");

 put("maintain",actions[id][3]);
 put("proof",example+". "+(role===0?"Use a de-identified evidence reference and describe what you personally checked.":role===1?"Compare the record with the current procedure and follow an exception to its documented outcome.":role===2?"Verify accountable ownership, resources and the decision to continue or change the process.":"Preserve the earlier evidence identifiers during review."));
 put("ask",role===0?"Can you demonstrate this on a simulated case and explain what you would do if the check failed?":role===1?"Which records support this conclusion, and how would you detect a similar gap elsewhere?":"What would trigger intervention, who can act and what evidence would justify closing the issue?");
 for(const k of fields){
 const e=local(j,k);e.value=r[k];
 e.oninput=()=>{r[k]=e.value;if(r.capa)r.capa.decision="Pending";edited();setNote(j);workload()};
 e.onchange=()=>{if(r[k]!==e.value)e.oninput();register()};
 }
 setNote(j);
}
// One active card per workspace. Keep all edits in the original role books.
let cursor=0,expanded=false;
const family=j=>items[j][0].split('.')[0];
const groups=Array.from(document.querySelectorAll("[data-section]"));
const indexBySection=new Map(groups.map(b=>[b.dataset.section,items.map((_,j)=>j).filter(j=>family(j)===b.dataset.section)]));
function summary41(rows,n){
 const put=(k,v)=>$(k).textContent=String(v);
 put('completed41',n+' / '+rows.length);
 put('passing41',rows.filter(r=>r.status===statuses[1]&&has(r.evidence)).length);
 put('findings41',rows.filter(open).length);
 put('pending41',rows.length-n);
 $('resume41').disabled=n===rows.length;
 for(const b of groups){
  const ids=indexBySection.get(b.dataset.section),count=ids.filter(j=>done(rows[j])).length;
  $('done41-'+b.dataset.section).textContent=count+' / '+ids.length;
  b.style.setProperty('--fill',100*count/ids.length+'%');
 }
}
function showMode(){
 $('brief41').setAttribute('aria-pressed',String(!expanded));
 $('full41').setAttribute('aria-pressed',String(expanded));
 for(const part of $('entries').querySelectorAll('details'))part.open=expanded;
}
function draw(){
 $('findClause').value='';$('found').hidden=true;
 if($('previousRole'))$('previousRole').hidden=books.length<4;
 for(const b of document.querySelectorAll('[data-role],[data-section]')){
  const on=b.dataset.role!==undefined?+b.dataset.role===role:b.dataset.section===section;
  b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))
 }
 $('roleIntro').textContent=prompts[role];
 const ids=indexBySection.get(section);
 if(!ids.includes(cursor))cursor=ids.find(j=>!done(books[role][j]))??ids[0];
 const menu=$('item');menu.replaceChildren();
 for(const j of ids)menu.add(new Option(items[j][0]+' · '+items[j][1],String(j)));
 menu.value=String(cursor);
 $('entries').replaceChildren();createCard(cursor);showMode();
 $('position41').textContent=(ids.indexOf(cursor)+1)+' / '+ids.length;
 $('back41').disabled=cursor===0;$('forward41').disabled=cursor===items.length-1;
 if($('clinicalTools41'))$('clinicalTools41').hidden=section!=='7';
 workload();register();
}
function jump(j){
 if(!Number.isInteger(j)||!items[j])return;
 cursor=j;section=family(j);draw();
 const card=$('entry'+j);card.focus({preventScroll:true});$('focus41').scrollIntoView({block:'start'});
}
$('brief41').onclick=()=>{expanded=false;showMode()};
$('full41').onclick=()=>{expanded=true;showMode()};
$('back41').onclick=()=>jump(cursor-1);
$('forward41').onclick=()=>jump(cursor+1);
$('resume41').onclick=()=>{
 for(let k=1;k<=items.length;k++){
  const j=(cursor+k)%items.length;
  if(!done(books[role][j])){jump(j);break}
 }
};
$('register41').ontoggle=()=>{if($('register41').open)register()};
for(const b of document.querySelectorAll('[data-target41]'))b.onclick=()=>jump(items.findIndex(r=>r[0]===b.dataset.target41));
const lookup=q=>items.map((r,j)=>[r,j]).filter(([r])=>[r[0],r[1],r[3],r[4],...actions[r[0]],details[r[0]]].flatMap(v=>v?[v,globalThis.mlText?.(v)||"",globalThis.mlText?.(v+".")||""]:[]).join(" ").toLowerCase().includes(q.trim().toLowerCase()));
$("findClause").oninput=()=>{
 const q=mlNumbers($("findClause").value).trim(),box=$("found");box.replaceChildren();box.hidden=!q;if(!q)return;
 const hits=lookup(q);
 box.add(new Option(hits.length?"Matching clauses":"No matches",""));
 for(const [r,j] of hits)box.add(new Option(r[0]+" · "+r[1],String(j)));
 box.value="";
};
$("findClause").onkeydown=e=>{if(e.key==="Enter"&&$("findClause").value.trim()){const first=lookup(mlNumbers($("findClause").value))[0];if(first)jump(first[1])}};
$("found").onchange=()=>{if($("found").value!=="")jump(+$("found").value)};
$("filterRows").onchange=register;
$("item").onchange=()=>{if($("item").value!=="")jump(+$("item").value)};
for(const b of document.querySelectorAll("[data-role]"))b.onclick=()=>{role=+b.dataset.role;draw()};
for(const b of groups)b.onclick=()=>{const ids=indexBySection.get(b.dataset.section);jump(ids.find(j=>!done(books[role][j]))??ids[0])};
function sample(){$("sample").textContent="Sample to trace · "+samples[$("sectorExample").value]}
for(const k of meta)$(k).oninput=()=>{edited();sample()};
const newSchema="metrilite.14001.2026.roles.v1";
function snapshot(){
 return {schema:newSchema,activeClause:items[cursor][0],meta:Object.fromEntries(meta.map(k=>[k,$(k).value])),role,section,worksheets:books.map((rows,m)=>({role:roles[m],records:items.map(([clause],j)=>({clause,...rows[j]}))}))};
}
function restore(d){
 if(!meta.every(k=>typeof d.meta[k]==="string")||!Object.hasOwn(samples,d.meta.sectorExample))throw Error();
 const date=v=>!v||(/^\d{4}-\d\d-\d\d$/.test(v)&&new Date(v).toISOString().slice(0,10)===v);
 if(!date(d.meta.auditDate))throw Error();
 function validate(records){
 if(!Array.isArray(records)||records.length!==items.length)throw Error();
 const checked=records.map((r,j)=>{
 if(r.clause!==items[j][0]||!fields.every(k=>typeof r[k]==="string")||!statuses.includes(r.status)||!date(r.due))throw Error();
 return {...Object.fromEntries(fields.map(k=>[k,r[k]])),...(r.capa===undefined?{}:{capa:checkCap(r.capa)})}
 });
 return checked;
 }
 if(d.schema!==newSchema||!Array.isArray(d.worksheets)||d.worksheets.length!==3||!Number.isInteger(d.role)||!d.worksheets[d.role]||!sections.includes(d.section))throw Error();
 return {role:d.role,section:d.section,books:d.worksheets.map((w,m)=>{if(w.role!==roles[m])throw Error();return validate(w.records)})}
}
function csv(d){
 const cell=v=>'"'+(/^\s*[=+@-]/.test(v)?"'":"")+v.replaceAll('"','""')+'"';
 return [["Standard",...meta,"Role","Clause","Topic","Checklist","Review detail","Sample action","Maintenance","Evidence example","Review",...fields],...d.worksheets.flatMap((w,m)=>w.records.map((r,j)=>["ISO 14001:2026",...meta.map(k=>d.meta[k]),w.role,r.clause,items[j][1],items[j][3],details[r.clause]||"",m===3?"Unassigned":actions[r.clause][m],actions[r.clause][3],items[j][4],state(r),...fields.map(k=>r[k])]))].map(a=>a.map(cell).join(",")).join("\r\n")
}
function download(type){
 const a=document.createElement("a"),d=snapshot();
 a.download="Metrilite-14001-2026."+type;
 a.href=URL.createObjectURL(new Blob([type==="csv"?csv(d):JSON.stringify(d,null,2)],{type:type==="csv"?"text/csv":"application/json"}));
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
 $("message").textContent=$("saveHint41").textContent="Download requested. Check your file before leaving.";
}
$("saveAudit").onclick=()=>download("json");$("csvAudit").onclick=()=>download("csv");
$("loadAudit").onclick=()=>$("auditFile").click();
$("auditFile").onchange=async()=>{
 const f=$("auditFile").files[0];if(!f)return;$("replacePrompt").hidden=true;
 try{
 const d=JSON.parse(await f.text()),next=restore(d);
 const apply=()=>{ $("replacePrompt").hidden=true;
books=next.books;role=next.role;section=next.section;cursor=items.findIndex(r=>r[0]===d.activeClause);
 for(const k of meta)$(k).value=d.meta[k];
 dirty=true;sample();draw();
 $("message").textContent=d.schema===newSchema?"All saved roles restored.":"Earlier records opened in Imported audit. The three role checklists are unassigned.";
 };if(!dirty)apply();else{$("replacePrompt").hidden=false;$("replaceAudit").onclick=apply;$("cancelAudit").onclick=()=>{$("replacePrompt").hidden=true}}
 }catch{$("message").textContent="Could not read this file. Choose an ISO 14001:2026 environmental audit JSON export. Other standards cannot be imported."}
 finally{$("auditFile").value=""}
};
$("quickSave").onclick=$("saveAudit").onclick;
$("goaspects").onclick=()=>jump(items.findIndex(r=>r[0]==="6.1.2"));
$("goduties").onclick=()=>jump(items.findIndex(r=>r[0]==="6.1.3"));
$("gowaste").onclick=()=>jump(items.findIndex(r=>r[0]==="8.1"));
$("goemergency").onclick=()=>jump(items.findIndex(r=>r[0]==="8.2"));
$("goair").onclick=()=>jump(items.findIndex(r=>r[0]==="9.1.1"));
$("gowater").onclick=()=>jump(items.findIndex(r=>r[0]==="9.1.2"));
$("goreview").onclick=()=>jump(items.findIndex(r=>r[0]==="9.3.2"));
$("gocorrect").onclick=()=>jump(items.findIndex(r=>r[0]==="10.2"));
$("report42").onclick=()=>preview42(snapshot(),"ISO 14001:2026",items,state,done,open);
sample();draw();
})();