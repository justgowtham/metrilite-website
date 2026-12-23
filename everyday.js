(()=>{
const $=id=>document.getElementById(id),fmt=n=>{if(!Number.isFinite(n))throw Error('Result outside the supported range.');return new Intl.NumberFormat('en',{maximumSignificantDigits:10}).format(n)};
function requireValue(ok,t){if(!ok)throw Error(t)}
const modes=[
 ['Percentage','Find a portion of a value, plus or minus that portion.',[['Percentage','Enter 15 for 15%.'],['Base value','Original amount before applying the percentage.']],[15,240],'Portion','Portion = base × percentage / 100. The two adjusted amounts add or subtract that portion.',([p,b])=>{const v=b*(p/100);return [fmt(v),'After subtraction '+fmt(b-v)+' · After addition '+fmt(b+v)]}],
 ['Change','Calculate percentage change from a positive starting value.',[['Original','Use a positive starting value.'],['New value','Use the same unit as the original.']],[80,100],'Percentage change','Change (%) = 100 × (new − original) / original. A positive starting value is required.',([a,b])=>{requireValue(a>0,'Enter an original value above zero.');return [fmt((b-a)/a*100)+'%', 'Difference '+fmt(b-a)]}],
 ['Ratio split','Divide a total into two proportional shares.',[['Total','Amount to divide between A and B.'],['Parts A','First ratio term, such as 2 in 2 to 3.'],['Parts B','Second ratio term, such as 3 in 2 to 3.']],[250,2,3],'Shares A and B','A = total × parts A / sum of parts. B uses parts B. Both shares use the same unit as the total. Displayed values may be rounded.',([t,a,b])=>{requireValue(t>=0&&a>=0&&b>=0&&a+b>0&&Number.isFinite(a+b),'Use nonnegative values with at least one positive part and a finite sum.');return ['A '+fmt(t*(a/(a+b)))+' · B '+fmt(t*(b/(a+b))),'Total '+fmt(t)]}],
 ['Dates','Count calendar days between two dates.',[['Start date','First calendar day.','date'],['End date','Last calendar day, on or after the start.','date']],['2028-02-28','2028-03-01'],'Elapsed days','Elapsed days = end date − start date in whole calendar days. Counting both dates adds one. Weekends and holidays are included.',([a,b])=>{const n=(b-a)/86400000;requireValue(n>=0,'End date must be on or after the start date.');return [fmt(n)+(n===1?' day':' days'),'Counting both dates · '+fmt(n+1)+' days']}],
 ['Unit price','Compare two packages using the same currency and quantity unit.',[['Price A','Total cost of package A.'],['Quantity A','Amount in A, for example grams.'],['Price B','Total cost of package B in the same currency.'],['Quantity B','Use the same quantity unit as A.']],[12,500,16,750],'Price comparison','Unit price = package price / quantity. Savings are measured against the higher unit price. Convert quantities to the same unit first.',([p,a,q,b])=>{requireValue(p>=0&&q>=0&&a>0&&b>0,'Use nonnegative prices and quantities above zero.');const x=p/a,y=q/b,hi=Math.max(x,y),same=Math.abs(x-y)<=hi*1e-12;return [same?'Same unit price':(x<y?'A':'B')+' costs '+fmt(100*Math.abs(x-y)/hi)+'% less','Per unit · A '+fmt(x)+' · B '+fmt(y)]}]
];
let selected=0;
const panes=modes.map(([name,hint,defs],i)=>{
 const tab=document.createElement('button');tab.textContent=name;tab.dataset.help=tab.title=hint;tab.onclick=()=>show(i);$('dailyTabs').append(tab);
 const panel=document.createElement('div'),p=document.createElement('p'),g=document.createElement('div');p.textContent=hint;g.className='matrix';panel.append(p,g);$('dailyForm').append(panel);
 const inputs=defs.map(([title,help,type])=>{const l=document.createElement('label'),x=document.createElement('input');l.textContent=title;x.type=type||'number';if(!type)x.step='any';x.dataset.help=x.title=help;x.oninput=calculate;l.append(x);g.append(l);return x});
 return {tab,panel,inputs}
});
function calculate(){
 const values=panes[selected].inputs.map(x=>x.valueAsNumber);let answer='—',note='Complete the fields above.';
 if(values.every(Number.isFinite))try{[answer,note]=modes[selected][6](values)}catch(e){note=e.message}
 if(selected===4&&answer==='—'){
  const parts=[];
  for(const i of [0,2])if(Number.isFinite(values[i])&&values[i]>=0&&values[i+1]>0&&Number.isFinite(values[i]/values[i+1]))parts.push((i?'B':'A')+' = '+fmt(values[i]/values[i+1]));
  if(parts.length===1)answer=parts[0];
 }
 $('dailyResult').textContent=answer;$('dailyNote').textContent=note
}
function show(i){selected=i;panes.forEach(({tab,panel},n)=>{panel.hidden=i!==n;tab.className='tab'+(i===n?' active':'');tab.setAttribute('aria-pressed',String(i===n))});$('dailyMath').textContent=modes[i][5];$('dailyLabel').textContent=modes[i][4];calculate()}
$('example22').onclick=()=>{panes[selected].inputs.forEach((x,j)=>x.value=modes[selected][3][j]);calculate()};
$('reset22').onclick=()=>{panes[selected].inputs.forEach(x=>x.value='');calculate()};
show(0)
})();
