function mlNumbers(text){
 return text.replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)%16)).replace(/٫/g,'.').replace(/[؛،]/g,';').replace(/[\u061c\u200e\u200f]/g,'');
}
// Read the plain-text clipboard representation only. Preserve tabs in paired data.
function numericRows(text,comma=false,pairs=false,skip=false){
 let lines=mlNumbers(text).replace(/\r\n?/g,"\n").replace(/\u2212/g,"-").replace(/\u0007/g,"\t").split("\n");
 if(skip)lines.shift();
 const out=[];
 for(let i=0;i<lines.length;i++){
  const line=lines[i],at="Row "+(i+1+Number(skip));
  if(!line.trim()){
   if(pairs&&lines.slice(i+1).some(s=>s.trim()))throw Error(at+" is empty. Check the pair alignment.");
   continue;
  }
  const sep=comma?/[;\t]/:/[,;\t]/;
  const cells=line.split(sep);
  if(pairs&&cells.some(c=>!c.trim()))throw Error(at+" has an empty cell. Supply both x and y.");
  const tokens=cells.flatMap(c=>c.trim()?c.trim().split(/\s+/):[]);
  if(pairs&&tokens.length!==2)throw Error(at+" needs exactly two numbers.");
  const numbers=tokens.map((t,j)=>{
   const raw=comma?t.replace(",","."):t;
   const x=Number(raw);
   if(!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(raw)||!Number.isFinite(x)||(x===0&&/[1-9]/.test(raw.split(/e/i)[0])))throw Error(at+", value "+(j+1)+" is not a valid number. Check headers and decimal format.");
   return x;
  });
  if(pairs)out.push(numbers);else for(const n of numbers)out.push(n);
  if(out.length>10000)throw Error("Maximum 10,000 readings.");
 }
 if(!out.length)throw Error("Paste numeric readings to begin.");
 return out;
}
function setupReadings(id,paired=false,levels=()=>null){
 const input=document.getElementById(id),panel=document.getElementById("pasteOptions");
 const decimal=panel.querySelector("select"),skip=panel.querySelector("input"),status=panel.querySelector("output");
 const replace=()=>{input.value="";input.dispatchEvent(new Event("input",{bubbles:true}));input.focus()};
 panel.querySelector("button").onclick=replace;
 input.addEventListener("paste",e=>{
  const text=e.clipboardData?.getData("text/plain");
  if(!text)return;
  if(input.value===input.defaultValue||/[\n\t;,]|\d\s+[-+\d]/.test(text.trim())){
   e.preventDefault();input.value=text;input.dispatchEvent(new Event("input",{bubbles:true}));
  }
 });
 for(const opt of [decimal,skip])opt.addEventListener("change",()=>input.dispatchEvent(new Event("input",{bubbles:true})));
 return ()=>{
  status.textContent="";
  const comma=decimal.value==="comma";
  let values;
  const imported=levels();
  const lines=input.value.replace(/\r\n?/g,"\n").replace(/\n+$/,"").split("\n").slice(skip.checked?1:0);
  if(imported&&lines.length&&lines.every(line=>line.trim()&&!(/\s|;/.test(line.trim()))&&!line.includes("\t")&&(comma||!line.includes(",")))){
   if(lines.length!==imported.length)throw Error("Expected "+imported.length+" responses, one per imported level.");
   values=lines.map((line,i)=>[imported[i],numericRows(line,comma)[0]]);
  }else values=numericRows(input.value,comma,paired,skip.checked);
  const preview=values.slice(0,5).map(v=>paired?v.join(" → "):String(v)).join(" · ");
  status.textContent=values.length+(paired?" pairs":" readings")+"  |  "+preview+(values.length>5?" …":"");
  return values;
 };
}
function resetFormat(){
 const p=document.getElementById("pasteOptions");
 p.querySelector("select").value="dot";p.querySelector("input").checked=false;
}
