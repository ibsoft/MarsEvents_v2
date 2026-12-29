/* COMEA campaign adapter. Source calendar and map renderers remain unchanged. */
(() => {
  'use strict';
  const key='marsCampaignV1';
  function valid(j){
    if(!j || j.ok!==true || !Number.isFinite(j.t) || j.t<=0 || !j.days || !j.map)return false;
    const keys=Object.keys(j.days),m=j.map;
    if(keys.length<1||keys.length>366||!Number.isInteger(m.n_theta)||m.n_theta<3||m.n_theta>720||!Number.isFinite(m.r_min)||!Number.isFinite(m.r_max)||m.r_min<0||m.r_max<=m.r_min||!m.days)return false;
    return keys.every(k=>{
      const d=j.days[k],v=m.days[k];
      if(!/^\d{4}-\d{2}-\d{2}$/.test(k)||!Number.isFinite(Date.parse(k+'T12:00:00Z'))||!d||!['calm','normal','active','high'].includes(d.l)||![0,1,false,true].includes(d.p)||![0,1,false,true].includes(d.c)||!v)return false;
      if(typeof v.cells!=='string'||!/^[0-3]+$/.test(v.cells)||v.cells.length>200000||v.cells.length%m.n_theta||v.cells.length/m.n_theta<2)return false;
      const planet=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p[1]>=0&&p[1]<=m.r_max;
      return planet(v.earth)&&planet(v.mars)&&Array.isArray(v.cme)&&v.cme.every(a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)&&a[1]>=0&&a[2]>=0);
    });
  }
  window.marsCampaignValid=valid;
  document.addEventListener('DOMContentLoaded',()=>{
    const panel=document.getElementById('campPanel');if(!panel)return;
    // Replace automatic source polling with an explicit, native-gated request.
    window.comeaFetch=()=>Promise.resolve();
    COMEA=null;
    let saved=null,busy=false;
    try{const c=JSON.parse(localStorage.getItem(key));if(c&&valid(c.bulletin)&&Number.isFinite(c.savedAt)){saved=c;COMEA=c.bulletin;}}catch(_){}
    const tr=(en,el,fr,es)=>({en,el,fr,es})[LANG]||en;
    const toolbar=document.createElement('div'),button=document.createElement('button'),status=document.createElement('p');
    button.id='campaignRefresh';button.className='btn';button.textContent=tr('↻ Refresh campaign','↻ Ανανέωση εκστρατείας','↻ Actualiser la campagne','↻ Actualizar campaña');
    status.id='campaignStatus';status.className='small';status.setAttribute('aria-live','polite');
    toolbar.append(button,status);panel.querySelector('h2').after(toolbar);
    const detail=document.getElementById('bullDet');detail.open=true;
    const updateStatus=()=>{
      if(!saved){status.textContent=tr('No saved bulletin. Refresh online once to save the calendar and solar-wind map for offline use.','Δεν υπάρχει αποθηκευμένο δελτίο. Ανανεώστε με σύνδεση για αποθήκευση ημερολογίου και χάρτη ηλιακού ανέμου.','Aucun bulletin enregistré. Actualisez en ligne pour enregistrer le calendrier et la carte du vent solaire.','No hay boletín guardado. Actualiza en línea para guardar el calendario y el mapa del viento solar.');return;}
      const days=Object.keys(saved.bulletin.days).sort(),fmt=t=>new Intl.DateTimeFormat(LANG,{dateStyle:'medium',timeStyle:'short'}).format(new Date(t));
      const stale=Date.now()-saved.bulletin.t>24*3600000 || !saved.bulletin.days[isoLocal(Date.now())];
      status.textContent=tr('Saved offline','Αποθηκευμένο εκτός σύνδεσης','Enregistré hors ligne','Guardado sin conexión')+' · '+tr('Bulletin','Δελτίο','Bulletin','Boletín')+': '+fmt(saved.bulletin.t)+' · '+tr('Saved','Αποθήκευση','Enregistré','Guardado')+': '+fmt(saved.savedAt)+' · '+days[0]+' → '+days.at(-1)+(stale?' · '+tr('Old bulletin — refresh for current data','Παλαιό δελτίο — ανανεώστε για τρέχοντα δεδομένα','Ancien bulletin — actualisez les données','Boletín antiguo — actualiza los datos'):'');
    };
    button.onclick=async()=>{
      if(busy||!LocalExport.allowCampaign())return;
      busy=true;button.disabled=true;
      LocalExport.notify(tr('Refreshing campaign…','Ανανέωση εκστρατείας…','Actualisation de la campagne…','Actualizando campaña…'));
      const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000);
      try{
        const r=await fetch('/campaign',{cache:'no-store',signal:controller.signal});if(!r.ok)throw Error('HTTP '+r.status);
        const j=await r.json();if(!valid(j))throw Error('Invalid bulletin');
        const next={bulletin:j,savedAt:Date.now()};
        localStorage.setItem(key,JSON.stringify(next)); // commit only a complete validated calendar + map
        saved=next;COMEA=j;bullSel=null;comeaRefresh();updateStatus();
        LocalExport.notify(tr('Campaign saved for offline use.','Η εκστρατεία αποθηκεύτηκε για χρήση εκτός σύνδεσης.','Campagne enregistrée pour utilisation hors ligne.','Campaña guardada para uso sin conexión.'));
      }catch(_){
        LocalExport.notify(tr('Campaign refresh failed. Saved bulletin kept.','Η ανανέωση απέτυχε. Το αποθηκευμένο δελτίο διατηρήθηκε.','Échec de l’actualisation. Bulletin enregistré conservé.','Falló la actualización. Se conserva el boletín guardado.'));
      }finally{clearTimeout(timer);busy=false;button.disabled=false;updateStatus();}
    };
    comeaRefresh();updateStatus();
    // Redraw after returning from another native tab or changing screen width.
    new ResizeObserver(()=>{const c=document.getElementById('bullCv');if(c&&c.getClientRects().length&&c.clientWidth>0)bullMap();}).observe(panel);
    document.addEventListener('visibilitychange',updateStatus);
    setInterval(updateStatus,60000);
  });
})();
