import catalog from './data/idcc-reference.json' with {type:'json'};
import {norm} from './engine.js';
export const conventionCatalogInfo={publishedAt:catalog.publishedAt,source:catalog.source,count:Object.keys(catalog.entries).length};
// Identification administrative seulement : une date DSN ne vaut pas preuve
// qu'un texte conventionnel ou une grille salariale est applicable au contrat.
export function lookupConvention(code,month){
 const key=String(code??'').padStart(4,'0');
 if(!/^\d{4}$/.test(key)||!Object.hasOwn(catalog.entries,key))return null;
 const row=catalog.entries[key];
 const snapshot=catalog.publishedAt;
 let from=snapshot,to=snapshot;
 if(typeof month==='string'&&/^(?:19|20|21)\d{2}-(0[1-9]|1[0-2])$/.test(month)){
  const [y,m]=month.split('-').map(Number);from=month+'-01';to=month+'-'+String(new Date(Date.UTC(y,m,0)).getUTCDate()).padStart(2,'0');
 }
 const status=(row.validFrom&&row.validFrom>to)||(row.validUntil&&row.validUntil<from)?'hors-periode':key==='9998'||key==='9999'?'code-technique':'referentiel';
 return {idcc:key,...row,status,referenceDate:snapshot};
}
const aliases=new Map([
 ['3248',['metallurgie','convention collective nationale de la metallurgie']],
 ['1486',['syntec','bureaux d etudes techniques','bureaux d’etudes techniques']],
 ['0016',['transports routiers','transports routiers et activites auxiliaires du transport']],
 ['1979',['hcr','hotels cafes restaurants','hotels cafes et restaurants']],
 ['2216',['commerce de detail et de gros a predominance alimentaire']],
 ['1501',['restauration rapide']],['3043',['entreprises de proprete et services associes','proprete']],
 ['1090',['services de l automobile','services de l’automobile']],
 ['1351',['securite','prevention et securite','entreprises de prevention et de securite']],
 ['2941',['aide accompagnement soins et services a domicile','branche de l aide a domicile','bad']],
 ['3239',['particuliers employeurs et emploi a domicile']],
 ['2264',['hospitalisation privee']],['1996',['pharmacie d officine','pharmacie d’officine']],
 ['2120',['banque']],['1483',['commerce de detail de l habillement et des articles textiles','commerce de detail de l’habillement et des articles textiles']],
 ['7024',['production agricole et cuma']],
 ['0029',['fehap','hospitalisation privee a but non lucratif']]
]);
const clean=t=>norm(t).replace(/[’'.,:;()\-–]+/g,' ').replace(/\s+/g,' ').trim();
const titleKeys=new Map();
for(const [idcc,row] of Object.entries(catalog.entries)){
 const key=clean(row.title).replace(/^convention collective (?:nationale |departementale |regionale )?/,'').trim();
 if(key.length<10)continue;
 if(!titleKeys.has(key))titleKeys.set(key,new Set());
 titleKeys.get(key).add(idcc);
}
for(const [idcc,names] of aliases)for(const name of names){const key=clean(name).replace(/^convention collective (?:nationale )?/,'');if(!titleKeys.has(key))titleKeys.set(key,new Set());titleKeys.get(key).add(idcc);}
export function identifyConvention(raw,month){
 const plain=String(raw??'');
 const explicit=[...plain.matchAll(/\bIDCC\s*[:n°o.\s]*([0-9]{3,4})\b/gi)].map(m=>m[1].padStart(4,'0'));
 const codes=[...new Set(explicit)];
 if(codes.length>1)return {status:'ambigu',candidates:codes};
 if(codes.length===1)return {status:'code-explicite',code:codes[0],entry:lookupConvention(codes[0],month)};
 // N'accepter qu'un libellé complet et unique dans un champ Convention/CCN.
 // Ne pas deviner d'après le code APE, l'employeur ou le métier.
 const candidates=new Set();
 for(const line of plain.split(/\r?\n/)){
  const m=clean(line).match(/^(?:convention collective(?: nationale)?|ccn)\s+(.+)$/);
  if(!m)continue;
  const keys=titleKeys.get(m[1]);if(!keys)continue;
  for(const key of keys){const e=lookupConvention(key,month);if(e?.status==='referentiel')candidates.add(key);}
 }
 const hits=[...candidates];if(hits.length!==1)return {status:hits.length?'ambigu':'non-identifie',candidates:hits};
 const code=hits[0];return {status:'libelle-identifie',code,entry:lookupConvention(code,month)};
}
