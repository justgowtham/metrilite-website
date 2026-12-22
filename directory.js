(()=>{
 const query=document.getElementById("query"),sector=document.getElementById("sector");
 const scope=globalThis.MLSector;
 
 if(scope){
 const heading=document.querySelector('main h1');
 heading.innerHTML=scope.name.split(' & ').map((s,i)=>i?'<span class="gradient">'+s+'</span>':s).join(' &amp; ');
 query.placeholder='Search this sector';
 for(const item of document.querySelectorAll('.collection .home-card')){
 const file=item.getAttribute('href');
 if(!scope.allows(file)){item.remove();continue}
 const copy=scope.copy[file.split('.')[0]];
 if(copy){item.querySelector('h3').textContent=copy[0];item.querySelector('p').textContent=copy[1];item.dataset.tags=scope.search([['',file,'']])[0][2]}
 }
 for(const g of document.querySelectorAll('.collection'))if(!g.querySelector('.home-card'))g.remove();
 document.querySelector('#measure h2').textContent='Units & measurements';
 const quality=document.getElementById('quality'),audit=quality.cloneNode(false);
 audit.id='checklists';audit.innerHTML='<h2>Audit checklists & follow-up</h2><div class="toolcards"></div>';
 for(const a of quality.querySelectorAll('a[href*="audit.html"],a[href="dashboard.html"]'))audit.lastChild.append(a);
 quality.after(audit);
 }
 for(const card of document.querySelectorAll('.home-card'))card.dataset.english=card.textContent;
 const params=new URLSearchParams(location.search);
 sector.value=params.get("sector")||"";
 if(!sector.value)sector.value="";
 function filter(){
  const terms=query.value.toLowerCase().trim().split(/\s+/);
  let count=0;
  const guide=document.querySelector('a[href^="uncertainty.html"]');
  if(guide&&!scope)guide.href="uncertainty.html"+(sector.value?"?field="+encodeURIComponent(sector.value):"");
  for(const group of document.querySelectorAll(".collection")){
   let shown=0;
   for(const item of group.querySelectorAll(".home-card")){
    const sectors=item.dataset.sectors.split(" ");
    const text=(group.querySelector("h2").textContent+" "+item.textContent+" "+item.dataset.english+" "+item.dataset.tags).toLowerCase();
    item.hidden=!((scope||!sector.value||sectors.includes("all")||sectors.includes(sector.value))&&terms.every(t=>globalThis.mlMatch?mlMatch(text,t):text.includes(t)));
    if(!item.hidden)shown++;
   }
   group.hidden=!shown;count+=shown;
  }
  document.getElementById("count").textContent=count?count+(count===1?" tool":" tools")+(sector.value?" · "+sector.selectedOptions[0].textContent:""):"No matching tools. Try another term or reset the filters.";
 }
 query.oninput=filter;
 sector.onchange=()=>{const a=document.createElement('a');a.dataset.exit='';a.href='tools.html'+(sector.value?'?sector='+sector.value:'');document.body.append(a);a.click();a.remove()};
 window.addEventListener('pageshow',()=>{sector.value=scope?.id||'';filter()});
 document.getElementById("reset").onclick=()=>{query.value="";filter();query.focus()};
 filter();
})();
