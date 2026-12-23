import {mount} from './sim.js';
import './sim.css';
const $=id=>document.getElementById(id);
const tools=[];
export function initMore(){
 for(const id of ['pro','clock']){
  const panel=document.createElement('article');
  panel.className='tool-panel';
  panel.id='tool-'+id;
  $('advanced').append(panel);
  tools.push(mount(panel,id,true));
 }
 $('hide-app').onclick=()=>$('cover').showModal();
 $('unhide').onclick=()=>$('cover').close();
 let prompt;
 window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();prompt=event;$('install').hidden=false;
 });
 $('install').onclick=async()=>{if(prompt){await prompt.prompt();prompt=null;$('install').hidden=true;}};
 const note=$('offline-status');
 if(import.meta.env.PROD&&'serviceWorker' in navigator){
  const sw=navigator.serviceWorker;
  const check=()=>sw.controller?.postMessage('check');
  sw.addEventListener('message',e=>{
   if(e.data==='ready')note.textContent='Disponible hors connexion sur cet appareil.';
   if(e.data==='missing')note.textContent='Cache incomplet. Restez en ligne pour analyser vos fichiers.';
  });
  let hadController=!!sw.controller,reloaded=false;
  sw.addEventListener('controllerchange',()=>{check();if(hadController&&!reloaded){reloaded=true;location.reload();}hadController=true;});
  sw.register('/sw.js',{updateViaCache:'none'}).then(reg=>{
   document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')reg.update().catch(()=>{});});
   if(reg.active)check();
   const installing=reg.installing;
   if(installing)installing.addEventListener('statechange',()=>{
    if(installing.state==='redundant'&&!reg.active)note.textContent='Téléchargement interrompu. Rechargez la page en ligne.';
    if(installing.state==='installed'&&sw.controller)note.textContent='Mise à jour prête. Fermez les onglets après votre analyse pour l’appliquer.';
   });
   sw.ready.then(check);
  }).catch(()=>{note.textContent='Hors connexion indisponible sur ce navigateur.';});
 }else note.textContent='Connexion nécessaire sur ce navigateur.';
}
export function syncMore(v){tools.forEach(t=>t.sync(v));}
export function resetMore(){tools.forEach(t=>t.reset());}

