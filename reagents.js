// Formula weights calculated from CIAAW abridged atomic weights (2024).
const reagentMass=formula=>{
 const weights={H:1.008,C:12.011,O:15.999,N:14.007,Na:22.990,P:30.974,K:39.098,Cl:35.45,S:32.06,Ca:40.078,Mg:24.305};
 let sum=0;
 for(const part of formula.split('·')){
 const [,n,body]=part.match(/^(\d*)(.*)$/);
 let parsed='';
 for(const [,atom,count] of body.matchAll(/([A-Z][a-z]?)(\d*)/g)){parsed+=atom+count;sum+=(+n||1)*weights[atom]*(+count||1)}
 if(parsed!==body||!Number.isFinite(sum))throw Error('Unknown formula')
 }
 return +sum.toFixed(3)
};
const reagents=[
 ['Hydrochloric acid','HCl',1,'acid'],
 ['Sulfuric acid','H2SO4',2,'acid'],
 ['Nitric acid','HNO3',1,'acid'],
 ['Phosphoric acid','H3PO4',3,'acid'],
 ['Acetic acid','C2H4O2',1,'acid'],
 ['Formic acid','CH2O2',1,'acid'],
 ['Lactic acid','C3H6O3',1,'acid'],
 ['Sodium hydroxide','NaOH',1],['Potassium hydroxide','KOH',1],['Calcium hydroxide','CaH2O2',2],
 ['Sodium carbonate','Na2CO3',2],['Sodium carbonate decahydrate','Na2CO3·10H2O',2],
 ['Sodium bicarbonate','NaHCO3',1,'salt'],['Potassium carbonate','K2CO3',2],
 ['Potassium hydrogen phthalate','KHC8H4O4',1],['Oxalic acid','C2H2O4',2],['Oxalic acid dihydrate','C2H2O4·2H2O',2],
 ['Citric acid','C6H8O7',3,'salt'],['Citric acid monohydrate','C6H8O7·H2O',3,'salt'],
 ['Ammonium formate','CH5NO2',0,'salt'],['Ammonium acetate','C2H7NO2',0,'salt'],
 ['Ammonium bicarbonate','NH4HCO3',0,'salt'],['Ammonium chloride','NH4Cl',0,'salt'],
 ['Ammonium dihydrogen phosphate','NH4H2PO4',0,'salt'],['Diammonium hydrogen phosphate','N2H9PO4',0,'salt'],
 ['Potassium dihydrogen phosphate','KH2PO4',0,'salt'],['Dipotassium hydrogen phosphate','K2HPO4',0,'salt'],
 ['Dipotassium hydrogen phosphate trihydrate','K2HPO4·3H2O',0,'salt'],
 ['Sodium dihydrogen phosphate','NaH2PO4',0,'salt'],['Sodium dihydrogen phosphate monohydrate','NaH2PO4·H2O',0,'salt'],
 ['Sodium dihydrogen phosphate dihydrate','NaH2PO4·2H2O',0,'salt'],
 ['Disodium hydrogen phosphate','Na2HPO4',0,'salt'],['Disodium hydrogen phosphate dihydrate','Na2HPO4·2H2O',0,'salt'],
 ['Disodium hydrogen phosphate heptahydrate','Na2HPO4·7H2O',0,'salt'],['Disodium hydrogen phosphate dodecahydrate','Na2HPO4·12H2O',0,'salt'],
 ['Sodium acetate','C2H3NaO2',0,'salt'],['Sodium acetate trihydrate','C2H3NaO2·3H2O',0,'salt'],
 ['Potassium acetate','C2H3KO2',0,'salt'],['Sodium formate','CHNaO2',0,'salt'],['Trisodium citrate dihydrate','Na3C6H5O7·2H2O',0,'salt'],
 ['Tris base','C4H11NO3',1,'salt'],['Tris hydrochloride','C4H12ClNO3',0,'salt'],
 ['Sodium chloride','NaCl',0],['Potassium chloride','KCl',0],['Calcium chloride','CaCl2',0],['Calcium chloride dihydrate','CaCl2·2H2O',0],
 ['Magnesium sulfate heptahydrate','MgSO4·7H2O',0],['Disodium EDTA dihydrate','C10H14N2Na2O8·2H2O',0],
 ['Glucose','C6H12O6',0],['Sucrose','C12H22O11',0],['Urea','CH4N2O',0]
];
function setupReagents(panel,recalc){
 const id=panel.id,find=k=>document.getElementById(id+'-'+k),mw=find('mw'),z=find('z'),pair=id==='pair';
 if(!mw&&!pair)return;
 const entry=pair?find('pka'):mw;
 const box=document.createElement('div'),row=document.createElement('div'),info=document.createElement('p');row.className='group';box.append(row,info);panel.querySelector('.group').before(box);
 function dropdown(label,hint){
 const l=document.createElement('label'),s=document.createElement('select');l.textContent=label;s.dataset.help=s.title=hint;l.append(s);row.append(l);s.style.cssText='max-width:100%;width:100%;padding-right:42px;text-overflow:ellipsis';l.style.minWidth='0';return s
 }
 const picker=dropdown(pair?'Buffer pair':id==='salt'?'Buffer material':'Reagent','Choose the exact formula and hydration state or choose Custom to enter your own value.');
 picker.id=id+'-preset';
 const list=pair?[['Acetic acid / acetate','acetate',4.76],['Formic acid / formate','formate',3.75],['Dihydrogen phosphate / hydrogen phosphate','phosphate',7.21],['Ammonium / ammonia','ammonium',9.25]]:
 reagents.filter(([,f,n,g])=>id==='salt'?g==='salt':id.startsWith('acid')?g==='acid':(!z||n>0)&&(!['weighN','weigh'].includes(id)||g!=='acid'));
 picker.add(new Option('Select a '+(pair?'pair':'reagent'),''));
 for(const [name,f] of list)picker.add(new Option(name+(pair?'':' · '+f),f));
 picker.add(new Option(pair?'Custom · enter pKa':'Custom · enter molar mass','custom'));
 const endpoint=z?dropdown('Reaction / endpoint','Select the number of protons transferred per formula unit at your endpoint. For custom reactions use the balanced equation.'):null;
 if(z){z.parentElement.hidden=true;z.readOnly=true;endpoint.id=id+'-endpoint'}
 function apply(){
 const r=list.find(x=>x[1]===picker.value),custom=picker.value==='custom';
 entry.value=r?(pair?r[2]:reagentMass(r[1])):'';
 entry.readOnly=!custom;entry.parentElement.hidden=!r&&!custom;
 entry.dataset.help=custom?(pair?'Use your method-specific pKa.':'Enter formula mass in g/mol, including waters of hydration.'):'Calculated preset. Select Custom for an alternative value.';
 if(z){
 endpoint.replaceChildren();endpoint.parentElement.hidden=!r&&!custom;
 const n=r?r[2]:6;
 if(custom||n>1)endpoint.add(new Option('Choose the endpoint',''));
 for(let i=1;i<=n;i++)endpoint.add(new Option(custom?i+' eq/mol':(i===n?'Full neutralization':'Stage '+i)+' · '+i+' eq/mol',i));
 z.value=picker.value?endpoint.value:''
 }
 describe()
 }
 function describe(){
 const isPreset=picker.value&&picker.value!=='custom';
 panel.dataset.reagent=picker.value?picker.selectedOptions[0].text+(z&&z.value?' · '+z.value+' eq/mol':''):'';
 info.textContent=pair?(isPreset?'Approximate aqueous pKa at 25 °C. Verify the measured pH under your method conditions.':'Select a pair or supply the applicable pKa.'):
 (isPreset?panel.dataset.reagent+' · '+entry.value+' g/mol. ':'')+(z?'N = M × reaction factor. Use the specified acid–base endpoint. ':'')+(id==='salt'?'Salt concentration alone does not set pH. For a phosphate buffer at a target pH use the conjugate pair tab. Check solvent and detector compatibility.':'Confirm the reagent form and actual lot data.');
 }
 picker.onchange=()=>{
 for(const k of ['purity','density','assay'])if(find(k))find(k).value='';
 if(pair)for(const k of ['haStock','baseStock'])find(k).value='';
 apply();recalc()
 };
 if(z)endpoint.onchange=()=>{z.value=endpoint.value;describe();recalc()};
 panel.preset=key=>{picker.value=key;apply();if(z&&key&&key!=="custom"){endpoint.value=String(list.find(r=>r[1]===key)[2]);z.value=endpoint.value;describe()}};
 apply()
}
