(()=>{
 const query=document.getElementById("query"),sector=document.getElementById("sector");
 const params=new URLSearchParams(location.search);
 sector.value=params.get("sector")||"";
 if(!sector.value)sector.value="";
 function filter(){
  const terms=query.value.toLowerCase().trim().split(/\s+/);
  let count=0;
  const guide=document.querySelector('a[href^="uncertainty.html"]');
  if(guide)guide.href="uncertainty.html"+(sector.value?"?field="+encodeURIComponent(sector.value):"");
  for(const group of document.querySelectorAll(".collection")){
   let shown=0;
   for(const item of group.querySelectorAll(".home-card")){
    const sectors=item.dataset.sectors.split(" ");
    const text=(group.querySelector("h2").textContent+" "+item.textContent+" "+item.dataset.tags).toLowerCase();
    item.hidden=!((!sector.value||sectors.includes("all")||sectors.includes(sector.value))&&terms.every(t=>text.includes(t)));
    if(!item.hidden)shown++;
   }
   group.hidden=!shown;count+=shown;
  }
  document.getElementById("count").textContent=count?count+(count===1?" tool":" tools")+(sector.value?" · Suggested for "+sector.selectedOptions[0].textContent:""):"No matching tools. Try another term or reset the filters.";
 }
 query.oninput=sector.onchange=filter;
 document.getElementById("reset").onclick=()=>{query.value=sector.value="";filter();query.focus()};
 filter();
})();
