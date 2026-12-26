// G: two-sided Grubbs. Q: larger end gap, Dixon r10. C: upper variance, balanced groups.
function screen71(mode,text,alpha,comma){
 const [G,C,Q]=mlOutlierLimits[alpha],group=mode==='C';
 const lines=group?text.replace(/^([ \r\n]+)|([ \r\n]+)$/g,"").split(/\r?\n/):[text];
 if(group&&(lines.length<2||lines.length>30))throw Error('size');
 const rows=lines.map(line=>{
  if(group&&/(^|[;\t]) *([;\t]|$)/.test(line))throw Error('cells');
  return numericRows(line,comma)
 });
 const n=rows[0].length,k=rows.length;
 if(group?(n<2||n>30||rows.some(r=>r.length!==n)):(n<3||n>(mode==='G'?1000:10)))throw Error('size');
 let scores,limit,terms;
 if(group){
  const vars=rows.map(a=>summarize(a).variance),sum=vars.reduce((s,x)=>s+x,0);
  if(!Number.isFinite(sum)||sum===0)throw Error('spread');
  terms=[Math.max(...vars),sum];scores=vars.map(v=>v/sum);limit=C[k-2][n-2]
 }else{
  const a=rows[0],s=summarize(a);
  if(!(s.sd>0))throw Error('spread');
  if(mode==='G'){
   const b=a.map(x=>x-s.median),m=b.reduce((p,q)=>p+q,0)/n;
   terms=[Math.max(...b.map(x=>Math.abs(x-m))),s.sd];scores=b.map(x=>Math.abs(x-m)/s.sd);limit=G[n-3]
  }else{
   const b=[...a].sort((x,y)=>x-y);
   terms=[Math.max(b[1]-b[0],b[n-1]-b[n-2]),s.range];scores=a.map(x=>x===s.min?(b[1]-x)/s.range:x===s.max?(x-b[n-2])/s.range:0);limit=Q[n-3]
  }
 }
 const stat=Math.max(...scores),ties=scores.flatMap((x,i)=>Math.abs(x-stat)<1e-14?[i]:[]);
 if(!Number.isFinite(stat)||!Number.isFinite(limit))throw Error('invalid');
 const reject=stat-limit>Number.EPSILON*8*Math.max(1,limit);
 return {terms,stat,limit,n,k,reject,position:ties.map(i=>i+1),value:group?null:[...new Set(ties.map(i=>rows[0][i]))],rows}
}
if(typeof document!=='undefined')(()=>{
 const $=id=>document.getElementById(id),box=$('observations'),out=$('outcome71'),cache={G:'',Q:'',C:''};
 let mode='G';
 const desc={G:'One extreme reading',Q:'Largest end gap',C:'Largest group variance'};
 const size={G:'3 ≤ n ≤ 1000',Q:'3 ≤ n ≤ 10',C:'2 ≤ k ≤ 30 · 2 ≤ n ≤ 30'};
 const formulas={G:'G = max |xᵢ − x̄| / s',Q:'Q = max(x₂ − x₁, xₙ − xₙ₋₁) / (xₙ − x₁)   ·   x₁ ≤ … ≤ xₙ',C:'C = max(sᵢ²) / Σsᵢ²'};
 function line(t,v,cls=''){
  const div=document.createElement('div');div.className=cls;
  const a=document.createElement('span');a.textContent=t;div.append(a);
  if(v!=null){const b=document.createElement('bdi');b.dataset.local='';b.dir='ltr';b.textContent=v;div.append(b)}
  out.append(div)
 }
 function render(){
  out.replaceChildren();$('work71').textContent='';line(desc[mode],null,'result-label');
  $('formula71').textContent=formulas[mode];
  $('size71').textContent=size[mode];
  $('input71').textContent=mode==='C'?'One group per row, equal counts':'Paste one series';
  $('symbol71').textContent=mode;
  const hint=mode==='C'?'Paste equal numbers of replicates per row. Separate values with tabs. No empty cells.':'Paste readings in the same unit, separated by tabs, spaces or new lines. Omit headers.';
  box.dataset.help=hint;$('hint71').textContent=hint;
  box.setAttribute('aria-details','hint71');
  if(!box.value.trim()){line('Load example');return}
  try{
   const r=screen71(mode,box.value,$('alpha71').value,$('decimal71').value==='comma');
   const format=x=>Math.abs(r.stat-r.limit)<.001?String(x):String(+x.toFixed(3));
   line(r.reject?'Reject · investigate':'Keep',null,r.reject?'reject71':'keep71');
   const short=x=>String(+x.toPrecision(7));
   $('work71').textContent=mode+' ≈ '+r.terms.map(short).join(' / ')+' ≈ '+short(r.stat)+' '+(r.reject?'>':'≤')+' '+short(r.limit);
   if(Math.abs(r.stat-r.limit)<1e-6)$('work71').textContent=mode+' = '+r.terms.join(' / ')+' ≈ '+r.stat+' '+(r.reject?'>':'≤')+' '+r.limit;
   line(mode,format(r.stat));line('Critical value',format(r.limit));
   line('α',$('alpha71').value+'%');line('n',r.n);if(mode==='C')line('k',r.k);
   if(r.position.length<=4){
    line(mode==='C'?'Group':'Position',r.position.join(', '));
    if(r.value)line('Value',r.value.join(', '))
   }else line('Tied values',r.position.length);
   line('No data removed.')
  }catch(e){line(e.message==='size'?'Check sample size':e.message==='spread'?'Check variation':'Check input',size[mode],'reject71')}
 }
 for(const b of document.querySelectorAll('[data-test71]'))b.onclick=()=>{
  cache[mode]=box.value;mode=b.dataset.test71;
  for(const t of document.querySelectorAll('[data-test71]')){t.classList.toggle('active',b===t);t.setAttribute('aria-pressed',String(t===b))}
  box.value=cache[mode];render()
 };
 $('demo71').onclick=()=>{
  const center=({clinical:100,chemical:50,food:25,mechanical:500,products:200,manufacturing:300,petroleum:850,microbiology:30})[globalThis.MLSector?.id]||100;
  box.value=(mode==='C'?[[0,1,-1,0],[1,0,0,-1],[-8,9,-6,7],[0,1,1,-1]]:[[1,0,-2,2,0,-1,17]]).map(r=>r.map(x=>x+center).join('\t')).join('\n');render()
 };
 $('reset71').onclick=()=>{box.value='';render()};
 box.oninput=render;$('alpha71').onchange=render;$('decimal71').onchange=render;
 render()
})();
