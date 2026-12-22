// Standalone calculations. The UI and example checks use this same registry.
const waterTools=(()=>{
const tools=[],positive=Number.MIN_VALUE,log=Math.log10,pi=Math.PI;
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const n=(label,example,help,min=0,max=Infinity)=>({label,example,help,min,max});
const p=(label,example,help,max)=>n(label,example,help,positive,max);
const s=(label,options,help,example=options[0])=>({label,example,options,help});
const t=(label,example,help)=>({label,example,help,text:true});
let group='Scaling';
function add(id,title,intro,fields,run,formula,refs){tools.push({id,title,group,intro,fields,run,formula,refs})}
const rate=p('Flow (m³/h)',12,'Enter the feed volume per operating hour.');
const temp=n('Water temperature (°C)',25,'Temperature of this sample at the measured pH.',0,90);
const TDS=p('TDS (mg/L)',450,'Enter dissolved solids. Convert conductance separately if needed.',10000);
const ca=100.086/40.078,mg=100.086/24.305,alk=50.043/61.016;
const caBasis=s('Calcium basis',['mg/L as CaCO₃','mg/L as Ca²⁺'],'Use calcium hardness only. Do not substitute total hardness.');
const alkBasis=s('Alkalinity basis',['mg/L as CaCO₃','mg/L as HCO₃⁻'],'Use bicarbonate only if it accounts for essentially all alkalinity.');
add('scaling','Langelier & Ryznar indices','Screen calcium carbonate saturation in low-salinity water. Enter the units shown on your water report.',[
 n('Measured pH',8.1,'Use the pH at the stated water temperature.',0,14),temp,TDS,caBasis,p('Calcium value',150,'On the chosen calcium basis.'),alkBasis,p('Alkalinity value',120,'On the chosen alkalinity basis.')],
 ([ph,T,d,cb,c,ab,a])=>{
 const C=c*(cb.endsWith('Ca²⁺')?ca:1),A=a*(ab.endsWith('HCO₃⁻')?alk:1);
 const sat=9.3+(log(d)-1)/10-13.12*log(T+273)+34.55-(log(C)-.4)-log(A),lsi=ph-sat;
 return {'Langelier index · LSI':lsi,'Ryznar index · RSI':2*sat-ph,'Saturation pH':sat,'Calcium hardness (mg/L as CaCO₃)':C,'Alkalinity (mg/L as CaCO₃)':A,'Saturation':(Math.abs(lsi)<1e-8?'At calculated equilibrium':lsi>0?'Supersaturated · scale may form':'Undersaturated · CaCO₃ may dissolve')+'. These empirical indices do not predict corrosion rate, water safety or deposited mass.'}
 },'pHₛ = 9.3 + (log TDS − 1)/10 − 13.12 log(T°C + 273) + 34.55 − (log Ca hardness − 0.4) − log alkalinity. Base 10, mg/L as CaCO₃ for both hardness and alkalinity. LSI = pH − pHₛ. RSI = 2pHₛ − pH. Use a speciation model for seawater, high salinity or complex waters. This approximation is limited here to TDS ≤ 10,000 mg/L.', ['lsi','rsi','chem']);
add('hardness','Calcium & magnesium hardness','Calculate total hardness from dissolved calcium and magnesium. Enter zero for a component known to be absent.',[
 n('Calcium (mg/L as Ca)',40,'Elemental mass concentration.'),n('Magnesium (mg/L as Mg)',12,'Elemental mass concentration.')],
 ([c,m])=>{const h=c*ca+m*mg;return {'Total (mg/L as CaCO₃)':h,'Calcium contribution':c*ca,'Magnesium contribution':m*mg,'Hardness (mmol/L as CaCO₃)':h/100.086,'USGS descriptive class':h<=60?'Soft':h<=120?'Moderately hard':h<=180?'Hard':'Very hard'}},
 'Hardness = Ca × 100.086/40.078 + Mg × 100.086/24.305. Both ions are divalent. Other hardness-producing ions are excluded. USGS class boundaries are 60, 120 and 180 mg/L as CaCO₃.', ['hard','hardcalc','chem']);
function convert(id,name,table,example,description,refs){
 const keys=Object.keys(table);
 add(id,name,description,[n('Value',example,'Amount in the selected starting unit.'),s('From',keys,'Unit of the supplied value.'),s('To',keys,'Preferred output unit.',keys[1])],([x,a,b])=>{
 const result={[b]:x*table[a]/table[b]};for(const k of keys)if(k!==b)result[k]=x*table[a]/table[k];return result
 },'Result = input × source factor / target factor. Relative factors — '+Object.entries(table).map(([u,v])=>u+' = '+Number(v.toPrecision(9))).join(' · ')+'. Calculations use unrounded factors.',refs)
}
convert('hard-units','Hardness converter',{'mg/L as CaCO₃':1,'°dH':10*100.086/56.077,'°fH':10,'°Clark':64.79891/4.54609,'US grains/gal':64.79891/3.785411784,'meq/L':50.043,'mmol/L as CaCO₃':100.086},180,'Convert the same hardness between reporting conventions. German degrees use 10 mg CaO per litre.',['chem','si','hard']);
add('tds','TDS from conductivity','Use a factor established for your water type. A conductivity estimate is different from a residue measurement.',[
 p('Conductivity at 25 °C (µS/cm)',720,'Use temperature-compensated conductivity.'),p('Local conversion factor',0.65,'Paired laboratory TDS in mg/L divided by EC in µS/cm.')],
 ([ec,f])=>({'Estimated TDS (mg/L)':ec*f,'EC (mS/cm)':ec/1000}),'Estimated TDS = EC₂₅ × local factor. Ion composition affects this relationship. The example factor is illustrative.',['ec','tds']);
convert('ec','Conductivity converter',{'µS/cm':1,'mS/cm':1000,'S/m':10000,'mS/m':10,'dS/m':1000,'µmho/cm':1},720,'Convert units at a single temperature. No temperature correction is applied.',['ec','si']);
group='Water chemistry';
const ions={Na:[22.99,1],K:[39.098,1],Ca:[40.078,2],Mg:[24.305,2],NH4:[18.039,1],Li:[6.94,1],Ba:[137.33,2],Sr:[87.62,2],Fe2:[55.845,2],Fe3:[55.845,3],Mn:[54.938,2],Al:[26.982,3],Cu:[63.546,2],Zn:[65.38,2],Cl:[35.45,-1],F:[18.998,-1],Br:[79.904,-1],NO3:[62.004,-1],NO2:[46.005,-1],SO4:[96.056,-2],HCO3:[61.016,-1],CO3:[60.008,-2],H2PO4:[96.986,-1],HPO4:[95.978,-2],PO4:[94.97,-3],OH:[17.007,-1],H:[1.008,1]};
const ionUnits=s('Concentration basis',['mg/L','mmol/L','meq/L'],'Use one basis for the entire table. Enter ionic species, not CaCO₃ or nitrogen equivalents.');
const example='Ca\t40.078\nMg\t12.1525\nNa\t22.99\nHCO3\t122.032\nCl\t35.45\nSO4\t48.028';
const ionField=(v=example)=>t('Ion and amount · one pair per row',v,'Paste two columns without headers. Use a decimal point or decimal comma, with a tab or space between cells.');
function parse(text,unit){
 const seen=new Set();check(text.trim().length>0,'Enter the ions measured in your sample.');
 return text.trim().split(/\r?\n/).map((line,i)=>{
 const [key,val,extra]=line.trim().split(/\s+/),name=Object.keys(ions).find(k=>k.toLowerCase()===key.toLowerCase());
 check(name&&!seen.has(name)&&extra===undefined&&/^\+?(?:\d+([.,]\d*)?|[.,]\d+)(e[+-]?\d+)?$/i.test(val||''),'Row '+(i+1)+' needs one recognized, unique ion and a nonnegative amount.');
 seen.add(name);const [mw,z]=ions[name],x=Number(val.replace(',','.')),mmol=x/(unit==='mg/L'?mw:unit==='meq/L'?Math.abs(z):1);
 check(Number.isFinite(mmol),'Check the amount in row '+(i+1));
 return {name,mw,z,mmol,mass:mmol*mw,eq:mmol*Math.abs(z)}
 })
}
const sum=(a,f)=>a.reduce((s,r)=>s+f(r),0);
add('balance','Ion balance & dissolved solids','Check analytical consistency and estimate the mass of listed ions. Small charge error alone cannot establish analytical accuracy.',[ionUnits,ionField()],
 ([u,v])=>{
 const rows=parse(v,u),c=sum(rows,r=>r.z>0?r.eq:0),a=sum(rows,r=>r.z<0?r.eq:0);
 check(c+a>0,'Enter at least one nonzero ionic concentration.');
 const b=100*(c-a)/(c+a);
 const out={'Signed charge balance (%)':b,'Absolute imbalance (%)':Math.abs(b),'Cations (meq/L)':c,'Anions (meq/L)':a,'Sum of listed ions (mg/L)':sum(rows,r=>r.mass),'Sum with bicarbonate residue adjustment (mg/L)':sum(rows,r=>r.mass*(r.name==='HCO3'?.4917:1))};
 for(const r of rows)out[r.name+' · signed meq/L']=r.mmol*r.z;
 return out
 },'mmol/L = mg/L ÷ molar mass. meq/L = mmol/L × |charge|. Error = 100(C − A)/(C + A), using positive equivalent sums. Some protocols use their average as denominator and give twice this value. The residue estimate counts HCO₃⁻ at 0.4917 of its mass. Neither sum includes unlisted species or replaces gravimetry.', ['phreeqc','residue','chem']);
add('ionic','Ionic strength & activity','Estimate individual ion coefficients in dilute water at 25 °C. Use free-ion concentrations. A blank species contributes zero.',[ionUnits,ionField()],
 ([u,v])=>{
 const rows=parse(v,u),I=sum(rows,r=>r.mmol*r.z**2)/2000,x=Math.sqrt(I);
 check(I>0,'Enter nonzero ion amounts.');
 const out={'Ionic strength (mol/L)':I,'Ionic strength (mmol/L)':1000*I,'Net charge (meq/L)':sum(rows,r=>r.z*r.mmol)};
 if(I>0.1)out['Activity coefficients']='Withheld above the 0.1 mol/L screening limit. Use a validated speciation model.';
 else for(const r of rows)out['γ · '+r.name]=10**(-.509*r.z**2*(x/(1+x)-.3*I));
 return out
 },'I = ½Σ cᵢzᵢ². Davies approximation at 25 °C uses log₁₀ γᵢ = −0.509 zᵢ²[√I/(1 + √I) − 0.3I]. Assumes dilute solution with molarity approximately equal numerically to molality. Check electroneutrality and speciation first.', ['ionic','phreeqc']);
add('osmotic','Osmotic pressure','Estimate ideal osmotic pressure for a dilute solution. Supply an effective particle factor, or use 1 for total osmolarity.',[p('Solute concentration (mmol/L)',10,'Formula units before dissociation.'),p('Particle factor i',2,'Ideal NaCl gives two particles per formula unit.'),temp],
 ([c,i,T])=>{const pa=c*i*8.314462618*(T+273.15);return {'Ideal pressure (bar)':pa/1e5,'Pressure (kPa)':pa/1000,'Osmolarity (mOsm/L)':c*i}},
 'π = i c R T, with c in mol/m³, T in kelvin and R = 8.314462618 J/(mol K). Unsuitable for predicting operating pressure of seawater RO.',['osm','gas']);
const atoms={H:1.008,He:4.0026,Li:6.94,B:10.81,C:12.011,N:14.007,O:15.999,F:18.998,Na:22.99,Mg:24.305,Al:26.982,Si:28.085,P:30.974,S:32.06,Cl:35.45,K:39.098,Ca:40.078,Cr:51.996,Mn:54.938,Fe:55.845,Co:58.933,Ni:58.693,Cu:63.546,Zn:65.38,As:74.922,Se:78.971,Br:79.904,Sr:87.62,Ag:107.87,Cd:112.41,I:126.90,Ba:137.33,Pb:207.2};
function mass(formula){
 check(formula.length<=100&&formula.length,'Use a formula of up to 100 characters.');
 const counts={};
 for(const fragment of formula.split('·')){
 let i=0;
 function digits(){const d=fragment.slice(i).match(/^\d+/)?.[0]||'';i+=d.length;check(!d||/^[1-9]\d{0,3}$/.test(d),'Use integer atom counts from 1 to 9999.');return d?+d:1}
 const mult=digits();check(fragment===formula.split('·')[0]?mult===1:true,'Start with an element or group.');
 function read(depth){
 check(depth<=6,'Use at most six nested groups.');const part={};
 while(i<fragment.length&&fragment[i]!==')'){
 let g;
 if(fragment[i]==='('){i++;g=read(depth+1);check(fragment[i++]===')','Check closing parentheses.')}
 else{const a=fragment.slice(i).match(/^[A-Z][a-z]?/)?.[0];check(Object.hasOwn(atoms,a),'Check element spelling and capitalization. Use · for hydrates.');i+=a.length;g={[a]:1}}
 const n=digits();for(const [k,v] of Object.entries(g))part[k]=(part[k]||0)+v*n
 }
 check(Object.keys(part).length,'Enter a nonempty formula or group.');return part
 }
 const values=read(0);check(i===fragment.length,'Unmatched closing parenthesis.');
 for(const [k,v] of Object.entries(values))counts[k]=(counts[k]||0)+v*mult
 }
 const out={'Molar mass (g/mol)':sum(Object.keys(counts),k=>counts[k]*atoms[k])};
 for(const k of Object.keys(counts))out[k+' · atoms']=counts[k];return out
}
add('mass','Formula mass','Enter a neutral chemical formula with ordinary digits, parentheses and a middle dot for hydration.',[t('Formula','Al2(SO4)3·18H2O','Examples include CaCO3, Mg(OH)2 and CuSO4·5H2O.')],([v])=>mass(v.trim()),'M = Σ(atom count × abridged atomic weight). Supported symbols — '+Object.keys(atoms).join(', ')+'. No isotope, charge or fractional occupancy notation.',['chem']);
group='Treatment';
add('filter','Sand & multimedia filter','Size equal circular beds from a specified service loading and estimate one backwash event.',[rate,p('Service loading (m/h)',8,'Design flow divided by online filter area.'),p('Online filters',2,'Whole number in service. Exclude standby units.'),p('Backwash loading (m/h)',35,'Use supplier guidance for your media and temperature.'),p('Wash duration (min)',8,'Water wash duration per filter.')],
 ([q,v,count,b,t])=>{check(Number.isSafeInteger(count),'Use a whole number of online filters.');const area=q/v/count;return {'Diameter per filter (m)':Math.sqrt(4*area/pi),'Area per bed (m²)':area,'Total area (m²)':q/v,'Wash flow per bed (m³/h)':area*b,'Water per wash (m³)':area*b*t/60}},
 'A = Q/v. Diameter = √(4A per bed / π). Wash volume = bed area × backwash loading × hours. Check media expansion, head loss, wash storage and redundancy independently.',['filter']);
add('exchange','Ion exchange · resin sizing','Enter one ion or a mixture. Positive and negative charges are sized in separate resin beds. Enter only the net amounts to be removed.',[ionUnits,ionField('Ca\t40.078\nMg\t12.1525'),rate,p('Run time (h)',8,'Service interval between regenerations.'),p('Cation capacity (eq/L)',1.2,'Working capacity per litre of wet resin.'),p('Anion capacity (eq/L)',0.8,'Operating capacity from the resin supplier.'),p('Bed depth (m)',1.5,'Assumed settled depth per column.'),p('Bulk density (kg/L)',0.78,'Approximate delivered wet mass per litre of bed.')],
 ([u,text,q,h,c,a,d,rho])=>{const rows=parse(text,u),out={'Cycle throughput (m³)':q*h};
 check(rows.some(r=>r.eq>0),'Enter a positive concentration.');
 for(const [sign,label,k] of [[1,'Cation',c],[-1,'Anion',a]]){
 const bed=rows.filter(r=>sign*r.z>0),eq=sum(bed,r=>r.eq)*q*h;if(!eq)continue;
 const l=eq/k,area=l/1000/d;
 out[label+' demand (eq)']=eq;out[label+' resin (L)']=l;out[label+' resin mass (kg)']=l*rho;out[label+' bed area (m²)']=area;out[label+' diameter (m)']=Math.sqrt(4*area/pi);
 for(const r of bed)out[r.name+' · share of equivalent load (%)']=100*r.eq*q*h/eq
 }return out},
 '1 meq/L = 1 eq/m³. Demand = sum of equivalent concentrations × cycle volume. Bed litres = demand / working capacity. Shares describe the feed load. Check breakthrough, hydraulics and regeneration separately. The shared density and bed depth are preliminary assumptions.',['resin','chem']);
add('selectivity','Exchange selectivity','Compare two same-sign, equally charged ions at equilibrium. Enter paired molar loading and liquid concentration measurements.',[
 p('A in resin (mmol/L bed)',800,'Equilibrium amount per litre of resin.'),p('B in resin (mmol/L bed)',400,'Use the same resin volume basis.'),p('A in solution (mmol/L)',2,'Equilibrium concentration of A.'),p('B in solution (mmol/L)',4,'Equilibrium concentration of B.'),p('Liquid activity coefficient A',0.95,'Use 1 to assume ideal solution.'),p('Liquid activity coefficient B',0.9,'Match the standard state for A.')],
 ([a,b,x,y,g,h])=>({'Separation factor A/B':a*y/(b*x),'Liquid activity corrected quotient A/B':a*y*h/(b*x*g),'Distribution ratio A':a/x,'Distribution ratio B':b/y}),
 'Dᵢ = qᵢ/cᵢ. Separation factor = Dₐ/Dᵦ. For a 1:1 exchange assuming ideal resin, K = (qₐ/qᵦ)(γᵦcᵦ)/(γₐcₐ). This convention excludes unequal-valence exchange and nonideal resin activity.',['select','sep']);
add('ro','Seawater RO · water cost','Estimate annualized production cost using your plant assumptions. Keep all prices in one currency.',[
 p('Product capacity (m³/day)',1000,'Permeate at full daily operation.'),p('Recovery (%)',40,'Product volume as a percentage of feed.',100),p('Operating days/year',330,'Equivalent full-load days.',366),p('Specific energy (kWh/m³)',3.6,'Electricity per cubic metre of product.'),n('Electricity price per kWh',0.1,'Price paid per unit of electricity.'),n('Capital investment',1200000,'Installed project cost.'),n('Annual financing rate (%)',6,'Use a consistent real or nominal basis.'),p('Plant life (years)',20,'Annual payment periods.'),n('Fixed costs/year',60000,'Exclude capital and electricity.'),n('Other costs per m³',0.13,'Include non-electric variable expenses.')],
 ([q,r,d,e,price,cap,i,y,f,v])=>{check(r<100&&Number.isInteger(y),'Use recovery below 100% and whole years.');const a=q*d,b=q*100/r,k=i?i/100/-Math.expm1(-y*Math.log1p(i/100)):1/y,total=cap*k+f+a*(v+e*price);
 return {'Cost per m³ of product':total/a,'Daily feed (m³)':b,'Daily concentrate (m³)':b-q,'Annual product (m³)':a,'Annual energy (kWh)':a*e,'Annual electricity cost':a*e*price,'Annualized capital':cap*k,'Total annual cost':total}},
 'Feed = product / recovery fraction. CRF = r / [1 − (1 + r)⁻ⁿ] or 1/n at zero rate. Annual cost = capital × CRF + fixed + product × (specific energy × tariff + other variable cost). Constant production, no residual value. Include intake and disposal in your cost inputs.',['ro','capital']);
group='Wastewater';
const daily=p('Flow (m³/day)',1200,'Mean influent flow during operation.');
add('load','Organic load & population equivalent','Compare BOD₅ loads and estimate a charge using a supplied tariff.',[daily,p('Influent BOD₅ (mg/L)',250,'Flow-weighted inlet concentration.'),n('Effluent BOD₅ (mg/L)',20,'Use a comparable effluent sample.'),n('Annual tariff per PE',40,'Illustrative charge per population equivalent. Enter zero to omit.')],
 ([q,i,e,f])=>{const load=q*i/1000;return {'Population equivalent (PE)':load/.06,'Influent BOD₅ (kg/day)':load,'Effluent BOD₅ (kg/day)':q*e/1000,'Removal (%)':100*(i-e)/i,'Annual tariff scenario':load/.06*f}},
 'Load = Q × BOD₅ / 1000. EU population equivalent = 60 g BOD₅ per day. Assumes equal inlet and outlet flow. A negative removal indicates an increased load. Check local billing rules.',['pe','ww']);
add('levy','COD & nitrogen levy scenario','Use this oxygen-load scenario only when your tariff uses this basis. It is separate from BOD₅ population equivalents.',[daily,n('COD (mg/L)',450,'Applicable chemical oxygen demand.'),n('Kjeldahl nitrogen (mg N/L)',35,'Enter TKN as nitrogen.'),p('Days discharged',300,'Days at this average flow.',366),p('Annual kg O₂ per unit',54.8,'Annual load assigned to one billing unit.'),n('Annual tariff per unit',65,'Local charge in your currency.')],
 ([q,c,k,d,u,f])=>{const kg=q*d*(c+4.57*k)/1000;return {'Annual charge scenario':kg/u*f,'Oxygen load (kg/year)':kg,'Load units':kg/u}},
 'Illustrative oxygen demand = annual flow × (COD + 4.57 × TKN) / 1000. Divide by the applicable kg per unit and multiply by tariff. Excludes deductions, measured corrections and statutory rounding. Verify the actual permit method.',['levy','ww']);
add('sludge','Activated sludge · carbon balance','Explore an ideal completely mixed, steady-state carbon removal model. Assume returned solids, adequate oxygen and no inert or decay-residue solids.',[
 daily,p('Influent biodegradable COD (mg/L)',300,'Soluble biodegradable feed after pretreatment.'),p('Solids age (days)',10,'Mean solids retention time.'),p('Maximum growth rate (1/day)',3,'Gross specific growth rate at operating temperature.'),p('Half-saturation Kₛ (mg/L)',40,'Monod constant on a COD basis.'),n('Decay rate (1/day)',0.06,'Endogenous decay coefficient.'),p('Yield (g VSS/g COD)',0.5,'Gross biomass yield per COD removed.'),p('Active biomass (mg/L)',2000,'Active suspended biomass in the aeration basin.'),p('Total MLVSS (mg/L)',2500,'Measured volatile suspended solids in mixed liquor.')],
 ([q,inlet,age,mu,k,b,y,x,v])=>{const demand=b+1/age;check(mu>demand,'Growth cannot sustain this solids age. Review kinetics.');check(x<=v,'Active biomass cannot exceed MLVSS.');
 const eff=k*demand/(mu-demand);check(eff<inlet,'This combination predicts no feasible positive substrate removal.');
 const removed=q*(inlet-eff)/1000,obs=y/(1+b*age),sludge=removed*obs,volume=sludge*age*1000/x,o=removed-1.42*sludge;
 check(o>=0,'Review the yield and COD basis. Oxygen demand cannot be negative.');
 return {'Effluent biodegradable COD (mg/L)':eff,'Hydraulic retention (h)':24*volume/q,'Aeration volume (m³)':volume,'Net biomass (kg VSS/day)':sludge,'Active fraction of MLVSS (%)':x/v*100,'Observed yield (g VSS/g COD)':obs,'Carbon oxygen demand (kg O₂/day)':o}},
 'g = decay + 1/SRT. S = Kₛg/(µmax − g). Yobs = Y/(1 + decay × SRT). Net biomass P = Yobs Q(S₀ − S)/1000. V = 1000 P SRT/X. HRT = V/Q. O₂ = removed COD − 1.42P. Excludes nitrogen oxidation, aeration efficiency and clarifier sizing. Use calibrated parameters.',['ww','monod']);
group='Water use';
const area=p('Area (m²)',100,'Horizontal collection area or water surface.');
add('rain','Rainwater collection','Estimate available water and avoided purchase cost for a single period.',[area,n('Rainfall (mm)',40,'Rain depth over the selected period.'),n('Collection efficiency (%)',80,'Fraction reaching storage after losses.',0,100),n('Free tank space (L)',2500,'Unused storage before rainfall.'),n('Water price per m³',2,'Marginal price of displaced water.')],
 ([a,r,e,t,c])=>{const v=a*r*e/100;return {'Captured water (L)':Math.min(v,t),'Potential runoff (L)':v,'Overflow (L)':Math.max(0,v-t),'Potential savings':Math.min(v,t)*c/1000}},
 '1 mm over 1 m² = 1 L. Capture is limited to free storage, assuming no use during the event. Savings assume all captured water displaces purchased water.',['rain']);
add('heat','Energy to heat water','Estimate sensible heating energy and utility cost for liquid water.',[p('Water volume (L)',100,'Approximate mass as 1 kg per litre.'),n('Start (°C)',20,'Starting water temperature.',0,100),n('Target (°C)',60,'Temperature before boiling.',0,100),p('Efficiency (%)',90,'Delivered heat divided by purchased energy.',100),n('Price per kWh',0.15,'Energy tariff per kilowatt-hour.')],
 ([v,a,b,e,c])=>{check(b>=a,'Target must be at least the start temperature.');const q=v*4.184*(b-a);return {'Input energy (kWh)':q/36/e,'Heat to water (kJ)':q,'Cost per batch':q/36/e*c}},
 'Q = m c ΔT. Approximate c = 4.184 kJ/(kg K). Input kWh = Q / (3600 × efficiency fraction). Excludes phase changes and standby losses.',['heat','si']);
add('evap','Pan evaporation','Estimate open-water evaporation from a local pan measurement and an appropriate lake coefficient.',[area,n('Pan loss (mm/day)',6,'Correct the pan reading for rain and refills.'),p('Lake / pan coefficient',0.75,'Site-specific lake evaporation divided by pan loss.'),p('Period (days)',30,'Number of days represented by the average.')],
 ([a,e,k,d])=>({'Volume lost (m³)':a*e*k*d/1000,'Lake loss (mm/day)':e*k,'Period loss (mm)':e*k*d}),
 'Lake evaporation = measured pan loss × local coefficient. Assume constant surface area and exclude rainfall, seepage and inflows. A crop coefficient is not interchangeable with a lake coefficient.',['lake']);
add('humidity','Relative humidity','Estimate relative humidity over liquid water using air temperature and dew point.',[n('Air (°C)',30,'Dry bulb temperature.',-30,50),n('Dew point (°C)',20,'Dew point, not wet bulb temperature.',-30,50)],
 ([a,d])=>{check(d<=a,'Dew point exceeds air temperature. Check the readings.');const e=x=>6.112*Math.exp(17.67*x/(243.5+x));return {'Relative humidity (%)':100*e(d)/e(a),'Vapor pressure (hPa)':e(d),'Saturation pressure (hPa)':e(a)}},
 'eₛ(T) = 6.112 exp[17.67T/(243.5 + T)]. RH = 100 eₛ(Tdew) / eₛ(Tair). Approximation over water, not ice.',['rh']);
add('chill','Wind chill','Estimate apparent air temperature in cold, windy conditions using the NWS relationship.',[n('Air (°C)',-5,'Use air temperature at or below 10 °C.',-100,10),p('Wind (km/h)',20,'Use a wind speed above 3 mph, about 4.83 km/h.')],
 ([c,k])=>{const t=c*1.8+32,v=k/1.609344;check(v>3,'The NWS model requires wind above 3 mph.');const f=35.74+.6215*t-35.75*v**.16+.4275*t*v**.16;return {'Wind chill (°C)':(f-32)/1.8,'Wind chill (°F)':f}},
 'W = 35.74 + 0.6215T − 35.75V⁰·¹⁶ + 0.4275T V⁰·¹⁶ with T in °F and V in mph. For exposed skin in shade. This is not a water temperature.',['chill']);
group='Flow & units';
add('pipe','Pipe flow & residence time','Estimate mean velocity in a full circular pipe and the time taken to traverse its length.',[rate,p('Inside diameter (mm)',80,'Actual clear internal diameter.'),p('Length (m)',100,'Total filled pipe length.')],
 ([q,d,l])=>{const a=pi*(d/2000)**2,v=q/3600/a;return {'Mean velocity (m/s)':v,'Area (m²)':a,'Contained volume (L)':1000*a*l,'Travel time (s)':l/v}},
 'A = πD²/4. Velocity = Q/A in SI units. Travel time = length / velocity. Assumes steady flow without branches.',['flow','si']);
convert('flow','Volumetric flow',{'m³/h':1,'L/s':3.6,'m³/s':3600,'m³/day':1/24,'L/min':.06,'L/h':.001,'US gal/min':.22712470704,'Imperial gal/min':.2727654,'US MGD':3785.411784/24,'ft³/s':.028316846592*3600},36,'Convert a volume rate, distinguishing US and Imperial gallons.',['si']);
convert('area','Surface area',{'m²':1,'ft²':.09290304,'cm²':.0001,'hectare':1e4,'acre':4046.8564224,'km²':1e6,'in²':.00064516},100,'Convert surface areas for catchments, basins and filters.',['si']);
convert('dynamic','Dynamic viscosity',{'Pa·s':1,'cP':.001,'mPa·s':.001,'P':.1,'lb/(ft·s)':.45359237/.3048},.001,'Convert dynamic viscosity at the same temperature.',['si']);
convert('kinematic','Kinematic viscosity',{'m²/s':1,'cSt':1e-6,'mm²/s':1e-6,'St':1e-4,'ft²/s':.09290304},.000001,'Convert kinematic viscosity. For a fluid of density ρ (kg/m³), ν (m²/s) = μ (Pa·s) / ρ.',['si']);
add('temperature','Temperature','Convert an absolute temperature.',[n('Temperature',25,'Enter the reading on the selected scale.',-Infinity),s('Unit',['°C','°F','K'],'Input scale.')],([v,u])=>{
 const c=u==='K'?v-273.15:u==='°F'?(v-32)/1.8:v;check(c>=-273.1500000001,'Below absolute zero.');return {'Celsius (°C)':c,'Fahrenheit (°F)':c*1.8+32,'Kelvin (K)':Math.max(0,c+273.15)}
 },'°F = 1.8 × °C + 32. K = °C + 273.15. Offsets do not apply to temperature differences.',['si']);
add('gas','Ideal gas volume','Convert a molar gas flow to volumetric flow at the specified absolute pressure and temperature.',[p('Molar flow (mol/h)',1000,'Moles of gas per hour.'),p('Pressure (bar absolute)',1.01325,'Use absolute pressure, not gauge pressure.'),n('Gas temperature (°C)',20,'Enter gas temperature above absolute zero.',-273.15)],
 ([m,p,t])=>{check(t>-273.15,'Temperature must exceed absolute zero.');const v=m*8.314462618*(t+273.15)/p/1e5;return {'Volume flow (m³/h)':v,'Volume flow (L/min)':v*1000/60}},
 'PV = nRT. Pressure in Pa, T in K. Ideal gas only. The result applies at the actual conditions entered.',['gas','si']);
function calculate(tool,raw){
 const args=tool.fields.map((f,i)=>{
 const v=String(raw[i]??'').trim();
 check(v,'Enter '+f.label+'.');if(f.text){check(v.length<=4000,'Use a shorter input.');return v}
 if(f.options){check(f.options.includes(v),'Select '+f.label+'.');return v}
 const x=Number(v.replace(',','.'));
 check(/^[+-]?(?:\d+([.,]\d*)?|[.,]\d+)(e[+-]?\d+)?$/i.test(v)&&Number.isFinite(x),'Check '+f.label+'. Use a decimal point or comma without thousands separators.');
 check(x>=f.min&&x<=f.max,'Check '+f.label+'. '+(f.min===positive?'Use a positive value.':Number.isFinite(f.min)?'Minimum '+f.min+'.':'')+(Number.isFinite(f.max)?' Maximum '+f.max+'.':''));
 return x
 });
 const result=tool.run(args);check(Object.values(result).every(x=>typeof x==='string'||Number.isFinite(x)),'Check the input scale.');return result
}
return {tools,calculate,ions,parse}
})();
