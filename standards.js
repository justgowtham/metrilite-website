// All concentrations in mg/L, all volumes in mL. Index 0 is the stock.
function prepareSolutions({mass,purity,stockVol,stages}){
 const positive=x=>Number.isFinite(x)&&x>0;
 const stock=mass*(purity/100)*1000/stockVol;
 const solutions=[{concentration:stock,volume:stockVol,used:0,error:![mass,purity,stockVol,stock].every(positive)||purity>100?'stockError':null}];
 for(const {from,concentration,volume} of stages){
  const parent=solutions[from],row={from,concentration,volume,used:0};
  if(!parent||parent.error)row.error='parentError';
  else if(!positive(concentration)||!positive(volume))row.error='positive';
  else if(concentration>parent.concentration)row.error='high';
  else{
   try{row.take=dilution(parent.concentration,'mg/L',concentration,'mg/L',volume,'mL').aliquot}
   catch{row.error='range'}
   if(!row.error)parent.used+=row.take;
  }
  solutions.push(row);
 }
 for(const row of solutions){
  row.remaining=Math.max(0,row.volume-row.used);
  if(row.used>row.volume*(1+1e-12))row.shortage=true;
 }
 return solutions;
}
function planStandards(inputs){
 const {mass,purity,stockVol,mid,midVol,levels,vol,serial}=inputs;
 const stages=inputs.stages??(mid==null?[]:[{from:0,concentration:mid,volume:midVol}]);
 const solutions=prepareSolutions({mass,purity,stockVol,stages});
 const selected=inputs.selected??(stages.length?1:0);
 const fail=(code,msg,amounts)=>{throw Object.assign(new Error(msg),{code,amounts})};
 for(const s of solutions){
  if(s.error)fail(s.error,'Check the preparation inputs.');
  if(s.shortage)fail('shortage','Insufficient volume for the intermediates.');
 }
 const src=solutions[selected];
 if(!src)fail('parentError','Select a source.');
 const source=src.concentration;
 const valid=n=>Number.isFinite(n)&&n>0;
 if(!valid(vol))fail('positive','Enter a positive volume.');
 if(!levels.length||levels.length>100||!levels.every(valid)||new Set(levels).size!==levels.length)fail('levels','Enter 1–100 distinct positive levels.');
 const sorted=[...levels].sort((a,b)=>b-a);
 if(sorted[0]>source)fail('high','Highest level exceeds the selected source concentration.',[sorted[0],source]);
 let needed=0,carry=0;
 const rows=[];
 for(let i=sorted.length-1;i>=0;i--){
  const from=serial&&i?sorted[i-1]:source;
  const prepare=vol+(serial?carry:0);
  carry=dilution(from,'mg/L',sorted[i],'mg/L',prepare,'mL').aliquot;
  needed=serial?carry:needed+carry;
  rows.unshift({from,target:sorted[i],transfer:carry,prepare,retain:vol});
 }
 const available=src.remaining;
 if(!valid(needed))fail('range','Outside numeric range.');
 if(needed>available*(1+1e-12))fail('shortage','Insufficient source volume.',[needed,available]);
 return {stock:solutions[0].concentration,intermediate:solutions[1]?.take??0,source,needed,rows,solutions,selected,available};
}

// A source row represents one independent stock. All volumes are in mL.
function planMixed({stocks,volume,internal,fixed,stages}){
 const ok=x=>Number.isFinite(x)&&x>0;
 const rows=internal?[...stocks,internal]:stocks;
 const ids=rows.map(r=>r.name.trim().normalize('NFC').toLowerCase());
 const first={volume,used:0,inputs:[],levels:[],total:0};
 const mixes=[first];
 if(!ok(volume))first.error='positive';
 if(stocks.length<2)first.error='names';
 rows.forEach(({name,stock,target},i)=>{
  const row={name:name.trim(),stock,target,internal:i===stocks.length};
  if(!ids[i]||ids.indexOf(ids[i])!==ids.lastIndexOf(ids[i]))row.error='names';
  else if(![stock,target,volume].every(ok))row.error='positive';
  else if(target>stock)row.error='high';
  else{
   row.take=volume*(target/stock);
   if(!ok(row.take))row.error='range';
   else first.total+=row.take;
  }
  first.inputs.push(row);
  first.levels.push({name:row.name,concentration:target,internal:row.internal});
  if(row.error)first.error??=row.error;
 });
 const check=m=>{
  if(!Number.isFinite(m.total))m.error='range';
  else if(m.total>m.volume*(1+1e-12))m.error='over';
  if(!m.error)m.nominalDiluent=Math.max(0,m.volume-m.total)
 };
 check(first);
 for(const {from,volume,factor} of stages){
  const p=mixes[from-1],m={volume,from,factor,used:0};
  if(!p||p.error)m.error='parentError';
  else if(!ok(volume)||!ok(factor)||factor<1)m.error='factorErr';
  else{
   m.take=volume/factor;
   m.levels=p.levels.map(r=>({...r,concentration:r.internal&&fixed?r.concentration:r.concentration/factor}));
   m.extraIS=internal&&fixed?(volume-m.take)*(internal.target/internal.stock):0;
   m.total=m.take+m.extraIS;
   if(!ok(m.take)||m.levels.some(r=>!ok(r.concentration))||(internal&&fixed&&factor>1&&!ok(m.extraIS)))m.error='range';
   check(m);
   if(!m.error)p.used+=m.take;
  }
  mixes.push(m);
 }
 for(const m of mixes)if(!m.error){
  if(m.used>m.volume*(1+1e-12))m.shortage=true;
  m.remaining=Math.max(0,m.volume-m.used);
 }
 return {mixes,valid:mixes.every(m=>!m.error&&!m.shortage)}
}
function pasteStocks(text){
 const lines=text.trimEnd().split(/\r?\n/).filter(s=>s.trim());
 if(lines.length<2||lines.length>100)throw Error('paste');
 return lines.map(line=>{
  const fields=line.split('\t').map(s=>s.trim());
  if(fields.length!==3||!fields[0])throw Error('paste');
  const [name,stock,target]=fields.map((s,i)=>{
   if(!i)return s;
   if(typeof mlNumbers==='function')s=mlNumbers(s);
   if(!/^(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:e[+-]?\d+)?$/i.test(s)||!Number.isFinite(Number(s.replace(',','.'))))throw Error('paste');
   return s.replace(',','.')
  });
  return {name,stock,target};
 })
}
