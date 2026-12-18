// Fixed destinations only. Never log the incoming request or copy its parameters.
const paths=new Map([
 ['accueil','/'],['decouvrir','/'],['facture','/outils/generateur-facture'],['tjm','/outils/simulateur-tjm']
]);
export default function redirect(req,res){
 res.setHeader('Cache-Control','private, no-store');
 res.setHeader('Referrer-Policy','no-referrer');
 res.setHeader('X-Robots-Tag','noindex');
 const source=req.query?.source;
 if(!paths.has(source)||!['GET','HEAD'].includes(req.method))return res.status(404).end();
 const headers=req.headers;
 if(req.method==='GET'&&headers['sec-fetch-user']==='?1'&&headers['sec-fetch-site']==='same-origin'&&
    headers['sec-gpc']!=='1'&&headers.dnt!=='1'&&!headers.purpose&&!headers['sec-purpose']){
  console.info('nf_outbound '+source);
 }
 res.setHeader('Location','https://novafact.fr'+paths.get(source));
 return res.status(302).end();
}
