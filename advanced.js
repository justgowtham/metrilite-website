const advanced77=(()=>{const labels={"en": ["Advanced monitoring", "Investigate", "Warning", "Reference value", "Decision threshold", "Weight of newest result", "Limit multiplier", "Repeats per run at one level", "Lower specification", "Upper specification", "Allowable total error", "Bias", "Check entries", "Stable normal process only. Use the process mean and within-process SD.", "Use one level and complete runs. Select applicable rules in your QC plan.", "No signal", "Formulas and references", "Use the same concentration level for all percentages.", "First signal", "Load example", "Small persistent shifts accumulate. A crossing of h calls for review.", "Smaller λ smooths more noise. Investigate points outside the dashed limits.", "Example"], "ar": ["المراقبة المتقدمة", "يتطلب التحقيق", "تحذير", "القيمة المرجعية", "عتبة القرار", "وزن أحدث نتيجة", "معامل الحدود", "التكرارات في كل تشغيل لمستوى واحد", "حد المواصفة الأدنى", "حد المواصفة الأعلى", "الخطأ الكلي المسموح", "الانحياز", "تحقق من المدخلات", "لعملية مستقرة ذات توزيع طبيعي فقط. استخدم متوسط العملية والانحراف المعياري داخلها.", "استخدم مستوى واحدًا وتشغيلات مكتملة. اختر القواعد المناسبة في خطة ضبط الجودة.", "لا توجد إشارة", "الصيغ والمراجع", "استخدم مستوى التركيز نفسه لجميع النسب المئوية.", "أول إشارة", "تحميل مثال", "تتراكم الانحرافات الصغيرة المستمرة. تجاوز h يستدعي المراجعة.", "تقل تقلبات المنحنى مع خفض λ. تحقق من النقاط خارج الحدود المتقطعة.", "مثال"], "nl": ["Geavanceerde bewaking", "Onderzoeken", "Waarschuwing", "Referentiewaarde", "Beslisgrens", "Gewicht van de nieuwste uitkomst", "Grensfactor", "Herhalingen per serie op één niveau", "Onderste specificatiegrens", "Bovenste specificatiegrens", "Toegestane totale fout", "Systematische afwijking", "Controleer de invoer", "Alleen bij een stabiel normaal verdeeld proces. Gebruik het procesgemiddelde en de SD binnen het proces.", "Gebruik één niveau en volledige series. Kies de regels volgens uw kwaliteitsplan.", "Geen signaal", "Formules en bronnen", "Gebruik hetzelfde concentratieniveau voor alle percentages.", "Eerste signaal", "Voorbeeld laden", "Kleine aanhoudende verschuivingen tellen op. Onderzoek een overschrijding van h.", "Een kleinere λ dempt meer ruis. Onderzoek punten buiten de stippellijnen.", "Voorbeeld"], "es": ["Control avanzado", "Investigar", "Advertencia", "Valor de referencia", "Umbral de decisión", "Peso del último resultado", "Multiplicador del límite", "Réplicas por serie a un nivel", "Límite inferior de especificación", "Límite superior de especificación", "Error total permitido", "Sesgo", "Revise los datos", "Solo procesos estables con distribución normal. Use la media y la desviación estándar interna del proceso.", "Use un nivel y series completas. Elija las reglas según el plan de control.", "Sin señal", "Fórmulas y referencias", "Use el mismo nivel de concentración para todos los porcentajes.", "Primera señal", "Cargar ejemplo", "Los cambios pequeños y persistentes se acumulan. Revise si se supera h.", "Una λ menor reduce el ruido. Investigue los puntos fuera de las líneas discontinuas.", "Ejemplo"], "fr": ["Surveillance avancée", "Examiner", "Avertissement", "Valeur de référence", "Seuil de décision", "Poids du dernier résultat", "Multiplicateur de limite", "Répétitions par série à un seul niveau", "Limite inférieure de spécification", "Limite supérieure de spécification", "Erreur totale admissible", "Biais", "Vérifiez les données", "Procédé stable de distribution normale uniquement. Utilisez la moyenne et l’écart-type interne du procédé.", "Utilisez un niveau et des séries complètes. Choisissez les règles selon le plan de contrôle.", "Aucun signal", "Formules et références", "Utilisez le même niveau de concentration pour tous les pourcentages.", "Premier signal", "Charger un exemple", "Les petits décalages persistants s’accumulent. Examinez tout dépassement de h.", "Un λ plus faible atténue le bruit. Examinez les points au-delà des lignes en pointillés.", "Exemple"], "de": ["Erweiterte Überwachung", "Untersuchen", "Warnung", "Referenzwert", "Entscheidungsgrenze", "Gewicht des neuesten Ergebnisses", "Grenzfaktor", "Wiederholungen je Serie auf einer Stufe", "Untere Spezifikationsgrenze", "Obere Spezifikationsgrenze", "Zulässiger Gesamtfehler", "Systematische Abweichung", "Eingaben prüfen", "Nur für stabile normalverteilte Prozesse. Prozessmittelwert und interne Standardabweichung verwenden.", "Eine Stufe und vollständige Serien verwenden. Regeln gemäß Kontrollplan auswählen.", "Kein Signal", "Formeln und Quellen", "Für alle Prozentwerte dieselbe Konzentrationsstufe verwenden.", "Erstes Signal", "Beispiel laden", "Kleine dauerhafte Verschiebungen summieren sich. Überschreitungen von h prüfen.", "Ein kleineres λ glättet stärker. Punkte außerhalb der gestrichelten Grenzen prüfen.", "Beispiel"], "it": ["Monitoraggio avanzato", "Indagare", "Avviso", "Valore di riferimento", "Soglia decisionale", "Peso del risultato più recente", "Moltiplicatore del limite", "Repliche per serie a un livello", "Limite inferiore di specifica", "Limite superiore di specifica", "Errore totale ammissibile", "Scostamento sistematico", "Verificare i dati", "Solo processi stabili con distribuzione normale. Usare media e deviazione standard interna del processo.", "Usare un livello e serie complete. Scegliere le regole secondo il piano di controllo.", "Nessun segnale", "Formule e riferimenti", "Usare lo stesso livello di concentrazione per tutte le percentuali.", "Primo segnale", "Carica esempio", "I piccoli scostamenti persistenti si sommano. Verificare i superamenti di h.", "Una λ minore attenua il rumore. Verificare i punti oltre le linee tratteggiate.", "Esempio"], "pt-BR": ["Monitoramento avançado", "Investigar", "Alerta", "Valor de referência", "Limiar de decisão", "Peso do resultado mais recente", "Multiplicador do limite", "Réplicas por corrida em um nível", "Limite inferior de especificação", "Limite superior de especificação", "Erro total permitido", "Viés", "Confira os dados", "Somente processos estáveis com distribuição normal. Use a média e o desvio padrão interno do processo.", "Use um nível e corridas completas. Selecione as regras conforme o plano de controle.", "Sem sinal", "Fórmulas e referências", "Use o mesmo nível de concentração para todas as porcentagens.", "Primeiro sinal", "Carregar exemplo", "Pequenos desvios persistentes se acumulam. Investigue se o valor superar h.", "Um λ menor reduz o ruído. Investigue pontos fora dos limites tracejados.", "Exemplo"], "pl": ["Monitorowanie zaawansowane", "Zbadaj", "Ostrzeżenie", "Wartość odniesienia", "Próg decyzyjny", "Waga najnowszego wyniku", "Mnożnik granicy", "Powtórzenia w serii na jednym poziomie", "Dolna granica specyfikacji", "Górna granica specyfikacji", "Dopuszczalny błąd całkowity", "Obciążenie", "Sprawdź dane", "Tylko stabilny proces o rozkładzie normalnym. Użyj średniej i odchylenia standardowego wewnątrz procesu.", "Użyj jednego poziomu i pełnych serii. Wybierz reguły zgodnie z planem kontroli.", "Brak sygnału", "Wzory i źródła", "Użyj tego samego poziomu stężenia dla wszystkich wartości procentowych.", "Pierwszy sygnał", "Wczytaj przykład", "Małe trwałe przesunięcia sumują się. Zbadaj przekroczenie h.", "Mniejsze λ silniej wygładza szum. Zbadaj punkty poza przerywanymi liniami.", "Przykład"], "zh-Hans": ["高级监控", "需调查", "警告", "参考值", "决策阈值", "最新结果的权重", "限值倍数", "同一水平每批重复次数", "规格下限", "规格上限", "允许总误差", "偏倚", "请检查输入", "仅适用于稳定且呈正态分布的过程。请使用过程均值和过程内标准差。", "使用同一水平的完整批次。按质控计划选择适用规则。", "无信号", "公式与参考资料", "所有百分比应采用相同浓度水平。", "首次信号", "加载示例", "持续的小偏移会累积。超过 h 时请复核。", "λ 越小，平滑作用越强。请调查虚线范围外的点。", "示例"], "hi": ["उन्नत निगरानी", "जाँच करें", "चेतावनी", "संदर्भ मान", "निर्णय सीमा", "नवीनतम परिणाम का भार", "सीमा गुणक", "एक स्तर पर प्रति रन दोहराव", "निचली विनिर्देश सीमा", "ऊपरी विनिर्देश सीमा", "अनुमत कुल त्रुटि", "पूर्वाग्रह (बायस)", "प्रविष्टियाँ जाँचें", "केवल स्थिर, सामान्य वितरण वाली प्रक्रिया के लिए। प्रक्रिया का माध्य और आंतरिक मानक विचलन लें।", "एक स्तर और पूरे रन लें। गुणवत्ता योजना के अनुसार नियम चुनें।", "कोई संकेत नहीं", "सूत्र और संदर्भ", "सभी प्रतिशतों के लिए एक ही सांद्रता स्तर लें।", "पहला संकेत", "उदाहरण भरें", "छोटे लगातार विचलन जुड़ते जाते हैं। h पार होने पर जाँच करें।", "छोटा λ उतार-चढ़ाव कम करता है। टूटी रेखाओं के बाहर के बिंदु जाँचें।", "उदाहरण"], "te": ["అధునాతన పర్యవేక్షణ", "పరిశీలించండి", "హెచ్చరిక", "సూచన విలువ", "నిర్ణయ పరిమితి", "తాజా ఫలితానికి వెయిటేజ్", "పరిమితి గుణకం", "ఒకే స్థాయిలో ప్రతి రన్‌కు పునరావృతాలు", "దిగువ నిర్దేశిత పరిమితి", "ఎగువ నిర్దేశిత పరిమితి", "అనుమతించిన మొత్తం దోషం", "క్రమబద్ధ విచలనం", "విలువలను తనిఖీ చేయండి", "స్థిరమైన సాధారణ పంపిణీ గల ప్రక్రియకు మాత్రమే. ప్రక్రియ సగటు, అంతర్గత ప్రామాణిక విచలనం వాడండి.", "ఒకే స్థాయిలో పూర్తి రన్‌లు వాడండి. నాణ్యత ప్రణాళిక ప్రకారం నియమాలు ఎంచుకోండి.", "సంకేతం లేదు", "సూత్రాలు, సూచనలు", "అన్ని శాతాలకు ఒకే గాఢత స్థాయిని వాడండి.", "మొదటి సంకేతం", "ఉదాహరణ చూపు", "నిరంతర చిన్న మార్పులు పేరుకుపోతాయి. h దాటితే పరిశీలించండి.", "λ తగ్గిస్తే హెచ్చుతగ్గులు తగ్గుతాయి. చుక్కల గీతల వెలుపలి బిందువులను పరిశీలించండి.", "ఉదాహరణ"], "ta": ["மேம்பட்ட கண்காணிப்பு", "ஆராயவும்", "எச்சரிக்கை", "குறிப்பு மதிப்பு", "முடிவு வரம்பு", "சமீபத்திய முடிவின் எடை", "வரம்புப் பெருக்கி", "ஒரே நிலையில் ஒரு சுற்றுக்கான மறுஅளவீடுகள்", "கீழ் விவரக்குறிப்பு வரம்பு", "மேல் விவரக்குறிப்பு வரம்பு", "அனுமதிக்கப்பட்ட மொத்தப் பிழை", "முறையான விலகல்", "உள்ளீடுகளைச் சரிபார்க்கவும்", "நிலையான இயல்நிலைப் பரவல் கொண்ட செயல்முறைக்கு மட்டும். செயல்முறை சராசரியையும் உள் நியம விலகலையும் பயன்படுத்தவும்.", "ஒரே நிலையிலும் முழுச் சுற்றுகளிலும் அளவிடவும். தரத் திட்டத்தின்படி விதிகளைத் தேர்ந்தெடுக்கவும்.", "சமிக்ஞை இல்லை", "சூத்திரங்களும் மேற்கோள்களும்", "அனைத்து சதவீதங்களுக்கும் ஒரே செறிவு நிலையைப் பயன்படுத்தவும்.", "முதல் சமிக்ஞை", "எடுத்துக்காட்டு", "தொடர்ச்சியான சிறு விலகல்கள் சேரும். h கடந்தால் ஆராயவும்.", "சிறிய λ ஏற்ற இறக்கங்களைக் குறைக்கும். இடைக்கோடுகளுக்கு வெளியே உள்ள புள்ளிகளை ஆராயவும்.", "எடுத்துக்காட்டு"], "ml": ["വിപുലമായ നിരീക്ഷണം", "പരിശോധിക്കുക", "മുന്നറിയിപ്പ്", "സൂചനാ മൂല്യം", "തീരുമാന പരിധി", "ഏറ്റവും പുതിയ ഫലത്തിന്റെ ഭാരം", "പരിധി ഗുണകം", "ഒരേ നിലയിൽ ഓരോ റണ്ണിലെയും ആവർത്തനങ്ങൾ", "താഴത്തെ നിർദിഷ്ട പരിധി", "മുകളിലെ നിർദിഷ്ട പരിധി", "അനുവദനീയമായ ആകെ പിശക്", "ക്രമാനുഗത വ്യതിയാനം", "വിവരങ്ങൾ പരിശോധിക്കുക", "സ്ഥിരവും സാധാരണ വിതരണമുള്ളതുമായ പ്രക്രിയയ്ക്ക് മാത്രം. പ്രക്രിയയുടെ ശരാശരിയും ആന്തരിക സ്റ്റാൻഡേർഡ് ഡീവിയേഷനും ഉപയോഗിക്കുക.", "ഒരേ നിലയും പൂർണ്ണ റണ്ണുകളും ഉപയോഗിക്കുക. ഗുണനിലവാര പദ്ധതി അനുസരിച്ച് നിയമങ്ങൾ തിരഞ്ഞെടുക്കുക.", "സൂചനയില്ല", "സൂത്രങ്ങളും അവലംബങ്ങളും", "എല്ലാ ശതമാനങ്ങൾക്കും ഒരേ സാന്ദ്രത നില ഉപയോഗിക്കുക.", "ആദ്യ സൂചന", "ഉദാഹരണം കാണിക്കുക", "തുടർച്ചയായ ചെറിയ വ്യതിയാനങ്ങൾ കൂടിച്ചേരും. h കടന്നാൽ പരിശോധിക്കുക.", "λ കുറച്ചാൽ ഏറ്റക്കുറച്ചിലുകൾ കുറയും. ഇടവിട്ട വരകൾക്ക് പുറത്തുള്ള ബിന്ദുക്കൾ പരിശോധിക്കുക.", "ഉദാഹരണം"]};
const box=document.querySelector('#adv77'),work=box.querySelector('div'),tabs=['CUSUM','EWMA','Westgard','Cp · Cpk','σ · TEa'],sets=[[3,4],[5,6],[7],[8,9],[10,11,20]],symbols={3:'k ≥ 0',4:'h > 0',5:'0 < λ ≤ 1',6:'L > 0',7:'N ≥ 1',8:'LSL',9:'USL',10:'TEa %',11:'Bias %',20:'CV % > 0'}
const initial={3:0.5,4:5,5:0.2,6:3,7:1},fmt=x=>x===0?'0':Math.abs(x)<.001?x.toExponential(3):String(+x.toFixed(3))
let data,mode=0,v={...initial},L
const formulas=['zᵢ = (xᵢ − μ)/SD · C₀⁺ = C₀⁻ = 0<br>Cᵢ⁺ = max(0, Cᵢ₋₁⁺ + zᵢ − k)<br>Cᵢ⁻ = max(0, Cᵢ₋₁⁻ − zᵢ − k)<br>max(C⁺, C⁻) > h','E₀ = μ · Eᵢ = λxᵢ + (1−λ)Eᵢ₋₁<br>UCL, LCL = μ ± L·SD·√[λ(1−(1−λ)²ⁱ)/(2−λ)]','1₂s → |z| > 2 · 1₃s → |z| > 3<br>2₂s · 2/3₂s · 3₁s · 4₁s → z > +s ↑ / z < −s ↓<br>R₄s → N ≥ 2 · max(z) > 2 ∧ min(z) < −2<br>6x / 8x / 9x / 10x / 12x → z > 0 ↑ / z < 0 ↓<br>7T → x₁ < … < x₇ / x₁ > … > x₇','Cp = (USL − LSL)/(6 SD)<br>Cpu = (USL − μ)/(3 SD) · Cpl = (μ − LSL)/(3 SD)<br>Cpk = min(Cpu, Cpl)','σ = (TEa% − |Bias%|) / CV%<br>CV% = 100 SD / |μ|']
const nist='https://www.itl.nist.gov/div898/handbook/pmc/',links=[nist+'section3/pmc323.htm',nist+'section3/pmc324.htm','https://www.westgard.com/questions/quest7.html',nist+'section1/pmc16.htm','https://westgard.com/downloads/free-book-preview-chapters-downloads/78-basic-qc-4th-edition-preview/file.html#page=34']
function west(z,n){
 return z.map((x,i)=>{
 let flags=[],warn=Math.abs(x)>2,tail=m=>z.slice(i+1-m,i+1)
 const same=(m,s,count=m)=>i>=m-1&&[1,-1].some(d=>tail(m).filter(y=>y*d>s).length>=count)
 if(Math.abs(x)>3)flags.push('1₃s')
 if(same(2,2))flags.push('2₂s')
 if(same(3,2,2))flags.push('2/3₂s')
 if(n>1&&(i+1)%n===0&&Math.max(...tail(n))>2&&Math.min(...tail(n))< -2)flags.push('R₄s')
 for(let m of [3,4])if(same(m,1))flags.push(m+'₁s')
 for(let m of [6,8,9,10,12])if(same(m,0))flags.push(m+'x')
 if(i>=6&&[1,-1].some(d=>tail(7).every((a,j,t)=>!j||d*(a-t[j-1])>0)))flags.push('7T')
 return [x,flags.length?2:warn?1:0,flags.join(' · ')||(warn?'1₂s':'—')]
 })
}
function chart(rows){
 const n=rows.length,all=rows.flatMap(r=>r.slice(0,4)),min=Math.min(...all),max=Math.max(...all),span=max-min||1
 const X=i=>65+560*i/Math.max(1,n-1),Y=a=>170-145*(a-min)/span
 let svg='<svg viewBox="0 0 660 210" role="img" aria-label="'+tabs[mode]+'" dir="ltr" style="font-size:15px;fill:currentColor">'
 for(let y of new Set([min,max,...(min<0&&max>0?[0]:[])]))svg+='<text x="60" text-anchor="end" y="'+(Y(y)+5)+'">'+fmt(y)+'</text><path stroke="currentColor" opacity=".22" d="M65 '+Y(y)+'h560"/>'
 for(const j of [2,3,0,1]){
 if((j===3&&mode===0)||(j===1&&mode!==0))continue
 svg+='<polyline fill="none" stroke="'+['#3976f7','#009b98','#e45a62','#e45a62'][j]+'" stroke-width="2.4" '+(j>1?'stroke-dasharray="6 5"':'')+' points="'+rows.map((r,i)=>X(i)+','+Y(r[j])).join(' ')+'"/>'
 }
 rows.forEach((r,i)=>{
 if(n<=65||r[4])svg+='<circle cx="'+X(i)+'" cy="'+Y(mode===0?Math.max(r[0],r[1]):r[0])+'" r="3.6" fill="'+(r[4]===2?'#dc3545':r[4]?'#e89815':'#3976f7')+'"><title>#'+(i+1)+' · '+fmt(r[0])+(mode===0?' / '+fmt(r[1]):'')+'</title></circle>'
 if(i%Math.ceil(n/7)===0)svg+='<text x="'+X(i)+'" y="197" text-anchor="middle">'+(i+1)+'</text>'
 })
 return svg+'</svg>'
}
function calculate(){
 const out=work.querySelector('#o77'),a={},mu=data.center,sd=data.sd
 try{
 for(let i of sets[mode]){
 let raw=String(v[i]??'').trim().replace(',','.')
 if(!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(raw)||!Number.isFinite(a[i]=Number(raw)))throw i
 if(i===3?a[i]<0:[4,5,6,7,10,20].includes(i)&&a[i]<=0)throw i
 }
 if(mode>=3){
 if(mode===3&&a[9]<=a[8])throw 9
 let u=(a[9]-mu)/(3*sd),l=(mu-a[8])/(3*sd)
 const results=mode===3?{Cpk:Math.min(u,l),Cp:(a[9]-a[8])/(6*sd),Cpu:u,Cpl:l}:{σ:(a[10]-Math.abs(a[11]))/a[20]}
 if(!Object.values(results).every(Number.isFinite))throw 0
 out.innerHTML=(sets[mode].some(i=>v['demo'+i])?'<strong>'+L[22]+'</strong>':'')+Object.entries(results).map(([k,x],i)=>'<div class="'+(i?'':'result-value')+'"><bdi>'+k+' = '+fmt(x)+'</bdi></div>').join('')
 return
 }
 if(mode===1&&a[5]>1)throw 5
 if(mode===2&&(!Number.isInteger(a[7])||data.points.length%a[7]))throw 7
 let plus=0,minus=0,E=0
 const w=mode===2?west(data.points.map(p=>+p.z.toPrecision(14)),a[7]):[]
 const rows=data.points.map(({z},i)=>{
 if(!mode){
 plus=Math.max(0,plus+z-a[3]);minus=Math.max(0,minus-z-a[3])
 return [plus,minus,a[4],0,+Math.max(plus,minus).toPrecision(14)>a[4]?2:0]
 }
 if(mode===1){
 E=a[5]*z+(1-a[5])*E
 const h=a[6]*Math.sqrt(a[5]*(-Math.expm1(2*(i+1)*Math.log1p(-a[5])))/(2-a[5]))
 return [mu+sd*E,mu+sd*E,mu+h*sd,mu-h*sd,Math.abs(E)>h+1e-13*Math.abs(h)?2:0]
 }
 return [z,z,2,-2,w[i][1],w[i][2]]
 })
 if(rows.some(r=>!r.slice(0,4).every(Number.isFinite)))throw 0
 const signals=rows.filter(r=>r[4]===2).length,first=rows.findIndex(r=>r[4]===2)+1
 let html='<strong class="'+(signals?'flag77':'')+'">'+(signals?L[1]+' · '+signals+' / '+rows.length+' · '+L[18]+' #'+first:L[15])+'</strong>'
 if(mode===2)html+=' · '+L[2]+' (1₂s) · '+rows.filter(r=>r[4]===1).length
 html+='<div dir="ltr">'+['<b style="color:#3976f7">C⁺</b> · <b style="color:#009b98">C⁻</b> · h = '+a[4],'EWMA · UCL / LCL','z · ±2 SD'][mode]+chart(rows)+'</div>'
 html+='<div style="overflow:auto;max-height:235px"><table dir="ltr"><thead><tr>'+['#','x',...[['C⁺','C⁻'],['EWMA','UCL','LCL'],['z','Westgard']][mode],'⚑'].map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'
 out.innerHTML=html+rows.map((r,i)=>'<tr class="'+(r[4]===2?'flag77':'')+'">'+[i+1,fmt(data.points[i].value),fmt(r[0]),...(mode===0?[fmt(r[1])]:mode===1?[fmt(r[2]),fmt(r[3])]:[r[5]]),r[4]===2?L[1]:r[4]?L[2]:'—'].map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
 }catch(i){out.textContent=L[12]+' · '+(symbols[i]||'')}
}
function render(){
 L=labels[document.documentElement.lang]||labels.en
 box.querySelector('summary').textContent=L[0]+' · CUSUM / EWMA / Westgard / Cpk / σ'
 if(!data||!box.open)return
 const info=[L[20]+' · k, h (SD)',L[21],L[14],L[13],L[17]]
 const field=i=>(L[i]||'CV')+' · '+symbols[i]
 work.innerHTML='<div class="tabs">'+tabs.map((t,j)=>'<button type="button" data-help="'+info[j]+'" aria-pressed="'+(mode===j)+'" class="tab '+(mode===j?'active':'')+'">'+t+'</button>').join('')+'</div><p>'+info[mode]+'</p><bdi>μ = '+fmt(data.center)+' · SD = '+fmt(data.sd)+' · n = '+data.points.length+'</bdi><div id="a77">'+sets[mode].map(i=>'<label>'+field(i)+'<input dir="ltr" inputmode="decimal" id="q77_'+i+'" data-help="'+field(i)+' · '+info[mode]+'"></label>').join('')+'</div><div class="controls"><button id="eg77" type="button">'+L[19]+'</button></div><div class="outputs" aria-live="polite" id="o77"></div><details class="refs"><summary>'+L[16]+'</summary><p dir="ltr">'+formulas[mode]+'</p><a href="'+links[mode]+'">'+([2,4].includes(mode)?'Westgard QC':'NIST / SEMATECH')+' ↗</a></details>'
 work.querySelectorAll('.tab').forEach((b,i)=>b.onclick=()=>{mode=i;render()})
 for(const i of sets[mode]){
 const e=work.querySelector('#q77_'+i);e.value=v[i]??''
 e.oninput=()=>{v[i]=e.value;delete v["demo"+i];calculate()}
 }
 work.querySelector('#eg77').onclick=()=>{
 const demo={...initial,8:data.center-4*data.sd,9:data.center+4*data.sd,10:10,11:2,20:2}
 for(let i of sets[mode]){v[i]=+demo[i].toPrecision(12);v["demo"+i]=true}
 render()
 }
 calculate()
}
box.ontoggle=render
new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
return r=>{if(!r){v={...initial};work.replaceChildren()}data=r;render()}

})();