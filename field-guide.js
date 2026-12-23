const uncertaintyGuide=[
 ["Choose a field","Start with your measurement method","Use a component budget when you can model individual effects. Consider a performance-based estimate when representative validation and QC data cover the routine procedure.",["gum","test"],"either"],
 ["Medical & clinical","Clinical top-down evaluation","For routine quantitative tests, start with long-term internal QC at relevant concentrations and the uncertainty of calibrator values. Review significant bias and its correction. A GUM budget can combine separately justified, uncorrelated components in common units. The Nordtest environmental CRM workflow is not a clinical protocol.",["clinical","gum"],"clinical"],
 ["Calibration & metrology","GUM measurement model","For calibration of balances, thermometers, pressure gauges or dimensional standards, model the reference, corrections, repeatability, resolution, drift and environment. Check correlations and the applicable calibration procedure.",["gum","ilac"],"gum"],
 ["Mechanical & physical testing","Model the result equation","For force, torque or tensile measurements, propagate relevant input uncertainties using sensitivity coefficients. Check specimen preparation and test variability separately. When a standardized test has suitable interlaboratory precision and trueness data, consider ISO 21748.",["gum","iso","test"],"gum"],
 ["Commercial & consumer products","Choose by property tested","For dimensions, load or mass, start with a GUM model. For chemical content in textiles, cosmetics or toys, use representative matrix validation, QC and bias evidence or a component budget. Check product-specific test methods and regulatory decision rules separately.",["test","chem","gum"],"either"],
 ["Manufacturing & industrial QC","Separate measurement from production variation","Use a GUM budget for inspection instruments and dimensional measurements. For standardized tests, assess applicable collaborative-study data under ISO 21748. Product-to-product variation is not automatically measurement uncertainty.",["gum","iso"],"gum"],
 ["Water & environmental analysis","Validation and long-term QC","For routine water chemistry, consider ISO 11352:2025. Nordtest’s environmental approach can be useful with representative long-term precision and CRM data. Assess whether sampling belongs in the result. ISO 11352 and Nordtest are separate references.",["water","nord"],"nord"],
 ["Food & agriculture","Matrix-specific analytical evaluation","For residues or contaminants, use validation, recovery, bias and precision data representative of the matrix and concentration. Add uncovered sources separately. A component model is useful for explicit weighing and dilution steps. Check sector-specific requirements.",["chem","test"],"either"],
 ["Analytical chemistry & pharmaceuticals","Use analytical validation evidence","For assays, use an appropriate measurement model or representative performance data. Check sample preparation, reference purity, matrix effects, bias and precision. ICH Q2(R2) provides pharmaceutical validation context, not a complete uncertainty model.",["chem","ich","gum"],"either"]
];
const fieldRefs={
 clinical:["ISO/TS 20914:2019","https://www.iso.org/standard/69445.html"],
 gum:["JCGM 100:2008","https://doi.org/10.59161/JCGM100-2008E"],
 ilac:["ILAC P14:09/2020","https://ilac.org/latest_ilac_news/revised-ilac-p14-published/"],
 test:["ILAC G17:01/2021","https://ilac.org/latest_ilac_news/revised-ilac-g17-published/"],
 iso:["ISO 21748:2017","https://www.iso.org/standard/71615.html"],
 chem:["Eurachem/CITAC QUAM (2012)","https://eurachem.org/index.php/publications/guides/quam"],
 water:["ISO 11352:2025","https://www.iso.org/standard/86833.html"],
 nord:["Nordtest NT TR 537 ed. 4","https://www.nordtest.info/wp/wp-content/uploads/2017/11/NT_TR_537_edition4_English_Handbook_for_calculation_of_measurement_uncertainty_in_environmental_laboratories.pdf"],
 ich:["ICH Q2(R2)","https://database.ich.org/sites/default/files/ICH_Q2(R2)_Guideline_2023_1130.pdf"]
};

if(globalThis.MLSector?.id==='microbiology'){
fieldRefs.micro=['ISO 19036:2019','https://www.iso.org/standard/71899.html'];
uncertaintyGuide.push(['Microbiology testing','ISO 19036:2019','Quantitative food microbiology only.',['micro'],'either']);
}

if(globalThis.MLSector?.id==='petroleum'){
 fieldRefs.pet=['ISO 12185:2024','https://www.iso.org/standard/82592.html'];
 uncertaintyGuide.push(['Petroleum testing','Density','PET-D01 · 40 °C · kg/m³',['pet','gum'],'either']);
}
