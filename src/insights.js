export function trend(entries,year){
 const rows=entries.filter(e=>e.month.startsWith(year+'-')&&Number.isFinite(e.values.after)).sort((a,b)=>a.month.localeCompare(b.month));
 const total=rows.reduce((s,e)=>s+e.values.after,0);
 return {rows,average:rows.length?total/rows.length:null,peak:Math.max(1,...rows.map(e=>Math.abs(e.values.after)))};
}
export function csv(entries,year){
 const keys=['gross','employee','adjustments','before','tax','after','taxable','social','hours'];
 return '\ufeffMois;Brut;Cotisations salarié;Ajustements;Net avant impôt;Impôt;Net versé;Net imposable;Net social;Heures\r\n'+entries.filter(e=>/^\d{4}-(0[1-9]|1[0-2])$/.test(e.month)&&e.month.startsWith(year+'-')).map(e=>[e.month,...keys.map(k=>Number.isFinite(e.values[k])?String(e.values[k]).replace('.',','):'')].join(';')).join('\r\n');
}
