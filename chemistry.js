// Numeric results only. Each model uses the units shown in the form.
function chemistry(mode,x,basis="aqueous"){
 for(const [key,v] of Object.entries(x)){
 if(typeof v!=="number"||!Number.isFinite(v))throw Error("Complete all the numeric fields.");
 if(!["ph","pka"].includes(key)&&(v<0||(!v&&!["acn","meoh","buffer"].includes(key))))throw Error("Enter positive amounts. Solvent fractions and optional buffer may be zero.");
 }
 if(x.purity>100||x.assay>100||x.percent>100)throw Error("Percentage cannot exceed 100.");
 const p=x.purity/100,m=x.mw,V=x.ml/1000;
 let a;
 if(mode==="weighN")a={"Material to weigh (g)":x.normal*V*m/(x.z*p),"Target molarity (mol/L)":x.normal/x.z,"Equivalent mass (g/eq)":m/x.z};
 if(mode==="ratio"){
 const f=x.a/(x.a+x.b),g=x.b/(x.a+x.b);
 if(!(f>0&&g>0))throw Error("Check the ratio scale.");
 a={"Measure A (mL)":x.ml*f,"Measure B (mL)":x.ml*g,"A (%)":100*f,"B (%)":100*g};
 }
 if(mode==="molar")a={"Molarity (mol/L)":x.mass*p/m/V,"Amount (mmol)":x.mass*p/m*1000,"Active solute (g/L)":x.mass*p/V,"Mass/volume (%)":x.mass*p/V/10};
 if(mode==="weigh")a={"Material to weigh (g)":x.molar*V*m/p,"Pure solute (g)":x.molar*V*m,"Amount (mmol)":x.molar*V*1000};
 if(mode==="molal")a={"Molality (mol/kg)":x.mass*p/m*1000/x.solvent,"Amount (mmol)":x.mass*p/m*1000};
 if(mode==="normal"||mode==="inverse"){
 const M=mode==="normal"?x.molar:x.normal/x.z;
 a=mode==="normal"?{"Normality (eq/L)":M*x.z,"Molarity (mol/L)":M}:{"Molarity (mol/L)":M,"Normality (eq/L)":x.normal};
 a["Equivalent mass (g/eq)"]=m/x.z;a["Active solute (g/L)"]=M*m
 }
 if(mode==="acid"||mode==="acidN"){
 const stock=10*x.assay*x.density/m,target=mode==="acid"?x.molar:x.normal/x.z;
 if(target>stock)throw Error("The target exceeds stock strength. Check the assay, density and target.");
 a={"Stock aliquot (mL)":x.ml*(target/stock),"Stock molarity (mol/L)":stock,"Target molarity (mol/L)":target,"Final solution (mL)":x.ml};
 if(mode==="acidN")a["Stock normality (eq/L)"]=stock*x.z;
 }
 if(mode==="salt")a={"Salt to weigh (g)":x.mm*V*m/1000/p,"Amount (mmol)":x.mm*V,"Aqueous final volume (mL)":x.ml};
 if(mode==="pair"){
 const ratio=10**(x.ph-x.pka),ha=x.mm*V/(1+ratio),b=ha*ratio;
 const va=1000*ha/x.haStock,vb=1000*b/x.baseStock;
 if(va+vb>x.ml*(1+1e-12))throw Error("The two stock aliquots exceed the final volume. Use stronger stocks or a lower target concentration.");
 a={"Weak acid stock (mL)":va,"Conjugate base stock (mL)":vb,"Base / acid ratio":ratio,"Weak acid (mmol)":ha,"Conjugate base (mmol)":b,"Aqueous final volume (mL)":x.ml};
 }
 if(mode==="blend"){
 const aq=100-x.acn-x.meoh;
 if(aq<0)throw Error("Organic percentages must total 100% or less.");
 if(aq===0&&x.buffer>0)throw Error("An aqueous buffer needs a nonzero aqueous fraction.");
 const strength=basis==="final"&&aq>0?x.buffer*100/aq:x.buffer;
 a={"Aqueous phase (mL)":x.ml*aq/100,"Acetonitrile (mL)":x.ml*x.acn/100,"Methanol (mL)":x.ml*x.meoh/100,"Aqueous buffer (mM)":strength,"Nominal buffer in blend (mM)":strength*aq/100};
 }
 if(mode==="additive")a={"Liquid additive (mL)":x.percent*x.ml/100,"Liquid additive (µL)":10*x.percent*x.ml,"Final solution (mL)":x.ml};
 if(!a||!Object.values(a).every(Number.isFinite)||Object.values(a).some(v=>v<0))throw Error("Check the input scale.");
 return a;
}
