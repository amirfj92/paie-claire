import './style.css';
import {fields,extract,calculate,money,parseNumber,norm,needsPublicTableOCR,mergePublicTableOCR} from './engine.js';
import {faq} from './faq.js';
import {eraseGridPixels} from './ocr-grid.js';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const demo='Salaire brut 2 500,00\nCotisations salariales 500,00\nNet à payer avant impôt 2 000,00\nNet imposable 2 200,00\nMontant net social 2 000,00\nPrélèvement à la source 110,00\nTaux de prélèvement 5,00\nNet à payer 1 890,00\nCotisations patronales 850,00\nCoût total employeur 3 350,00\nHeures rémunérées 151,67\nTaux horaire brut 16,48';
let version=0, busy=false;
$('fields').innerHTML=fields.map(([id,label,desc])=>`<div class="field"><label for="${id}">${label}</label><div class="unit"><input id="${id}" type="text" inputmode="decimal" placeholder="—" autocomplete="off" aria-describedby="hint-${id}"><span>${id==='hours'?'h':id==='taxRate'?'%':'€'}</span></div><small id="hint-${id}">${desc}</small><div class="hint" id="found-${id}"></div></div>`).join('');
const status=s=>$('status').textContent=s;
function clearFields(){for(const [id] of fields){$(id).value='';$('found-'+id).textContent='';$(id).removeAttribute('aria-invalid');}}
function readText(t){
 clearFields(); $('results').hidden=true;
 const {values,matches,recognized}=extract(t);
 for(const [id,val] of Object.entries(values))$(id).value=String(val).replace('.',',');
 for(const [id,items] of Object.entries(matches)){
  $('found-'+id).textContent=(id in values?'Repéré — à confirmer : ':'Plusieurs valeurs ou cumul — choisissez le montant mensuel : ')+items.map(x=>x.line).join(' / ');
 }
 $('line-list').innerHTML=recognized.map(g=>`<details class="line"><summary>${esc(g.title)} <span>${esc(g.line)}</span></summary><p>${esc(g.explanation)}</p>${g.detail?.length?'<ul class="line-values">'+g.detail.map(d=>'<li>'+esc(d)+'</li>').join('')+'</ul>':''}</details>`).join('');
 $('lines').hidden=!recognized.length;
 status(Object.keys(values).length+' montant(s) proposé(s). Vérifiez chaque chiffre avec votre bulletin. Les autres sont à saisir manuellement.');
}
async function load(file){
 if(!file||busy)return;
 if(file.size>15*1024*1024){status('Fichier trop volumineux (15 Mo maximum).');return;}
 if(!/\.(pdf|jpg|jpeg|png|webp|bmp)$/i.test(file.name)){status('Format non accepté. Choisissez un PDF ou une image compatible.');return;}
 const token=++version; busy=true; clearFields(); $('raw').value=''; $('results').hidden=true;$('lines').hidden=true;$('line-list').textContent='';$('file').disabled=true;
 let worker;
 const active=()=>{if(token!==version)throw Error('annulé');};
 try{
  status('Lecture du fichier dans votre navigateur…');
  const ocr=async img=>{
   active();
   if(!worker){
    const {createWorker}=await import('tesseract.js');
    worker=await createWorker('fra',1,{workerPath:new URL('./ocr/worker.min.js',location.href).href,corePath:new URL('./ocr/core',location.href).href,langPath:new URL('./ocr/lang',location.href).href,cacheMethod:'none',logger:m=>{if(token===version&&m.status==='recognizing text')status('Reconnaissance du texte : '+Math.round(m.progress*100)+' %');}});
   }
   const result=await worker.recognize(img); active();
   let text=result.data.text;
   if(needsPublicTableOCR(text)){try{
    status('Deuxième lecture du tableau récapitulatif…');
    let source=img,release=()=>{};
    if(img instanceof Blob){
     if(typeof createImageBitmap==='function'){source=await createImageBitmap(img);release=()=>source.close();}
     else {const url=URL.createObjectURL(img);source=new Image();source.src=url;try{await source.decode();}catch(e){URL.revokeObjectURL(url);throw e;}release=()=>URL.revokeObjectURL(url);}
    }
    const crop=document.createElement('canvas');
    try{
     const sw=source.width,sh=source.height,top=Math.floor(sh*.55),ch=Math.floor(sh*.93)-top,scale=Math.min(1,3200/sw);
     crop.width=Math.round(sw*scale);crop.height=Math.round(ch*scale);
     const ctx=crop.getContext('2d',{willReadFrequently:true});ctx.drawImage(source,0,top,sw,ch,0,0,crop.width,crop.height);
     const pixels=ctx.getImageData(0,0,crop.width,crop.height);
     eraseGridPixels(pixels.data,crop.width,crop.height);ctx.putImageData(pixels,0,0);
     const table=await worker.recognize(crop);active();text=mergePublicTableOCR(text,table.data.text);
    }finally{crop.width=0;crop.height=0;release();}
   }catch(e){active(); /* Keep the first OCR result if a second pass is unavailable. */}}
   return text;
  };
  let content='';
  if(/\.pdf$/i.test(file.name)){
   const pdfjs=await import('pdfjs-dist');
   const {default:workerUrl}=await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
   pdfjs.GlobalWorkerOptions.workerSrc=workerUrl;
   const doc=await pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false}).promise;
   try{
    if(doc.numPages>8)throw Error('PDF limité à 8 pages.');
    for(let i=1;i<=doc.numPages;i++){
     active(); status('Lecture de la page '+i+' / '+doc.numPages+'…');
     const page=await doc.getPage(i); const tc=await page.getTextContent();
     const rows=[];
     for(const item of tc.items){if(!item.str?.trim())continue; const y=item.transform[5];let row=rows.find(r=>Math.abs(r.y-y)<3);if(!row){row={y,items:[]};rows.push(row);}row.items.push(item);}
     const txt=rows.sort((a,b)=>b.y-a.y).map(r=>r.items.sort((a,b)=>a.transform[4]-b.transform[4]).map(x=>x.str).join(' ')).join('\n');
     if(txt.trim().length<80){const originalViewport=page.getViewport({scale:1});const viewport=page.getViewport({scale:Math.min(1.75,4000/Math.max(originalViewport.width,originalViewport.height))});const canvas=document.createElement('canvas');canvas.width=viewport.width;canvas.height=viewport.height;await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;content+=await ocr(canvas)+'\n';canvas.width=0;canvas.height=0;}
     else content+=txt+'\n';
    }
   }finally{await doc.destroy();}
  }else content=await ocr(file);
  active();$('raw').value=content;document.querySelector('.text-details').open=true;readText(content);
 }catch(e){if(token===version)status('Lecture impossible : '+(e.message||'erreur inconnue')+'. Vous pouvez saisir les montants manuellement.');}
 finally{if(worker)await worker.terminate().catch(()=>{});busy=false;$('file').disabled=false;$('file').value='';}
}
$('file').onchange=e=>load(e.target.files[0]);
$('drop').ondragover=e=>{e.preventDefault();$('drop').classList.add('drag');};
$('drop').ondragleave=()=>$('drop').classList.remove('drag');
$('drop').ondrop=e=>{e.preventDefault();$('drop').classList.remove('drag');load(e.dataTransfer.files[0]);};
$('parse').onclick=()=>{if(busy)return;readText($('raw').value);};
$('reset').onclick=()=>{version++;clearFields();$('raw').value='';$('results').hidden=true;$('results').textContent='';$('lines').hidden=true;$('line-list').textContent='';status('Données effacées.');};
function render(){
 const v={};let valid=true;
 for(const [id,label] of fields){const input=$(id);v[id]=parseNumber(input.value);const invalid=input.value.trim()&&(v[id]===null||(['hours','hourly','taxRate'].includes(id)&&v[id]<0)||(id==='taxRate'&&v[id]>100));if(invalid){input.setAttribute('aria-invalid','true'); $('found-'+id).textContent='Valeur invalide — vérifiez '+label;valid=false;}else input.removeAttribute('aria-invalid');}
 if(!valid){status('Corrigez les valeurs signalées.');return;}
 if(!Object.values(v).some(Number.isFinite)){status('Saisissez au moins un montant pour commencer.');return;}
 const {metrics,checks}=calculate(v);
 const card=(id,desc)=>`<article class="result-card ${id==='after'?'highlight':''}"><span>${fields.find(x=>x[0]===id)[1]}</span><strong>${money(v[id])}</strong><p>${desc}</p></article>`;
 const bar=Number.isFinite(v.gross)&&v.gross>0&&Number.isFinite(v.after)&&v.after>=0&&v.after<=v.gross?`<div class="bar-block"><div class="bar-label"><strong>Net reçu / brut</strong><span>${(v.after/v.gross*100).toLocaleString('fr-FR',{maximumFractionDigits:1})} %</span></div><div class="bar"><i style="width:${v.after/v.gross*100}%"></i></div><p>Le reste n’est pas forcément composé uniquement de cotisations.</p></div>`:'';
 $('results').innerHTML=`<div class="section-title"><div><p class="eyebrow">VOTRE ANALYSE</p><h2>Où va votre argent ?</h2><p>Calculs basés sur les valeurs que vous avez saisies ou confirmées.</p></div><button class="secondary" id="print">Imprimer / PDF</button></div><div class="result-grid">${card('after','Ce que vous devez recevoir sur votre compte.')}${card('gross','Votre rémunération avant les retenues.')}${card('before','Ce que vous percevriez avant l’impôt.')}${card('tax','L’impôt retenu à la source.')}${card('taxable','Le montant fiscal, pas le montant reçu.')}${card('social','Le montant utilisé pour certaines prestations.')}${card('employee','Votre part des cotisations, si renseignée.')}${card('adjustments','Remboursements et autres ajustements, si renseignés.')}${card('employer','La part financée par votre employeur.')}${card('cost','Le coût total affiché sur votre fiche.')}</div>${bar}<div class="result-lower"><div class="panel"><h3>Vos chiffres en détail</h3>${metrics.length?metrics.map(([a,b,c])=>`<div class="metric"><span>${esc(a)}</span><strong>${esc(b)}</strong><small>${esc(c)}</small></div>`).join(''):'<p>Renseignez plus de montants pour afficher les calculs.</p>'}</div><div class="panel"><h3>Points à contrôler</h3>${checks.length?checks.map(c=>`<div class="check ${c.ok?'ok':'warn'}"><strong>${c.ok?'✓ Cohérent':'! À vérifier'} · ${esc(c.title)}</strong><p>${esc(c.message)}</p></div>`).join(''):'<p>Renseignez les montants nécessaires pour comparer les calculs.</p>'}<p class="tiny">Ces contrôles sont arithmétiques, pas un audit de conformité. Les écarts ne prouvent pas une erreur et un résultat cohérent ne garantit pas une paie correcte.</p></div></div>`;
 $('results').hidden=false;$('print').onclick=()=>window.print();$('results').scrollIntoView({behavior:'smooth',block:'start'});
}
$('analyze').onclick=render;
function example(){if(busy)return;$('raw').value=demo;readText(demo);render();}
$('demo').onclick=example;$('demo-top').onclick=example;
function renderFaq(q=''){$('qa').innerHTML=faq.filter(a=>norm(a.join(' ')).includes(norm(q))).map(([q,a])=>`<details class="question"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')||'<p>Aucune question trouvée. Essayez un autre mot.</p>';}
$('search').oninput=e=>renderFaq(e.target.value);renderFaq();
