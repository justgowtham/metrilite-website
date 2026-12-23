const units={
 concentration:{title:"Concentration conversion",desc:"Mass fraction and mass concentration are separate measurement quantities. Cross-basis conversions require density.",items:[
 ["ppt (mass fraction)",1e-12,"fraction"],["ppb (mass fraction)",1e-9,"fraction"],["ppm (mass fraction)",1e-6,"fraction"],["% (mass fraction)",1e-2,"fraction"],["g/kg",1e-3,"fraction"],["mg/kg",1e-6,"fraction"],["µg/kg",1e-9,"fraction"],["ng/kg",1e-12,"fraction"],["mg/g",1e-3,"fraction"],["µg/g",1e-6,"fraction"],["ng/g",1e-9,"fraction"],["pg/g",1e-12,"fraction"],["g/L",1,"massvol"],["mg/L",1e-3,"massvol"],["µg/L",1e-6,"massvol"],["ng/L",1e-9,"massvol"],["mg/m³",1e-6,"massvol"],["µg/m³",1e-9,"massvol"],["ng/m³",1e-12,"massvol"]]},
 mass:{title:"Mass conversion",desc:"Mass units expressed in kilograms as the canonical base.",items:[["kg",1],["g",1e-3],["mg",1e-6],["µg",1e-9],["ng",1e-12],["pg",1e-15],["tonne (metric)",1000],["lb",0.45359237],["oz",0.028349523125]]},
 length:{title:"Length conversion",desc:"Length units expressed in metres as the canonical base.",items:[["km",1000],["m",1],["dm",.1],["cm",.01],["mm",.001],["µm",1e-6],["nm",1e-9],["pm",1e-12],["fm",1e-15],["in",.0254],["ft",.3048],["yd",.9144],["mile",1609.344]]},
 pressure:{title:"Pressure conversion",desc:"Pressure units expressed in pascals. Gauge and absolute pressure are not interchangeable without reference pressure.",items:[["Pa",1],["kPa",1e3],["MPa",1e6],["GPa",1e9],["bar",1e5],["mbar",100],["atm",101325],["torr",101325/760],["mmHg",133.322387415],["psi",6894.757293168]]},
 force:{title:"Force & torque conversion",desc:"Force and torque are different physical quantities; select units within the same group.",items:[["N",1,"force"],["kN",1000,"force"],["MN",1e6,"force"],["lbf",4.4482216152605,"force"],["kgf",9.80665,"force"],["N·m",1,"torque"],["kN·m",1000,"torque"],["N·mm",.001,"torque"],["lbf·ft",1.3558179483314,"torque"]]},
 volume:{title:"Volume conversion",desc:"Volume units expressed in cubic metres as the canonical base.",items:[["m³",1],["L",.001],["mL",1e-6],["µL",1e-9],["nL",1e-12],["cm³",1e-6],["mm³",1e-9],["US gal",0.003785411784],["US fl oz",2.95735295625e-5]]},
 clinical:{title:"Clinical chemistry conversion",desc:"Molar conversions are analyte-specific. Enter molecular weight; mEq/L additionally requires ionic valence.",items:[["mg/dL","massvol"],["g/L","massvol"],["µg/L","massvol"],["mmol/L","molar"],["µmol/L","molar"],["nmol/L","molar"],["mEq/L","equiv"]]}
};
const prefixes=[["quetta","Q","10³⁰"],["ronna","R","10²⁷"],["yotta","Y","10²⁴"],["zetta","Z","10²¹"],["exa","E","10¹⁸"],["peta","P","10¹⁵"],["tera","T","10¹²"],["giga","G","10⁹"],["mega","M","10⁶"],["kilo","k","10³"],["hecto","h","10²"],["deca","da","10¹"],["deci","d","10⁻¹"],["centi","c","10⁻²"],["milli","m","10⁻³"],["micro","µ","10⁻⁶"],["nano","n","10⁻⁹"],["pico","p","10⁻¹²"],["femto","f","10⁻¹⁵"],["atto","a","10⁻¹⁸"],["zepto","z","10⁻²¹"],["yocto","y","10⁻²⁴"],["ronto","r","10⁻²⁷"],["quecto","q","10⁻³⁰"]];
// Presentation only. Never parse a formatted result back into a calculation.
const resultFormatters = new Map();
function mlResult(input,group=false){
 const raw=Number(input);
 if(!Number.isFinite(raw))return "—";
 if(raw===0)return "0";
 // Count fractional places only. Keep whole numbers and up to four decimals.
 const decimal=String(raw);
 const [base,exp=0]=decimal.split('e');
 const places=(base.split('.')[1]||'').length-Number(exp);
 const nearest=Number(raw.toFixed(4));
 const noise=places>4 && nearest!==0 && Math.abs(raw-nearest)<=1e-12;
 const round=places>4&&!noise;
 // Avoid displaying a nonzero measurement as zero.
 const tiny=round && Math.abs(raw)<0.0005;
 const key=[round,tiny,group].join('/');
 if(!resultFormatters.has(key))resultFormatters.set(key,new Intl.NumberFormat('en-US',{
  minimumFractionDigits:round&&!tiny?3:0, maximumFractionDigits:round?3:4,
  notation:tiny?'scientific':'standard',useGrouping:group
 }));
 return resultFormatters.get(key).format(noise?nearest:decimal).replace('E','e')
}
function fmt(n){return mlResult(n)}
const massVolume=units.concentration.items.filter(u=>u[2]==="massvol");
function factor(list,key){
 const item=list.find(row=>row[0]===key);
 if(!item) throw Error("Choose a compatible unit.");
 return item[1];
}
function dilution(stock,stockUnit,target,targetUnit,volume,volumeUnit){
 if(![stock,target,volume].every(x=>Number.isFinite(x)&&x>0)) throw Error("Enter positive values in all three fields.");
 const c1=stock*factor(massVolume,stockUnit), c2=target*factor(massVolume,targetUnit);
 factor(units.volume.items,volumeUnit);
 if(c2>c1) throw Error("Target exceeds stock concentration. Dilution cannot increase concentration.");
 const aliquot=volume*(c2/c1), ratio=c1/c2;
 if(!(aliquot>0&&Number.isFinite(aliquot)&&ratio>=1&&Number.isFinite(ratio)))throw Error("Values exceed the supported range.");
 return {schema:"metrilite.dilution.v1",stock,stockUnit,target,targetUnit,volume,volumeUnit,aliquot,ratio};
}
