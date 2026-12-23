(()=>{
if(globalThis.MLSector&&MLSector.id!=='chemical'){
 for(const id of ['qIntro','qPanel','qTabs'])document.getElementById(id).hidden=true;
 document.getElementById('qCalc').hidden=false;
 document.querySelector('main h1').innerHTML='Precision <span class="gradient">& recovery</span>';
 document.querySelector('main h1 + p').textContent='Use your validated procedure and acceptance criteria for this study.';
 const refs=document.querySelectorAll('details.refs');refs[refs.length-1].hidden=true;
 return
}
const $=id=>document.getElementById(id),screen=$('qPanel'),drafts={},schema='metrilite.q2.r2.v1';
const steps=[["plan", "Study plan", "§§1, 2.1 · Purpose and protocol", "Define the decision the result supports. Specify the analyte, matrix, preparation, method revision, units, instrument, detection principle and intended range. ICH Q2(R2) addresses pharmaceutical procedures. For other sectors, document the applicable requirements separately.", "Choose the characteristics that test your intended use. For identification, focus on distinguishing related substances. For quantitative assays, examine response, accuracy and precision across the range. For impurity limit tests, justify selectivity and the detection threshold.", "Purpose, sample types and reporting unit", "Study design, number of independent preparations and acceptance rules", "Responsibilities, protocol approval and deviations"], ["specific", "Specificity / selectivity", "§3.1 · Can the method distinguish the analyte?", "Check reagent blanks, placebo or matrix, analyte, spiked matrix and plausible interferents individually and in relevant combinations. For identification, document positives and closely related negatives. For quantitative tests, examine separation at critical levels and the influence of other components on the reported result.", "Use chromatograms, spectra, critical-pair resolution or an orthogonal comparison as appropriate. Explain any reliance on the inherent discrimination of the technology. A small response difference alone cannot establish specificity.", "Positive and negative controls with observed identity calls", "Interferents, matrix challenges and annotated data references", "Orthogonal comparison or technology justification"], ["range", "Range", "§§2.3, 3.2.1 · Reportable and working ranges", "Define the interval in the units of the final specification. Map it through sample mass, extraction, aliquots and dilution to the concentrations presented to the instrument. Include relevant specification boundaries and reporting thresholds.", "Link each claimed boundary to acceptable accuracy, precision and response. A calibration interval alone cannot establish the reportable range. Identify any uncovered levels or gaps before accepting the interval.", "Specification, reporting threshold and intended reportable interval", "Preparation factors and corresponding instrument working range", "Results by level and justified interval"], ["response", "Response", "§3.2.2 · Linear and nonlinear response", "Choose the response model in advance. For linear response, use appropriately spaced levels across the intended range, typically at least five. Review the plotted data, slope, intercept, residuals, variance pattern and any weighting. Investigate curvature even with a high R².", "For a nonlinear model, specify its form and estimation procedure. Compare back-calculated concentrations against independent assigned values and inspect errors across levels. For multivariate predictions also use the Multivariate tab.", "Model, levels and fitting assumptions", "Residual patterns, back-calculation errors and influential points", "Independent confirmation, exclusions and justification"], ["limits", "Lower limits", "§3.2.3 · Detection and quantitation", "Select visual evaluation, signal-to-noise, response variation and slope, or direct lower-level performance as appropriate. Record how noise or response variation was estimated, the calibration region and the matrix used.", "For visual detection retain observations for known low levels. For quantitative work, challenge a proposed QL with independent preparations near that level and assess accuracy and precision. Document why the demonstrated limit supports the intended reporting threshold.", "Approach, sample levels, blank or noise evidence", "Estimated DL and QL with units and calculation reference", "Confirmation data and lowest supported level"], ["accuracy", "Accuracy", "§3.3.1 · Agreement with assigned values", "Choose suitable reference material, spiking into representative matrix or comparison with a suitably characterized orthogonal procedure. Cover the reportable range, including the preparation steps. Justify the reference value, matrix, uncertainty and recovery correction.", "Evaluate mean recovery or bias by level with an appropriate interval. Investigate concentration-dependent bias and potential differences between added and native analyte. Keep the protocol criterion and the observed interval together.", "Reference assignment and traceability", "Recovery, bias and interval by level", "Matrix effects and discrepancies"], ["precision", "Precision", "§3.3.2 · Repeatability to reproducibility", "Design independent preparations under repeatability conditions. A common design uses three levels with three replicates each, or six determinations at the full test concentration where appropriate. Distinguish replicate injections from independent preparations.", "Challenge relevant intermediate factors such as day, analyst and equipment. Assess reproducibility between laboratories when applicable. Report SD, relative SD where meaningful and suitable intervals. The linked grouped calculator assumes balanced replicates.", "Levels, replicates and independent preparation details", "Days, analysts, instruments, laboratories and variance design", "SD, RSD, intervals and applicability of the estimate"], ["combined", "Combined assessment", "§3.3.3 · Joint accuracy and precision", "If justified, plan a combined performance criterion addressing systematic and random error. Define the population, result unit, target coverage and confidence, and whether an interval concerns a mean, future result or population fraction.", "A prediction interval and a tolerance interval answer different questions. Specify the selected statistical model and verify its assumptions. Compare both interval boundaries with the predefined bounds at each level. The descriptive screen below is not a tolerance interval.", "Joint criterion, selected interval and rationale", "Model, uncertainty assumptions and statistical output", "Comparison of interval bounds with specifications"], ["robust", "Robustness", "§3.4 · Deliberate variations", "Identify critical variables from development. For chromatography, examples include column temperature, flow, pH, composition and column lot. Predetermine plausible variations, sample stability windows and required system suitability.", "Compare each planned change with the nominal condition using matched samples. Include interactions when relevant. Document changes in results and critical separation. Use the evidence to set parameter controls and suitability tests. Development evidence may be referenced with justification.", "Factors, nominal settings, variation levels and design", "Effects, interactions and sample or reagent stability", "Control strategy, system suitability and remaining risks"], ["stability", "Stability indication", "§2.4 · Distinguishing change over time", "For stability-indicating claims, select relevant degradation products, stressed materials or aged samples using the development risk assessment. Include appropriate controls and justify the challenge set.", "Demonstrate detection of relevant changes in the presence of degradants and excipients. Compare with independent evidence where useful. Explain unresolved peaks, coelution and any limits of peak-purity evidence.", "Materials, challenge rationale and time points", "Evidence of discrimination and changes in assay or impurities", "Limitations and supported stability claim"], ["multi", "Multivariate", "§§2.5, 3.2.2.3 · Model validation", "Document representative variability, sample selection, reference procedure, preprocessing, variable selection and model complexity. Separate development and independent validation samples. Prevent leakage across replicates, batches and preprocessing steps.", "Assess prediction error and bias over independent samples, inspect residuals by level and matrix, and define outlier handling and applicability boundaries. Set monitoring and model-update rules. Prediction diagnostics cannot replace an independently validated model.", "Calibration design, preprocessing and reference uncertainty", "Independent validation set and residual review", "Outliers, model version, maintenance and drift triggers"], ["life", "Lifecycle", "§2.2 · Transfer and revalidation", "Assess how a change of laboratory, instrument, software, matrix, specification or sample preparation could affect performance. Define whether a transfer comparison, partial revalidation or full validation is warranted.", "Document the receiving laboratory’s performance, compare with the protocol and investigate deviations. Assign responsibility for ongoing monitoring and define actions if performance drifts.", "Change assessment, scope and approved protocol", "Comparability data, deviations and actions", "Reviewer, implementation date and monitoring plan"]];
const pairs={
 specific:['Unchallenged result','Matched result with interferent','100\t100.2\n98\t97.7\n102\t102.5'],
 response:['Assigned concentration','Back-calculated concentration','1\t1.02\n2\t1.98\n3\t3.01\n4\t3.96\n5\t5.04'],
 accuracy:['Reference result','Test result','20\t20.1\n20\t19.8\n20\t20.4'],
 combined:['Assigned result','Independent observed result','100\t101\n100\t98\n100\t100.5'],
 robust:['Nominal condition','Changed condition','10.02\t10.14\n9.98\t9.9\n10\t10.02'],
 multi:['Independent reference','Model prediction','1\t1.1\n2\t2.03\n4\t3.95\n8\t8.12']
};
function compare(text,comma,limit){
 const data=numericRows(text,comma,true);
 if(!data.length)throw Error('Paste two columns of matched results.');
 if(limit!==''&&(!Number.isFinite(+limit)||+limit<0))throw Error('Use a nonnegative absolute limit.');
 const delta=data.map(([x,y])=>y-x),n=delta.length,mean=delta.reduce((a,b)=>a+b/n,0),rmse=Math.hypot(...delta)/Math.sqrt(n),worst=Math.max(...delta.map(Math.abs));
 if(![mean,rmse,worst].every(Number.isFinite))throw Error('Check the numeric scale.');
 return {n,mean,rmse,worst,outside:limit===''?null:delta.filter(x=>Math.abs(x)>+limit+4*Number.EPSILON*Math.max(Math.abs(x),+limit)).length}
}
function node(p,tag,text='',cls=''){const el=document.createElement(tag);el.className=cls;el.textContent=text;p.append(el);return el}
function button(p,t,h,fn){const b=node(p,'button',t);b.title=b.dataset.help=h;b.onclick=fn;return b}
let current='plan',dirty=false;
const fields=['a','b','c','criteria','decision','result','data','decimal','limit','sample'];
const states=['Pending','Supported','Further work','Not applicable'];
function fresh(){return Object.fromEntries(fields.map(k=>[k,k==='decision'?'Pending':k==='decimal'?'Point':'']))}
const numericBox=$('qCalc');
const buttons=steps.map(([id,label,title])=>button($('qTabs'),label,title,()=>show(id)));
const direct=button($('qTabs'),'Recovery & precision','Open the five existing numeric study designs.',()=>show('calc'));
function mark(){dirty=true;$('qStatus').textContent='Unsaved worksheet changes. Save the study file before leaving.'}
function show(id){
 current=id;const calc=id==='calc';numericBox.hidden=!calc;screen.hidden=calc;screen.replaceChildren();
 [...buttons,direct].forEach((b,i)=>{const on=(steps[i]?.[0]||'calc')===id;b.className='tab'+(on?' active':'');b.setAttribute('aria-pressed',String(on))});
 if(calc)return;
 const [,label,title,prompt,how,...questions]=steps.find(s=>s[0]===id);
 const d=drafts[id]??=fresh();node(screen,'h2',title);node(screen,'p',prompt);node(screen,'p',how);
 if(id==='plan')node(screen,'p','Example · For a quantitative assay of tablets, define the specification and matrix, justify the reportable range and select challenges for placebo interference, recovery and precision at relevant levels.');
 function control(p,k,label,help,options){
 const l=node(p,'label',label),x=node(l,options?'select':'textarea');x.title=x.dataset.help=help;
 if(options)for(const v of options)x.add(new Option(v,v));else x.rows=3;
 x.value=d[k];x.oninput=()=>{d[k]=x.value;mark()};return x
 }
 const criteria=control(screen,'criteria','Predefined acceptance criteria','Enter the approved limits, units and decision rule before assessing the data.');
 const links=node(screen,'div','','controls');
 function openStudy(mode){
 if($('mode').value!==mode){
 if(($('data').value||$('ref').value||$('unit').value||$('upper').value||$('lower').value)&&!confirm('Changing study design clears the current numeric inputs. Continue?'))return;
 $('mode').value=mode;$('mode').onchange()
 }
 show('calc')
 }
 const designs={accuracy:['crm','spike'],precision:['repeat','ip','lab'],combined:['crm','ip'],limits:['repeat','spike'],range:['crm','repeat']};
 for(const m of designs[id]||[])button(links,({crm:'CRM recovery',spike:'Spike recovery',repeat:'Repeatability',ip:'Intermediate precision',lab:'Reproducibility'})[m],'Open this numeric study design.',()=>openStudy(m));
 if(['range','response','limits'].includes(id))node(links,'a','Calibration curve ↗').href='calibration.html';
 if(['range','limits'].includes(id))node(links,'a','LOD & LOQ ↗').href='limits.html';
 if(pairs[id]){
 const [left,right,example]=pairs[id];const box=node(screen,'div','','qCompare');node(box,'h3','Paired comparison · optional');
 node(box,'p','Paste two numeric columns from Excel or Word. Use the same units and one matched pair per row. Column 1 — '+left+'. Column 2 — '+right+'.');
 const data=control(box,'data',left+'  /  '+right,'No header. Separate columns by tabs or spaces.');data.rows=4;
 const group=node(box,'div','','group'),decimal=control(group,'decimal','Decimal separator','Choose the decimal convention in the pasted results.',['Point','Comma']);
 const limit=node(node(group,'label','Absolute difference limit · optional'),'input');limit.type='number';limit.min='0';limit.step='any';limit.value=d.limit;limit.dataset.help='Limit for each pair in the original measurement unit. Equality is included.';
 const out=node(box,'p');out.setAttribute('role','status');
 function update(){
 try{
 if(limit.validity.badInput)throw Error('Check the limit.');
 const r=compare(d.data,d.decimal==='Comma',d.limit);
 out.textContent=(d.sample?'Illustrative inputs · ':'')+r.n+' pairs · Mean difference '+fmt(r.mean)+' · RMSE '+fmt(r.rmse)+' · Largest absolute difference '+fmt(r.worst)+(r.outside===null?'':' · Outside limit '+r.outside+' of '+r.n)+'. Descriptive comparison only.'
  }catch(e){
 out.textContent=e.message;
 try{
  const partial=compare(d.data,d.decimal==='Comma','');
  out.textContent='n = '+partial.n+' · RMSE = '+fmt(partial.rmse)+' · '+e.message
 }catch{}
 }
 }
 const tools=node(box,'div','','controls');
 button(tools,'Load example','Replace paired values with an illustration.',()=>{data.value=d.data=example;decimal.value=d.decimal='Point';limit.value=d.limit='';d.sample='example';mark();update()});
 button(tools,'Clear pairs','Remove only these paired results and their limit.',()=>{limit.value=d.limit=data.value=d.data=d.sample='';mark();update()});
 for(const [k,x] of Object.entries({decimal,data,limit}))x.oninput=()=>{d[k]=x.value;mark();update()};
 const math=node(box,'details');node(math,'summary','Calculation');node(math,'p','Difference = column 2 − column 1. Mean difference = Σd/n. RMSE = √(Σd²/n). Each absolute difference is compared with your optional limit. Review raw data, model suitability and protocol criteria separately.');
 update()
 }
 node(screen,'h3','Study evidence');
 questions.forEach((q,i)=>control(screen,'abc'[i],q,'Record observations, units and the supporting record reference.'));
 control(screen,'decision','Analyst assessment','Select your assessment based on the approved protocol. No automatic approval is assigned.',states);
 control(screen,'result','Conclusion and next action','Justify the assessment or exclusion. Identify the reviewer, date, deviations and any additional work.');
}
function download(){
 const d={schema,method:$('qName').value,sections:steps.map(([id,label])=>({id,label,...(drafts[id]||fresh())}))};
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(d,null,2)],{type:'application/json'}));a.download='Metrilite-validation-study.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);dirty=false;$('qStatus').textContent='Worksheet download requested. Save the separate calculator output from its own tab.'
}
$('qName').oninput=mark;$('qSave').onclick=download;$('qOpen').onclick=()=>$('qFile').click();
$('qFile').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{
 const d=JSON.parse(await file.text());
 if(d.schema!==schema||typeof d.method!=='string'||!Array.isArray(d.sections)||d.sections.length!==steps.length||!d.sections.every((x,i)=>x.id===steps[i][0]&&fields.every(k=>typeof x[k]==='string')&&states.includes(x.decision)&&['Point','Comma'].includes(x.decimal)))throw Error();
 if(dirty&&!confirm('Replace unsaved worksheet entries?'))return;
 for(const x of d.sections)drafts[x.id]=Object.fromEntries(fields.map(k=>[k,x[k]]));
 $('qName').value=d.method;dirty=false;show('plan');$('qStatus').textContent='Worksheet restored. Select any section to review its records.'
 }catch{$('qStatus').textContent='Choose a valid Metrilite validation worksheet JSON.'}
};
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
show(['crm','ip','repeat','lab','spike'].includes(location.hash.slice(1))?'calc':'plan')
})();
