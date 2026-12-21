// Concentrations in mg/L and volumes in mL.
function planStandards({mass,purity,stockVol,mid,midVol,levels,vol,serial}){
 const valid=n=>Number.isFinite(n)&&n>0;
 if(![mass,purity,stockVol,vol].every(valid)||purity>100)throw Error("Use positive values and a purity of at most 100%.");
 const stock=mass*(purity/100)*1000/stockVol;
 if(!valid(stock))throw Error("Stock concentration outside numeric range.");
 const transfer=(a,b,v)=>dilution(a,"mg/L",b,"mg/L",v,"mL").aliquot;
 const source=mid===null?stock:mid;
 const intermediate=mid===null?0:transfer(stock,mid,midVol);
 if(intermediate>stockVol)throw Error("Insufficient stock for this intermediate volume.");
 if(!levels.length||levels.length>100||!levels.every(valid)||new Set(levels).size!==levels.length)throw Error("Enter 1–100 distinct positive levels separated by commas.");
 const sorted=[...levels].sort((a,b)=>b-a);
 if(sorted[0]>source)throw Error("Highest level exceeds the selected source concentration.");
 let needed=0,carry=0;
 const rows=[];
 for(let i=sorted.length-1;i>=0;i--){
  const from=serial&&i?sorted[i-1]:source;
  const prepare=vol+(serial?carry:0);
  carry=transfer(from,sorted[i],prepare);
  needed=serial?carry:needed+carry;
  rows.unshift({from,target:sorted[i],transfer:carry,prepare,retain:vol});
 }
 const available=mid===null?stockVol:midVol;
 if(needed>available*(1+1e-12))throw Error("Series requires "+fmt(needed)+" mL of source. Only "+fmt(available)+" mL available.");
 return {stock,intermediate,source,needed,rows};
}
