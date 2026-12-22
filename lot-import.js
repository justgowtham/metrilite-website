(()=>{
const el=k=>document.getElementById(k),file=el('lotFile'),note=el('lotStatus');
el('useLot').onclick=()=>file.click();
file.onchange=async()=>{
 const f=file.files[0];file.value='';if(!f)return;
 try{
 const x=JSON.parse(await f.text()),day=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
 if(x.schema!=='metrilite.material.v1'||typeof x.id!=='string'||!x.id.trim()||!/^\d{4}-\d\d-\d\d$/.test(x.until)||new Date(x.until).toISOString().slice(0,10)!==x.until||x.until<day)throw Error('Choose a current single-lot export.');
 const ok=n=>Number.isFinite(n)&&n>0;
 if(el('stockVol')){
 if(x.kind!=='Stock'||![x.mass,x.purity,x.volume].every(ok)||x.purity>100)throw Error('Export a stock made by weighing a solid.');
 if(!confirm('Replace the stock mass, purity and final volume? Check remaining volume before preparing standards.'))return;
 for(const [k,v] of Object.entries({mass:x.mass,purity:x.purity,stockVol:x.volume}))el(k).value=v;
 el('mass').dispatchEvent(new Event('input',{bubbles:true}))
 }else{
 if(x.kind!=='CRM'||x.basis!=='mg/L'||!ok(x.value))throw Error('Select a certified reference solution in mg/L.');
 if(!confirm('Start a CRM recovery study? This resets current readings and limits.'))return;
 el('mode').value='crm';el('mode').onchange();el('unit').value='mg/L';el('ref').value=x.value;el('ref').dispatchEvent(new Event('input',{bubbles:true}))
 }
 note.textContent='Imported '+x.id+' · '+x.ref+'. Verify current availability. Calculator edits do not change the register.'
 }catch(e){note.textContent=e.message}
}
})();
