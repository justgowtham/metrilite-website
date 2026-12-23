(()=>{
const examples={"scaling": "At 25 °C, 450 mg/L TDS, calcium hardness 150 and alkalinity 120 mg/L as CaCO₃ give pHₛ ≈ 7.6983. A pH of 8.1 gives LSI ≈ +0.402 and RSI ≈ 7.297.", "hardness": "Calcium contributes about 99.89 mg/L and magnesium about 49.42 mg/L as CaCO₃. Their sum falls in the hard water band.", "hard-units": "180 mg/L as CaCO₃ corresponds to about 100.85 mg/L as CaO. Divide by 10 to obtain 10.09 German degrees.", "tds": "A locally established ratio of 0.65 gives 720 × 0.65 = 468 mg/L. A different source water may require another factor.", "ec": "One mS equals 1,000 µS. Divide 720 by 1,000 to obtain 0.72 mS/cm.", "balance": "Calcium, magnesium and sodium contribute 2 + 1 + 1 meq/L. Bicarbonate, chloride and sulfate contribute 2 + 1 + 1 meq/L too. Equal totals give zero charge error.", "ionic": "The weighted sum of mmol/L times squared charge is 12. Halve it and divide by 1,000 to get I = 0.006 mol/L.", "osmotic": "10 mmol/L with two particles per formula unit gives 20 mol of particles per m³. At 298.15 K this gives about 49.58 kPa.", "mass": "The hydrated salt contains 2 Al, 3 S, 30 O and 36 H atoms per formula unit. Eighteen waters contribute 324.27 g/mol.", "filter": "12 m³/h at 8 m/h requires 1.5 m² total. Each of two online beds has 0.75 m² of surface and needs 3.5 m³ per wash.", "exchange": "The removed hardness load is 3 eq/m³. A 96 m³ cycle loads 288 eq, so at 1.2 eq/L the cation bed needs 240 L of resin.", "selectivity": "The distribution ratios are 400 and 100. Their ratio is 4. Multiplying by 0.90/0.95 gives the activity-corrected quotient of about 3.79.", "ro": "At 40% recovery the plant takes in 2,500 m³/day to produce 1,000 m³/day. Electricity costs 0.36 per product m³ before capital and other expenses.", "load": "1,200 m³/day at 250 mg/L delivers 300 kg BOD₅/day. Dividing by 0.060 kg per PE gives 5,000 PE.", "levy": "The scenario assumes 360,000 m³ discharged per year. Each m³ contributes 0.45 + 4.57 × 0.035 = 0.60995 kg of oxygen demand.", "sludge": "A 10-day solids age and 0.06/day decay require a gross rate of 0.16/day. Substitution in the Monod equation gives about 2.25 mg/L residual soluble substrate.", "rain": "The roof receives 4,000 L. At 80% efficiency, 3,200 L reaches the tank. Only 2,500 L fits, leaving 700 L of overflow.", "heat": "Heating 100 L by 40 °C takes about 16,736 kJ. At 90% efficiency the purchased energy is about 5.17 kWh.", "evap": "6 mm/day in the pan corresponds to 4.5 mm/day over the lake. Over 30 days, 135 mm across 100 m² equals 13.5 m³.", "humidity": "The vapor pressure at a 20 °C dew point is about 23.37 hPa. At 30 °C saturation is about 42.46 hPa, giving roughly 55% RH.", "chill": "−5 °C converts to 23 °F and 20 km/h to about 12.43 mph. The index converts back to approximately −11.53 °C.", "pipe": "An 80 mm inside diameter gives a 0.04 m radius. Divide 12/3,600 m³/s by the cross-sectional area to obtain about 0.663 m/s.", "flow": "36 m³/h equals 36,000 L per 3,600 seconds, or 10 L/s.", "area": "100 m² is the area of a square with 10 m sides. Convert each side to feet before squaring, giving about 1,076.39 ft².", "dynamic": "0.001 Pa·s equals 1 mPa·s or 1 centipoise.", "kinematic": "One square metre contains a million square millimetres, so 0.000001 m²/s equals 1 cSt.", "temperature": "Multiply 25 by 1.8 and add 32 to obtain 77 °F. Adding 273.15 to 25 gives 298.15 K.", "gas": "1,000 mol/h at 293.15 K and 101,325 Pa gives about 24.06 m³/h at the stated conditions."};
const refs={"lsi": ["Al-Qurnawi et al. · Iraqi Journal of Science, saturation pH", "https://www.ijs.uobaghdad.edu.iq/index.php/eijs/article/download/5408/2579#page=6"], "rsi": ["South African Water Quality Guidelines · Vol. 4, scaling indices", "https://www.dws.gov.za/iwqs/wq_guide/edited/Pol_saWQguideFRESHIrrigationvol4.pdf#page=134"], "chem": ["CIAAW · Abridged atomic weights", "https://www.ciaaw.org/abridged-atomic-weights.htm"], "hard": ["USGS · Hardness of water", "https://www.usgs.gov/water-science-school/science/hardness-water"], "hardcalc": ["USGS · Hardness from calcium and magnesium", "https://pubs.usgs.gov/wri/1998/4049/report.pdf#page=29"], "si": ["NIST SP 811 · SI conversion factors", "https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors"], "ec": ["USGS · Specific conductance", "https://pubs.usgs.gov/tm/09/a6.3/tm9-a6_3.pdf"], "tds": ["US EPA · Conductivity and dissolved solids", "https://www.epa.gov/sites/default/files/2015-08/documents/a_function_based_framework_for_stream_assessment_3.pdf#page=182"], "phreeqc": ["USGS · PHREEQC version 3 manual", "https://water.usgs.gov/water-resources/software/PHREEQC/Phreeqc_3_2013_manual.pdf"], "residue": ["USGS · Chemical characteristics of natural water", "https://pubs.usgs.gov/wsp/1473/report.pdf#page=235"], "ionic": ["IUPAC · Ionic strength", "https://goldbook.iupac.org/terms/view/I03180"], "osm": ["IUPAC · Osmotic pressure", "https://goldbook.iupac.org/terms/view/O04344"], "gas": ["NIST CODATA · Molar gas constant", "https://physics.nist.gov/cgi-bin/cuu/Value?r="], "filter": ["US EPA · Surface Water Treatment Rule turbidity manual", "https://19january2021snapshot.epa.gov/sites/static/files/2020-06/documents/swtr_turbidity_gm_final_508.pdf#page=87"], "resin": ["DuPont · Ion exchange fundamentals", "https://www.dupont.com/content/dam/dupont/amer/us/en/water-solutions/public/documents/en/IER-Fundamentals-TechFact-45-D01462-en.pdf"], "select": ["IUPAC · Selectivity coefficient", "https://goldbook.iupac.org/terms/view/S05566"], "sep": ["IUPAC · Separation factor", "https://goldbook.iupac.org/terms/view/S05615"], "ro": ["IRENA and IEA-ETSAP · Desalination technologies", "https://www.irena.org/-/media/Files/IRENA/Agency/Publication/2012/IRENA-ETSAP-Tech-Brief-I12-Water-Desalination.pdf"], "capital": ["US Department of Energy · Project financing", "https://www.energy.gov/sites/prod/files/2013/11/f4/webcast_2009-0416_project_financing.pdf"], "pe": ["EU Directive 2024/3019 · Population equivalent", "https://eur-lex.europa.eu/eli/dir/2024/3019/oj/eng"], "levy": ["Dutch water authority · Historical oxygen-load example", "https://repository.overheid.nl/frbr/officielepublicaties/wsb/2020/wsb-2020-13754/1/pdf/wsb-2020-13754.pdf#page=12"], "ww": ["US EPA · Nutrient Control Design Manual", "https://www.epa.gov/sites/default/files/2019-08/documents/nutrient_control_design_manual.pdf"], "monod": ["Rowan University · Activated sludge mass balance", "https://users.rowan.edu/~jahan/hunter/algae_workshop/ACTIVATED%20SLUDGE%20TANK%20DESIGN.pdf"], "rain": ["Texas Water Development Board · Roof runoff", "https://www.twdb.texas.gov/innovativewater/rainwater/roofrunoff.asp"], "heat": ["USGS · Heat and energy units", "https://pubs.usgs.gov/pp/1044g/report.pdf#page=7"], "lake": ["USGS · Lake evaporation and pan data", "https://pubs.usgs.gov/wsp/2469/report.pdf#page=31"], "rh": ["NOAA / NWS · Vapor pressure relationship", "https://preview.weather.gov/media/epz/wxcalc/rhTdFromWetBulb.pdf"], "chill": ["NOAA / NWS · Wind chill equation", "https://www.weather.gov/safety/cold-faqs"], "flow": ["US EPA · Flow measurement", "https://www.epa.gov/sites/default/files/2017-03/documents/npdesinspect-appendix-o.pdf"]};
const {tools,calculate,ions}=waterTools,$=id=>document.getElementById(id);
const menu=$('waterMenu'),tabs=$('waterTabs'),inputs=$('waterFields'),out=$('waterResult'),drafts={},last={},buttons={},notes=$('waterStatus');
let tool,controls,sample=false,record,mode='';
function node(p,t,msg='',cls=''){const x=document.createElement(t);x.textContent=msg;x.className=cls;p.append(x);return x}
function btn(p,msg,tip,fn){const b=node(p,'button',msg);b.title=b.dataset.help=tip;b.type='button';b.onclick=fn;return b}
function link(p,label,url){const a=node(p,'a',label);a.href=url;return a}
const showNum=x=>fmt(x);
const values=()=>controls.map(c=>c.value);
function cache(){if(tool)drafts[tool.id]={values:values(),sample,mode}}
function navigate(id,data,fromExample){
 cache();tool=tools.find(m=>m.id===id)||tools[0];last[tool.group]=tool.id;
 for(const [name,b] of Object.entries(buttons)){const on=name===tool.group;b.className='tab'+(on?' active':'');b.setAttribute('aria-pressed',String(on))}
 menu.replaceChildren();for(const m of tools.filter(t=>t.group===tool.group))menu.add(new Option(m.title,m.id));menu.value=tool.id;
 const prior=drafts[tool.id];
 sample=data?fromExample:prior?.sample||false;mode=data?'Transferred values':prior?.mode||'';
 $('waterIntro').textContent=tool.intro;
 inputs.replaceChildren();
 controls=tool.fields.map((f,i)=>{
  const l=node(inputs,'label',f.label,f.text?'waterFull':'');
  const c=node(l,f.options?'select':f.text&&tool.id!=='mass'?'textarea':'input');
  c.title=c.dataset.help=f.help;
  if(f.options)f.options.forEach(v=>c.add(new Option(v,v)));
  else if(c.tagName==='TEXTAREA'){c.rows=6;c.spellcheck=false;c.placeholder='Ca\t40.078\nHCO3\t122.032'}
  else{c.type='text';if(!f.text)c.inputMode='decimal';c.placeholder=f.text?'CaCO3':'e.g. '+f.example}
  c.value=data?.[i]??prior?.values[i]??f.options?.[0]??'';
  c.oninput=()=>{if(sample)mode='Edited example';else mode='';render()};
  if(f.options)c.onchange=c.oninput;
  return c
 });
 $('ionGuide').hidden=!['balance','ionic','exchange'].includes(tool.id);
 $('waterFormula').textContent=tool.formula;
 $('waterSources').replaceChildren();
 tool.refs.forEach((k,i)=>{if(i)node($('waterSources'),'span',' · ');const a=link($('waterSources'),...refs[k]);a.target='_blank';a.rel='noopener noreferrer'});
 $('waterMore').open=false;render()
}
function transfer(target){
 const old=drafts[target]?.values;
 if(old&&old.some((x,i)=>x&&!tools.find(t=>t.id===target).fields[i].options)&&!confirm('Replace corresponding inputs in the destination calculator?'))return;
 const next=old?.slice()||tools.find(t=>t.id===target).fields.map(f=>f.options?.[0]??'');
 if(target==='scaling'){
 if(tool.id==='tds')next[2]=String(Object.values(record.results)[0]);
 else{next[3]='mg/L as CaCO₃';next[4]=String(record.results['Calcium contribution'])}
 }else [next[0],next[1]]=values();
 navigate(target,next,sample||drafts[target]?.sample||false)
}
function render(){
 record=null;out.replaceChildren();$('waterExports').hidden=true;$('waterSend').replaceChildren();
 notes.textContent=sample?(mode||'Illustrative example')+' · Replace sample values before reporting.':mode;
 try{
 const raw=values(),results=calculate(tool,raw);
 record={schema:'metrilite.water.v1',model:tool.title,example:sample,inputs:Object.fromEntries(tool.fields.map((f,i)=>[f.label,raw[i]])),results,formula:tool.formula,references:tool.refs.map(k=>refs[k][1])};
 node(out,'div',sample?'Illustrative result':'Calculated result','waterTag');
 Object.entries(results).forEach(([label,v],i)=>{
 if(typeof v==='string'){node(out,'p',v,'waterNote');return}
 if(!i){node(out,'div',label,'result-label');node(out,'div',showNum(v),'result-value').title=String(v)}
 else{const line=node(out,'div','','waterLine');node(line,'span',label);node(line,'b',showNum(v)).title=String(v)}
 });
 if(sample&&!mode)node(out,'p',examples[tool.id],'waterNote');
 if(['tds','hardness'].includes(tool.id))btn($('waterSend'),tool.id==='tds'?'Use TDS in scaling →':'Use calcium in scaling →','Transfer only the relevant component to the saturation model.',()=>transfer('scaling'));
 if(['balance','ionic'].includes(tool.id)){const dest=tool.id==='ionic'?'balance':'ionic';btn($('waterSend'),dest==='ionic'?'Check ionic strength →':'Check balance →','Reuse the same table and concentration basis.',()=>transfer(dest))}
 $('waterExports').hidden=false
 }catch(e){node(out,'div','Results','result-label');node(out,'p',e.message);node(out,'p','Use Load example to see a complete calculation.','waterNote')}
}
for(const g of new Set(tools.map(t=>t.group))){
 const subset=tools.filter(t=>t.group===g);buttons[g]=btn(tabs,g,subset.map(t=>t.title).join(' · '),()=>navigate(last[g]||subset[0].id))
}
menu.onchange=()=>navigate(menu.value);
$('waterExample').onclick=()=>{controls.forEach((c,i)=>c.value=tool.fields[i].example);sample=true;mode='';render()};
$('waterClear').onclick=()=>{controls.forEach((c,i)=>c.value=tool.fields[i].options?.[0]??'');sample=false;mode='';render()};
$('ionList').textContent=Object.entries(ions).map(([key,[mass,z]])=>key+' ('+(z>0?'+':'')+z+', '+mass+')').join(' · ');
for(const format of ['csv','json'])$('water'+format).onclick=()=>{
 if(!record)return;
 const rows=[['Model',record.model],['Example',String(sample)],['Input','Value'],...Object.entries(record.inputs),['Result','Value'],...Object.entries(record.results),['Formula',record.formula],...record.references.map(url=>['Reference',url])];
 const cell=x=>{let v=String(x);if(typeof x==='string'&&/^\s*[=+@-]/.test(x)&&!Number.isFinite(Number(x)))v="'"+v;return '"'+v.replaceAll('"','""')+'"'};
 const csv=rows.map(row=>row.map(cell).join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([format==='json'?JSON.stringify(record,null,2):'\ufeff'+csv],{type:format==='json'?'application/json':'text/csv;charset=utf-8'}));a.download='Metrilite-water-'+tool.id+'.'+format;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
};
const start=()=>navigate(location.hash.slice(1)||new URLSearchParams(location.search).get('tool'));window.addEventListener('hashchange',start);start()
})();
