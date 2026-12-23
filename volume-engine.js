// All piston nominal boundaries below are in µL, glass specifications in mL.
// Store the full-scale systematic and CV percentages. Evaluate at the selected setting.
const Volumes=(()=>{
const piston=(name,part,table,cap,min,limits)=>({name,iso:'ISO 8655-'+part+':2022',link:{2:68797,3:68798,4:68799,5:68800,9:75213}[part],table,cap,min,limits});
const glass=(name,iso,link,cap,table,rows,classes,scale=false,inside=false)=>({name,iso:'ISO '+iso,link,cap,table,rows,classes,scale,inside});
const devices={
 pip:piston('Micropipette · A / D1',2,1,100,1,[[3,2.5,2],[5,2.5,1.5],[10,1.2,.8],[50,1,.5],[5000,.8,.3],[20000,.6,.3]]),
 multi:piston('Multichannel · A / D1',2,2,200,2,[[2,8,8],[5,5,3],[10,2.4,1.6],[20,2,1],[50,2,.8],[2000,1.6,.6]]),
 d2:piston('Micropipette · D2',2,3,100,5,[[5,2.5,1.5],[10,2,1],[20,2,.8],[100,1.4,.6],[1000,1.2,.4]]),
 burette:glass('Burette','385:2005',23049,50,1,[[1,.006,.01,.01],[2,.01,.02,.01],[5,.01,.02,.01,.02],[10,.02,.05,.02],[10,.03,.05,.05],[25,.03,.05,.05],[25,.05,.10,.1],[50,.05,.1,.1],[100,.1,.2,.2]],['A','AS','B'],true),
 flask:glass('Volumetric flask · narrow neck','1042:1998',25484,100,1,[[1,.025],[2,.025],[5,.025],[10,.025],[20,.04],[25,.04],[50,.06],[100,.1],[200,.15],[250,.15],[500,.25],[1000,.4],[2000,.6]],['A','B'],false,true),
 wide:glass('Volumetric flask · wide neck','1042:1998',25484,25,2,[[5,.04],[10,.04],[20,.06],[25,.06],[50,.1],[1000,.6]],['A','B'],false,true),
 cyl:glass('Measuring cylinder · 1a / 1b','4788:2005',38679,100,1,[[5,.05,.1,.1],[10,.1,.2,.2],[25,.25,.5,.5],[50,.5,1,1],[100,.5,1,1],[250,1,2,2],[500,2.5,5,5],[1000,5,10,10],[2000,10,20,20]],['A','B'],true,true),
 squat:glass('Measuring cylinder · 2','4788:2005',38679,50,2,[[5,.1,.2,.5],[10,.15,.3,1],[25,.25,.5,1],[50,.5,1,1,2],[100,.5,1,2],[250,1,2,5],[500,2.5,5,10],[1000,5,10,20],[2000,10,20,50]],['B'],true,true),
 mark:glass('Single-volume pipette','648:2008',44142,10,1,[[.5,.005,.01],[1,.008,.015],[2,.01,.02],[5,.015,.03],[10,.02,.04],[20,.03,.06],[25,.03,.06],[50,.05,.1],[100,.08,.15]],['A','AS','B']),
 grad:glass('Graduated pipette','835:2007',41794,10,1,[[.1,.006,.01,.01],[.2,.006,.01,.01],[.5,.006,.01,.01],[1,.007,.01,.01,.1],[2,.01,.02,.02,.1],[5,.03,.05,.05,.1],[10,.05,.1,.1],[20,.1,.2,.1],[25,.1,.2,.1,.2]],['A','AS','B'],true),
 hand:piston('Piston burette · manual',3,2,10000,1,[[1000,.6,.1],[2000,.5,.1],[10000,.3,.1],[100000,.2,.1]]),
 motor:piston('Piston burette · motor',3,1,25000,1,[[1000,.6,.1],[2000,.5,.1],[5000,.3,.1],[25000,.2,.07],[50000,.2,.05],[100000,.2,.03]]),
 disp:piston('Dispenser · single stroke',5,1,5000,10,[[10,2,1],[20,2,.5],[50,1.5,.4],[100,1.5,.3],[200,1,.3],[500,1,.2],[200000,.6,.2]]),
 repeat:piston('Dispenser · multiple delivery',5,2,500,1,[[2,5,5],[3,2.5,3.5],[10,2,2.5],[20,1.5,2],[50,1,1.5],[200,1,1],[500,1,.6],[1000,1,.4],[2000,.8,.4],[5000,.6,.3],[25000,.5,.3],[200000,.5,.25]]),
 sample:piston('Dilutor · sample',4,1,100,5,[[5,3,2],[20,2,.8],[50,1.8,.4],[100,1.5,.2],[200,1,.2],[500,.8,.2],[1000,.6,.15]]),
 diluent:piston('Dilutor · diluent',4,2,5000,50,[[50,1.8,.6],[100,1.5,.5],[200,1,.4],[500,.8,.2],[2000,.6,.2],[100000,.6,.15]]),
 syringe:piston('Precision syringe · manual',9,2,100,.5,[[.5,10,20],[2000,5,10],[200000,4,8]])
};
const positive=n=>Number.isFinite(n)&&n>0;
const close=(a,b)=>Math.abs(a-b)<=1e-10*Math.max(Math.abs(a),Math.abs(b));
function factors(c){
 const {tw:t,ta:a,h,p,ref,gamma}=c;
 if(!(t>=0&&t<=40&&a>=15&&a<=27&&p>=600&&p<=1100&&h>=20&&h<=80&&[20,27].includes(ref)&&gamma>=0&&gamma<=1000))throw Error('Check the conditions');
 const water=999.974950*(1-(t-3.983035)**2*(t+301.797)/(522528.9*(t+69.34881)))+(-4.612+.106*t)*.001;
 const air=(.34848*p-.009*h*Math.exp(.061*a))/(a+273.15);
 const z=1000*(1-air/8000)/(water-air),thermal=1-gamma*1e-6*(t-ref);
 return {water,air,z,thermal}
}
function limits(d,c,x){
 if(!positive(c.nom)||!positive(x)||x>c.nom&&!close(x,c.nom))throw Error('Check the volume');
 if(d.rows){
 if(!d.scale&&!close(x,c.nom))throw Error('Check the volume');
 const f=c.unit==='mL'?1:1000;
 const row=d.rows.find(r=>close(r[0]*f,c.nom)&&(!d.scale||r.slice(3).some(s=>close(s*f,c.step))));
 if(!row||!d.classes.includes(c.grade)||d.scale&&!close(x/c.step,Math.round(x/c.step)))throw Error('Check the volume');
 return {mpe:f*(c.grade==='B'?(row[2]??2*row[1]):row[1]),cv:null}
 }
 const n=c.nom*(c.unit==='mL'?1000:1),r=d.limits.find(([max])=>n<=max||close(n,max));
 if(!r||n<d.min||x<c.nom*.1&&!close(x,c.nom*.1))throw Error('Check the volume');
 const pct=v=>Math.min(25,v*c.nom/x);
 return {mpe:x*pct(r[1])/100,cv:pct(r[2])}
}
function parse(raw,mode,comma,target){
 if(!raw.trim())throw Error('Paste readings');
 if(raw.length>250000)throw Error('Check the readings');
 const lines=raw.trim().split(/\r\n?|\n/).filter(s=>s.trim()).map(line=>{
 const s=line.trim();
 if(/\t[ ]*\t|;\s*;|^;|;$/.test(s)||(!comma&&/(^,|,$|,\s*,)/.test(s)))throw Error('Check the readings');
 return s.split(comma?/[;\s]+/:/[,;\s]+/).map(v=>{
 if(comma){if(v.includes('.'))throw Error('Check the readings');v=v.replace(',','.')}
 if(!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(v)||!Number.isFinite(+v))throw Error('Check the readings');
 return +v
 })
 });
 if(mode==='series')return lines.map(([x,...m])=>({x,pairs:m.map(v=>[0,v])}));
 let pairs;
 if(mode==='pair'){if(lines.some(r=>r.length!==2))throw Error('Check the readings');pairs=lines}
 else {const a=lines.flat();pairs=mode==='cumulative'?a.slice(1).map((v,i)=>[a[i],v]):a.map(v=>[0,v])}
 return [{x:target,pairs}]
}
function calculate(c){
 const d=devices[c.device],env=factors(c),rows=parse(c.raw,c.mode,c.comma,c.target);
 if(!Number.isFinite(c.evap)||c.evap<0||rows.length>100||rows.reduce((s,r)=>s+r.pairs.length,0)>2000)throw Error('Check the readings');
 if(rows.some((r,i)=>rows.slice(0,i).some(p=>close(r.x,p.x))))throw Error('Check the volume');
 const scale=(c.mass==='mg'?.001:1)*(c.unit==='mL'?1:1000);
 const results=rows.map(({x,pairs})=>{
 const {mpe,cv}=limits(d,c,x);
 if(pairs.length<2)throw Error('At least two readings');
 const records=pairs.map(([a,b],i)=>{
 const net=b-a+c.evap,v=net*scale*env.z*env.thermal;
 if(!positive(b-a)||!positive(v)||!Number.isFinite(v/x))throw Error('Check the readings');
 return [x,i+1,a,b,net,v,v-x]
 });
 const n=records.length,mean=records.reduce((s,r)=>s+r[5],0)/n;
 const sd=Math.sqrt(records.reduce((s,r)=>s+(r[5]-mean)**2,0)/(n-1));
 const error=mean-x,rel=100*error/x,rsd=100*sd/mean;
 if(![mean,sd,rel,rsd].every(Number.isFinite))throw Error('Check the readings');
 const bad=Math.abs(error)>mpe&&!close(Math.abs(error),mpe)||cv!==null&&rsd>cv&&!close(rsd,cv);
 return {x,n,mean,error,rel,sd,rsd,mpe,cv,records,status:bad?'Outside limits':!d.rows&&n<10?'Review':'Within limits'}
 });
 const errors=results.map(r=>r.error);
 const span=d.scale&&rows.length>1?Math.max(...errors)-Math.min(...errors):null;
 const fail=span!==null&&span>results[0].mpe&&!close(span,results[0].mpe);
 return {env,results,span,fail}
}
return {devices,calculate,factors,limits}
})();
