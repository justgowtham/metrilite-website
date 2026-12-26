(()=>{
 const el=id=>document.getElementById(id+'23'),info=document.getElementById('contactInfo'),status=t=>el('status').textContent=t;
 const send=el('send'),verify=el('verify'),site=el('challenge'),fields=['topic','page','text','reply'];
 let token='',widget=null,busy=false;
 const opts={credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'origin'};
 function reset(){token='';send.disabled=true;if(widget!==null)window.turnstile.reset(widget)}
 function clear(){el('topic').selectedIndex=0;for(const k of fields.slice(1))el(k).value='';status('');reset()}
 el('clear').onclick=clear;
 el('mail').onclick=()=>{
  const subject='Metrilite | '+el('topic').value;
  const body=[el('page').value.trim(),el('text').value.trim()].filter(Boolean).join('\r\n\r\n').replace(/\r?\n/g,'\r\n');
  location.href='mailto:info@metrilite.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
 };
 el('draft').onclick=()=>{
  const body=el('text').value.trim();
  if(!body)return status('Write a message first.');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([[el('topic').value,el('page').value.trim(),body].join('\n\n')],{type:'text/plain;charset=utf-8'}));
  a.download='Metrilite-feedback.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);status('Download requested. Your reply address is excluded. Nothing was sent.')
 };
 function valid(){
  if(!el('text').value.trim()){status('Write a message first.');el('text').focus();return false}
  return el('reply').reportValidity()
 }
 function enable(sitekey){
  el('live').hidden=false;
  info.textContent='Send feedback to Metrilite or keep a local draft. Verification loads Cloudflare Turnstile. Only Send feedback submits the fields below.';
  verify.onclick=()=>{
   if(!valid())return;
   if(widget!==null){reset();return}
   verify.disabled=true;status('Loading verification…');
   const script=document.createElement('script');
   script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
   script.referrerPolicy='no-referrer';
   const fail=()=>{verify.disabled=false;status('Verification unavailable. Retry or download a draft.')};
   script.onerror=fail;script.onload=()=>{
    try{widget=window.turnstile.render(site,{sitekey,action:'feedback',size:'flexible',
     callback:value=>{token=value;send.disabled=busy;status('Verified. Select Send feedback when ready.')},
     'expired-callback':()=>{token='';send.disabled=true;status('Verification expired. Verify again.')},
     'error-callback':()=>{token='';send.disabled=true;fail();return true}
    });verify.disabled=false;status('Complete the verification below.')}
    catch{fail()}
   };document.head.append(script)
  };
  send.onclick=async()=>{
   if(!token||busy||!valid())return;
   busy=true;send.disabled=true;
   const payload={topic:el('topic').value,page:el('page').value.trim(),message:el('text').value.trim(),email:el('reply').value.trim(),token};
   for(const k of [...fields,'clear','verify'])el(k).disabled=true;
   status('Submitting feedback…');let accepted=false,code=0;
   try{
    const r=await fetch('/api/contact',{...opts,method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(30000)});
    code=r.status;accepted=code===202&&(await r.json()).accepted===true
   }catch{}
   busy=false;for(const k of [...fields,'clear','verify'])el(k).disabled=false;
   if(accepted){window.turnstile.remove(widget);widget=null;clear();status('Thank you. Your feedback was accepted for delivery.')}
   else{reset();status(code===403?'Verification failed. Please verify again.':code===400?'Check your message and optional reply address.':'Delivery could not be confirmed. Your draft is still here.')}
  }
 }
 if(window.self===window.top&&['https://metrilite.com','https://www.metrilite.com'].includes(location.origin))
 fetch('/api/contact',opts).then(r=>r.json()).then(data=>{if(data.siteKey)enable(data.siteKey)}).catch(()=>{})
})();
