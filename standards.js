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
