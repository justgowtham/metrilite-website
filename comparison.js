// Regularized incomplete beta, evaluated on the smaller tail by symmetry.
function mlCompare72(mode,groups,ref,alpha){
 const fail=()=>{throw Error('invalid')};
 function lg(x){
  let a=.99999999999980993,z=x-1;
  [676.5203681218851,-1259.1392167224028,771.32342877765313,-176.61502916214059,12.507343278686905,-.13857109526572012,9.984369578019572e-6,1.5056327351493116e-7].forEach((c,i)=>a+=c/(z+i+1));
  return .9189385332046727+(z+.5)*Math.log(z+7.5)-(z+7.5)+Math.log(a)
 }
 function beta(x,a,b){
  if(x===0||x===1)return x;
  if(x>(a+1)/(a+b+2))return 1-beta(1-x,b,a);
  const safe=z=>Math.abs(z)<1e-290?1e-290:z;
  let c=1,d=1/safe(1-(a+b)*x/(a+1)),v=d;
  for(let i=1;i<=1000;i++){
   const j=2*i;
   let factor;
   for(const f of [i*(b-i)*x/((a+j-1)*(a+j)),-(a+i)*(a+b+i)*x/((a+j)*(a+j+1))]){
    d=1/safe(1+f*d);c=safe(1+f/c);factor=d*c;v*=factor
   }
   if(Math.abs(factor-1)<2e-14)return Math.exp(lg(a+b)-lg(a)-lg(b)+a*Math.log(x)+b*Math.log1p(-x))*v/a
  }
  fail()
 }
 function tail(t,df){return beta(df/(df+t*t),df/2,.5)}
 const sum=a=>a.reduce((s,x)=>s+x,0);
 const k=groups.length,N=sum(groups.map(g=>g.length));
 if(![.05,.01].includes(alpha)||N>10000||groups.some(g=>g.length<2)||k>30||k<(mode==='anova'?3:mode==='one'?1:2))fail();
 const raw=groups.map(summarize),center=groups[0][0],data=groups.map(g=>g.map(v=>v-center));
 const stats=data.map(summarize),[a,b]=stats;
 let effect,stat,df,p,ci,se,ss;
 if(mode==='anova'||mode==='variance'){
  if(stats.some(r=>!(r.variance>0)))fail();
  if(mode==='anova'){
   const m=sum(stats.map(s=>s.mean*s.n))/N;
   ss=[sum(stats.map(s=>s.n*(s.mean-m)**2)),sum(stats.map(s=>s.variance*(s.n-1)))];
   df=[k-1,N-k];stat=(ss[0]/df[0])/(ss[1]/df[1])
  }else{
   df=[a.n-1,b.n-1];stat=a.variance/b.variance
  }
  const [u,v]=df;
  const upper=beta(1/(1+stat*(u/v)),v/2,u/2);
  p=mode==='anova'?upper:Math.min(1,2*Math.min(upper,beta(1/(1+(v/u)/stat),u/2,v/2)));
 }else{
  if(mode==='paired'||mode==='one'){
   if(mode==='paired'&&a.n!==b.n)fail();
   const dif=summarize(groups[0].map((x,i)=>x-(mode==='one'?ref:groups[1][i])));
   effect=dif.mean;df=dif.n-1;se=dif.se;
  }else{
   effect=a.mean-b.mean;
   const x=a.variance/a.n,y=b.variance/b.n;
   if(mode==='pooled'){
    df=N-2;se=Math.sqrt(((a.n-1)*a.variance+(b.n-1)*b.variance)/df*(1/a.n+1/b.n))
   }else{
    se=Math.sqrt(x+y);df=1/((x/(x+y))**2/(a.n-1)+(y/(x+y))**2/(b.n-1))
   }
  }
  if(!(se>0))fail();
  stat=effect/se;p=tail(stat,df);
  let l=0,h=100;for(let i=0;i<60;i++){const m=(l+h)/2;if(tail(m,df)>alpha)l=m;else h=m}
  ci=[effect-h*se,effect+h*se]
 }
 if(![stat,p,df,ci||[],ss||[]].flat().every(Number.isFinite)||p<0||p>1)fail();
 return {raw,effect,stat,df,p,ci,se,ss,reject:p<alpha}
}
// Interface
(()=>{
 const $=id=>document.getElementById(id),A=$('obsA'),B=$('obsB'),R=$('reference72'),output=$('outcome72');
 const titles=['One sample','Paired','Welch','Pooled','F','ANOVA'],modes=['one','paired','welch','pooled','variance','anova'];
 const saved={},ids=m=>['welch','pooled','variance'].includes(m)?'ind':m;
 let mode='welch';
 const formula={
 one:'Δ = x̄ − μ₀    ·    SE = s / √n',
 paired:'dᵢ = Aᵢ − Bᵢ    ·    Δ = d̄    ·    SE = sᵈ / √n',
 welch:'Δ = x̄ᴬ − x̄ᴮ    ·    SE = √(s²ᴬ/nᴬ + s²ᴮ/nᴮ)',
 pooled:'Δ = x̄ᴬ − x̄ᴮ    ·    s²ₚ = [(nᴬ − 1)s²ᴬ + (nᴮ − 1)s²ᴮ] / (nᴬ + nᴮ − 2)    ·    SE = sₚ √(1/nᴬ + 1/nᴮ)',
 variance:'F = s²ᴬ / s²ᴮ    ·    df = (nᴬ − 1, nᴮ − 1)',
 anova:'F = [Σ nᵢ(x̄ᵢ − x̄)² / (k − 1)] / [Σ(nᵢ − 1)sᵢ² / (N − k)]'};
 const fmt=x=>String(+x.toFixed(3)||(x?+x.toPrecision(3):0));
 function row(t,v,cls=''){
  const div=document.createElement('div'),a=document.createElement('span');a.textContent=t;div.append(a);div.className=cls;
  if(v!=null){const b=document.createElement('bdi');b.dir='ltr';b.dataset.local='';b.textContent=v;div.append(b)}
  output.append(div)
 }
 function render(){
  const i=modes.indexOf(mode),alpha=Number($('level72').value)/100,comma=$('dec72').value==='comma',ind=ids(mode)==='ind';
  const help=document.querySelector('[data-mode72="'+mode+'"]').dataset.help;
  $('desc72').textContent=help;A.dataset.help=ind||i===0?B.dataset.help:help;
  $('label72').textContent=mode==='paired'?'A ↔ B':mode==='anova'?'3 ≤ k ≤ 30':'A';
  $('fieldB').hidden=!ind;$('fieldRef').hidden=i!==0;
  $('formula72').textContent=formula[mode]+(i<4?'    ·    t = Δ / SE    ·    CI = Δ ± t* × SE':'');
  $('work72').textContent='';$('rows72').replaceChildren();output.replaceChildren();
  row(i===5?'Upper tail':'Two-sided','α = '+alpha,'result-label');
  if(!A.value.trim()||ind&&!B.value.trim()||i===0&&!R.value.trim()){row('Load example');return}
  try{
   const parse=s=>numericRows(s,comma);let groups,ref=0;
   if(i===1){
    const pairs=numericRows(A.value,comma,true);groups=[pairs.map(p=>p[0]),pairs.map(p=>p[1])];
   }else if(i===5){
    const lines=A.value.trim().split(/\r?\n/);
    if(lines.length>30)throw Error();groups=lines.map(parse)
   }else{
    groups=[parse(A.value)];if(ind)groups.push(parse(B.value));
    if(i===0){const a=parse(R.value);if(a.length!==1)throw Error();ref=a[0]}
   }
   const r=mlCompare72(mode,groups,ref,alpha);
   row(r.reject?(i===5?'At least one mean differs.':i===4?'Variances differ.':'A difference was detected.'):'No significant difference detected. This does not establish equivalence.',null,'verdict72');
   const sig=Math.abs(r.p-alpha)<.001?String(r.p):r.p<.001?'< 0.001':fmt(r.p);
   row('p',sig);row(i<4?'t':'F',fmt(r.stat));row('df',[r.df].flat().map(fmt).join(', '));
   if(r.ci){
    row('Mean difference',fmt(r.effect));row('Confidence interval',(100-100*alpha)+'%  ['+r.ci.map(fmt).join(', ')+']');
    $('work72').textContent='t ≈ '+fmt(r.effect)+' / '+fmt(r.se)+' ≈ '+fmt(r.stat)
   }else $('work72').textContent='F ≈ '+(r.ss?r.ss.map((v,j)=>fmt(v/r.df[j])):r.raw.map(s=>fmt(s.variance))).join(' / ')+' ≈ '+fmt(r.stat);
   r.raw.forEach((s,j)=>{
    const tr=document.createElement('tr');
    for(const x of [i===5?j+1:j?'B':'A',s.n,fmt(s.mean),fmt(s.sd)]){const td=document.createElement('td');td.textContent=x;tr.append(td)}
    $('rows72').append(tr)
   })
  }catch{row('Check the numbers, sample sizes and variation.',null,'reject71')}
 }
 document.querySelectorAll('[data-mode72]').forEach(b=>b.onclick=()=>{
  saved[ids(mode)]=[A.value,B.value,R.value];mode=b.dataset.mode72;
  [A.value,B.value,R.value]=saved[ids(mode)]||['','',''];
  document.querySelectorAll('[data-mode72]').forEach(t=>{t.classList.toggle('active',t===b);t.setAttribute('aria-pressed',String(t===b))});render()
 });
 $('demo72').onclick=()=>{
  const c=({clinical:100,chemical:50,food:25,mechanical:500,products:200,manufacturing:300,petroleum:850,microbiology:30})[globalThis.MLSector?.id]||100;
  const a=[1,3,0,2,4,2].map(v=>v+c),b=[0,-2,-1,1,0,-1].map(v=>v+c);
  A.value=mode==='paired'?a.map((v,j)=>v+'\t'+b[j]).join('\n'):mode==='anova'?[a,b,a.map(v=>v+4)].map(g=>g.join('\t')).join('\n'):a.join('\t');
  B.value=b.join('\t');R.value=c;render()
 };
 $('clear72').onclick=()=>{A.value=B.value=R.value='';render()};
 for(const el of [A,B,R])el.oninput=render;
 $('level72').onchange=$('dec72').onchange=render;render()
})();
