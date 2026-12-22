(()=>{
 const key='metrilite.counts.v1',page=location.pathname.split('/').pop().replace(/\.html$/,'')||'index';
 const allowed=["index", "tools", "guides", "percentage-guide", "concentration-guide", "uncertainty-guide", "everyday","water", "metrilite-unit-converter", "dilution", "chemistry", "mobile-phase", "standards", "statistics", "calibration", "limits", "validation", "type-a", "uncertainty", "quality", "proficiency"];
 const box=document.getElementById('countChoice'),status=document.getElementById('countInfo');
 const production=['https://www.metrilite.com','https://metrilite.com'].includes(location.origin)&&window.self===window.top;
 const privateMode=navigator.globalPrivacyControl===true||navigator.doNotTrack==='1';
 const opts={credentials:'omit',referrerPolicy:'origin',cache:'no-store',redirect:'error'};
 let consent=false;
 try{consent=localStorage.getItem(key)==='yes'}catch{}
 if(box){
  box.checked=consent;
  const update=()=>{status.textContent=box.checked?'Optional counts are enabled in this browser.':'Optional counts are off.'};
  box.onchange=()=>{try{if(box.checked)localStorage.setItem(key,'yes');else localStorage.removeItem(key);update()}catch{box.checked=false;status.textContent='Could not change local preferences. Check browser storage settings.'}};
  box.disabled=!consent;
  if(privateMode){box.disabled=!consent;status.textContent='Your browser privacy signal prevents counting.';}
  else if(production)fetch('/api/insights',opts).then(r=>r.json()).then(data=>{if(data.enabled===true){box.disabled=false;update()}}).catch(()=>{});
  return
 }
 if(!production||privateMode||!consent||!allowed.includes(page))return;
 function count(){
  if(document.visibilityState!=='visible')return;
  document.removeEventListener('visibilitychange',count);
  try{if(localStorage.getItem(key)!=='yes')return}catch{return}
  fetch('/api/insights',{...opts,method:'POST',headers:{'X-Metrilite-Page':page},keepalive:true}).catch(()=>{})
 }
 if(document.visibilityState==='visible')count();else document.addEventListener('visibilitychange',count)
})();
