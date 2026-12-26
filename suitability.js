(()=>{
const $=id=>document.getElementById(id), scope=globalThis.MLSector?.id
if(globalThis.MLSector&&!MLSector.pages.has('suitability'))return
const rsd=a=>{let mean=a.reduce((x,y)=>x+y,0)/a.length;return 100*Math.sqrt(a.reduce((s,x)=>s+(x-mean)**2,0)/(a.length-1))/Math.abs(mean)}
const tests={
 precision:['Precision','RSD = 100 × s / |x̄|',['x₁ … xₙ'],['100.4\n99.9\n100.1\n100.3\n100.2\n99.8'],rsd,'%'],
 resolution:['Resolution','Rₛ = 1.18 (t₂ − t₁) / (w½₁ + w½₂)',['t₁ (min)','t₂ (min)','w½₁ (min)','w½₂ (min)'],[3,3.45,.12,.15],(a,b,c,d)=>b>a?1.18*(b-a)/(c+d):NaN],
 plates:['Plate count','N = 5.54 (tᴿ / w½)²',['tᴿ (min)','w½ (min)'],[4.7,.15],(a,b)=>5.54*(a/b)**2],
 shape:['Symmetry','Aₛ = w₀.₀₅ / (2 f)',['w₀.₀₅ (min)','f (min)'],[.24,.11],(a,b)=>b<a?a/(2*b):NaN],
 retention:['Retention factor','k = (tᴿ − t₀) / t₀',['tᴿ (min)','t₀ (min)'],[4.7,1],(a,b)=>a>=b?(a-b)/b:NaN],
 selectivity:['Selectivity','α = (t₂ − t₀) / (t₁ − t₀)',['t₀ (min)','t₁ (min)','t₂ (min)'],[1,3,3.45],(a,b,c)=>c>b&&b>a?(c-a)/(b-a):NaN],
 sn:['S/N','S/N = 2H / hₚ₋ₚ',['H','hₚ₋ₚ'],[150,12],(a,b)=>2*a/b],
 rrt:['RRT','RRT = tᴿ / tᴿ,ref',['tᴿ (min)','tᴿ,ref (min)'],[4.9,4.7],(a,b)=>a/b],
 ratio:['Response ratio','100 × A / Aref',['A','Aref'],[98.3,100],(a,b)=>100*a/b,'%'],
 drift:['Drift','100 × (A₂ − A₁) / |A₁|',['A₁','A₂'],[102,101],(a,b)=>100*(b-a)/Math.abs(a),'%'],
 blank:['Carryover','100 × Ablank / Aref',['Ablank','Aref'],[.12,1200],(a,b)=>100*a/b,'%'],
 mass:['Δm','10⁶ × (mobs − mref) / mref',['m/z obs','m/z ref'],[250.0008,250],(a,b)=>1e6*(a-b)/b,'ppm'],
 power:['m/Δm','R = m / FWHM',['m/z','FWHM (m/z)'],[400,.02],(a,b)=>a/b],
 lambda:['Δλ','λobs − λref',['λobs (nm)','λref (nm)'],[280.2,280],(a,b)=>a-b,'nm'],
 wave:['Δν̃','ν̃obs − ν̃ref',['ν̃obs (cm⁻¹)','ν̃ref (cm⁻¹)'],[1600.6,1600],(a,b)=>a-b,'cm⁻¹'],
 absorb:['ΔA','Aobs − Aref',['Aobs','Aref'],[.498,.5],(a,b)=>a-b],
 rf:['Rf','Rf = d₁ / dfront',['d₁ (mm)','dfront (mm)'],[42,70],(a,b)=>a<=b?a/b:NaN],
 factor:['Factor','F = cactual / cnominal',['cactual (mol/L)','cnominal (mol/L)'],[.0997,.1],(a,b)=>a/b],
 bias:['Bias','100 × (x − xref) / |xref|',['x','xref'],[20.2,20],(a,b)=>100*(a-b)/Math.abs(b),'%']
}
const chrom='precision resolution plates shape retention selectivity sn rrt ratio drift blank',common='precision ratio drift blank bias'
const groups={'LC / UHPLC':[chrom,621],'GC':[chrom,621],IC:[chrom,1065],CE:['precision resolution plates sn ratio drift',1053],'TLC / HPTLC':['rf precision ratio',621],'LC–MS / GC–MS':['mass power '+common+' sn resolution',736],'UV–Vis':['lambda absorb '+common,857],'FTIR':['wave precision ratio drift',854],AAS:[common,852],'Titration':['factor precision bias drift',541]}
const docs={621:'M99380_80201_01',1065:'M897_01_01',1053:'M859_04_01',736:'M99525_02_01',857:'M3209_04_01',854:'M3208_04_01',852:'M6959_03_01',541:'M99300_02_01'}
const names=Object.keys(groups).filter(x=>!({petroleum:['CE','TLC / HPTLC'],clinical:['Titration','TLC / HPTLC'],manufacturing:['CE'],products:['CE']})[scope]?.includes(x))
let tech,key,fields
const saved=new Map()
function stash(){
 if(fields)saved.set(tech+'/'+key,[...fields.map(x=>x.value),$('lower').value,$('upper').value,$('demo').hidden])
}
function tabs(id,items,select,label){
 const box=$(id);box.replaceChildren()
 items.forEach((x,i)=>{const b=document.createElement('button');b.className='tab';b.textContent=label(x);b.title=id==='checks'?tests[x][1]:x+' · USP 〈'+groups[x][1]+'〉';box.append(b)
 b.onclick=()=>{for(const el of box.children){el.classList.toggle('active',el===b);el.setAttribute('aria-pressed',el===b)}select(x)}
 if(!i)b.click()})
}
function calc(){
 const [name,formula,labels,example,fn,unit]=tests[key]
 $('answer').textContent='—';$('decision').textContent='';$('decision').style.color=''
 const l=$('lower'),h=$('upper'),lo=l.valueAsNumber,hi=h.valueAsNumber
 try{
 $('answer').title='';if(fields.some(x=>x.validity.badInput)||l.validity.badInput||h.validity.badInput||lo>hi)throw Error()
 if(fields.some(x=>!x.value.trim()))return
 const v=key==='precision'?numericRows(fields[0].value):fields.map(x=>x.valueAsNumber)
 if(key==='precision'?v.length<2:!['absorb','drift','bias'].includes(key)&&v.some((x,j)=>x<0||(!x&&(j||!['rf','blank','ratio','sn'].includes(key)))))throw Error()
 const z=key==='precision'?fn(v):fn(...v)
 if(!Number.isFinite(z))throw Error()
 $('answer').textContent=(+z.toFixed(3)||(z?+z.toPrecision(3):0))+' '+(unit||'');$('answer').title=String(z)
 const fail=z<lo||z>hi,defined=l.value||h.value
 $('decision').textContent=!defined?'Use the limits in your approved method.':fail?'Outside limits':'Within limits'
 if(defined)$('decision').style.color=fail?'#da4954':'#079478'
 }catch{$('decision').textContent='Check inputs'}
}
function reset(example=false){
 fields.forEach((x,i)=>x.value=example?tests[key][3][i]:'');$('lower').value=$('upper').value='';$('demo').hidden=!example;calc()
}
function select(k){
 stash();key=k;const [name,formula,labels]=tests[k];$('formula').textContent=formula;$('metric').textContent=name;$('params').replaceChildren()
 fields=labels.map(t=>{const label=document.createElement('label'),x=document.createElement(k==='precision'?'textarea':'input')
 if(k!=='precision'){x.type='number';x.step='any'}else x.rows=5
 x.title=t+' · '+formula;x.dir='ltr';label.append(t,x);$('params').append(label);return x})
 const prev=saved.get(tech+'/'+key)
 if(!prev)reset()
 else{fields.forEach((x,i)=>x.value=prev[i]);$('lower').value=prev.at(-3);$('upper').value=prev.at(-2);$('demo').hidden=prev.at(-1);calc()}
}
$('example').onclick=()=>reset(true);$('clear').onclick=()=>reset()
document.querySelector('main').addEventListener('input',calc)
tabs('tech',names,x=>{
 stash();fields=null;tech=x;const [keys,ref]=groups[x]
 $('refs').innerHTML='<a target="_blank" rel="noopener" href="https://doi.usp.org/USPNF/USPNF_'+docs[ref]+'.html">USP 〈'+ref+'〉 ↗</a> · <a href="https://database.ich.org/sites/default/files/ICH_Q14_Guideline_2023_1116.pdf" target="_blank" rel="noopener">ICH Q14 ↗</a>'
 tabs('checks',keys.split(' '),select,k=>tests[k][0])
},x=>x)
})()
