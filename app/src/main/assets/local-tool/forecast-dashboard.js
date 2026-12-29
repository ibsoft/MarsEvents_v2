/* Supplemental local forecast dashboard. Reads the original tool's cache; never fetches. */
(() => {
 'use strict';
 const words={fr:['Météo détaillée','Température et point de rosée','Nuages','Vent et rafales','Jet-stream','Humidité','Heure','Bas','Moyens','Hauts','Température','Point de rosée','Vent','Rafales','Actualisez les prévisions ci-dessus pour charger les graphiques.','Prévisions, pas une mesure du seeing. Heures locales du site.','Mis à jour','Données anciennes (> 6 h)','Détails horaires'],es:['Pronóstico detallado','Temperatura y punto de rocío','Nubes','Viento y ráfagas','Corriente en chorro','Humedad','Hora','Bajas','Medias','Altas','Temperatura','Punto de rocío','Viento','Ráfagas','Actualiza el pronóstico arriba para cargar los gráficos.','Pronóstico, no una medición del seeing. Horas locales del lugar.','Actualizado','Datos antiguos (> 6 h)','Detalles por hora'],en:['Forecast explorer','Temperature & dew point','Cloud layers','Wind & gusts','Jet stream','Humidity','Time','Low','Middle','High','Temperature','Dew point','Wind','Gusts','Refresh the forecast above to load these charts.','Forecast, not measured seeing. Times use the observing site’s time zone.','Updated','Old cache (> 6 h)','Hourly details']};
 let selected='', queued=false;
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const valid=v=>typeof v==='number'&&Number.isFinite(v);
 const num=v=>valid(v)?Number(v).toFixed(1):'–';
 function render(){
  queued=false;
  const root=document.getElementById('jupiterForecastDashboard');if(!root)return;
  const w=LANG==='el'?words.en.map(jupiterText):(words[typeof LANG==='string'?LANG:'en']||words.en);
  root.querySelectorAll('canvas').forEach(c=>c._forecastObserver?.disconnect());
  root.innerHTML=`<h2>${w[0]}</h2><p class="jd-note">${w[15]}</p>`;
  if(typeof wxValid!=='function'||!wxValid()){root.innerHTML+=`<p class="jd-empty">☁ ${w[14]}</p>`;return;}
  const cache=WXM[WXMOD],zone=SITE.tz||'UTC';
  const key=t=>new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(t);
  const clock=t=>new Intl.DateTimeFormat(LANG,{timeZone:zone,hour:'2-digit',minute:'2-digit',hour12:false}).format(t);
  const label=t=>new Intl.DateTimeFormat(LANG,{timeZone:zone,weekday:'short',month:'short',day:'numeric'}).format(t);
  const today=key(Date.now()), groups=new Map();
  cache.h.forEach(h=>{const k=key(h[0]);if(k<today)return;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(h);});
  if(!groups.has(selected))selected=groups.keys().next().value;
  if(!selected){root.innerHTML+=`<p>${w[14]}</p>`;return;}
  root.innerHTML+=`<p class="jd-note">${esc(wxName(WXMOD))} · ${w[16]} ${esc(label(cache.ft))} ${esc(clock(cache.ft))}${Date.now()-cache.ft>21600000?' · '+w[17]:''}</p>`;
  const tabs=document.createElement('div');tabs.className='jd-days';tabs.setAttribute('role','group');
  for(const [k,h] of groups){const b=document.createElement('button');b.className='btn'+(k===selected?' jd-selected':'');b.textContent=label(h[0][0]);b.setAttribute('aria-pressed',String(k===selected));b.onclick=()=>{selected=k;render();};tabs.appendChild(b);}root.appendChild(tabs);
  const rows=groups.get(selected).map(h=>({t:h[0],te:h[11],td:h[12],lo:h[2],mi:h[3],hi:h[4],wind:valid(h[9])?h[9]*3.6*WV2:null,gust:valid(h[10])?h[10]*3.6*WG2:null,jet:h[5],hu:h[8]}));
  const colors=document.documentElement.classList.contains('night')?['#ff9999','#dd6666','#aa4444']:['#ffc16e','#6dd9ef','#ba9cff'];
  function chart(title,unit,series,bounds){
   const values=rows.flatMap(r=>series.map(s=>r[s[0]])).filter(valid);
   let lo=bounds?bounds[0]:Math.floor(Math.min(...values,0)),hi=bounds?bounds[1]:Math.ceil(Math.max(...values,1));if(hi===lo)hi=lo+1;
   const card=document.createElement('section');card.className='jd-card';
   card.innerHTML=`<h3>${title} <small>${unit}</small></h3><div class="jd-legend">${series.map((s,j)=>`<span style="color:${colors[j]}">● ${s[1]}</span>`).join('')}</div>`;
   const canvas=document.createElement('canvas');canvas.setAttribute('role','img');canvas.setAttribute('aria-label',title+' '+unit);canvas.style.cssText='display:block;width:100%;height:190px;touch-action:pan-y';card.appendChild(canvas);root.appendChild(card);
   const draw=()=>{
    const width=Math.max(280,canvas.clientWidth||300),height=190,dpr=devicePixelRatio||1;
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    const ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#101b2c';ctx.fillRect(0,0,width,height);
    const x=i=>38+i*(width-50)/Math.max(1,rows.length-1),y=v=>158-(v-lo)*136/(hi-lo);
    ctx.font='11px sans-serif';ctx.textBaseline='middle';
    for(let i=0;i<5;i++){const v=lo+(hi-lo)*i/4;ctx.strokeStyle='#30435f';ctx.beginPath();ctx.moveTo(38,y(v));ctx.lineTo(width-12,y(v));ctx.stroke();ctx.fillStyle='#b8cce4';ctx.textAlign='right';ctx.fillText(String(Math.round(v)),32,y(v));}
    ctx.textAlign='center';for(let i=0;i<rows.length;i+=Math.max(1,Math.ceil(rows.length/4)))ctx.fillText(clock(rows[i].t),x(i),178);
    if(!values.length){ctx.fillStyle='#e7bb78';ctx.fillText(({fr:'Aucune donnée du modèle pour cette date',es:'Sin datos del modelo para esta fecha'})[LANG]||jupiterText('No model data for this date'),width/2,80);canvas.dataset.points='0';return;}
    let points=0;
    series.forEach((s,j)=>{ctx.strokeStyle=colors[j];ctx.fillStyle=colors[j];ctx.lineWidth=2;ctx.beginPath();let pen=false;rows.forEach((r,i)=>{if(!valid(r[s[0]])){pen=false;return;}points++;if(pen)ctx.lineTo(x(i),y(r[s[0]]));else ctx.moveTo(x(i),y(r[s[0]]));pen=true;});ctx.stroke();rows.forEach((r,i)=>{if(valid(r[s[0]])){ctx.beginPath();ctx.arc(x(i),y(r[s[0]]),2,0,2*Math.PI);ctx.fill();}});});canvas.dataset.points=String(points);
   };
   draw();canvas._forecastDraw=draw;
   const visible=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))draw();});visible.observe(canvas);canvas._forecastObserver=visible;

  }
  chart(w[1],'°C',[['te',w[10]],['td',w[11]]]);chart(w[2],'%', [['lo',w[7]],['mi',w[8]],['hi',w[9]]],[0,100]);chart(w[3],'km/h',[['wind',w[12]],['gust',w[13]]]);chart(w[4],'m/s',[['jet',w[4]]]);chart(w[5],'%', [['hu',w[5]]],[0,100]);
  const table=document.createElement('div');table.className='jd-table';
  const headers=[w[6],w[10]+' °C',w[11]+' °C',w[5]+' %',w[12]+' km/h',w[13]+' km/h',w[4]+' m/s'];
  table.innerHTML=`<h3>${w[18]}</h3><div class="jd-hour-grid" role="table" aria-label="${w[18]}"><div class="jd-hour-row jd-hour-head" role="row">${headers.map(t=>'<div role="columnheader">'+t+'</div>').join('')}</div>${rows.map(r=>`<div class="jd-hour-row" role="row"><div role="rowheader">${clock(r.t)}</div><div role="cell">${num(r.te)}</div><div role="cell" class="${valid(r.te)&&valid(r.td)&&r.te-r.td<=2?'jd-risk':valid(r.te)&&valid(r.td)&&r.te-r.td<=3?'jd-caution':''}">${num(r.td)}</div><div role="cell" class="${r.hu>=95?'jd-risk':r.hu>=85?'jd-caution':''}">${num(r.hu)}</div><div role="cell">${num(r.wind)}</div><div role="cell">${num(r.gust)}</div><div role="cell" class="${r.jet>35?'jd-risk':''}">${num(r.jet)}</div></div>`).join('')}</div>`;root.appendChild(table);

 }
 window.addEventListener('jupiterForecastVisible',()=>schedule());
 const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(render);}};
 document.addEventListener('DOMContentLoaded',()=>{
  const parent=document.querySelector('#sec-prochaines-nuits>.pevSecB');if(!parent)return;
  const style=document.createElement('style');style.textContent=`#jupiterForecastDashboard{margin-top:24px;padding:18px;border:1px solid #354763;border-radius:20px;background:linear-gradient(145deg,#17263b,#0b1220);color:#e8f0fa}#jupiterForecastDashboard h2{color:#f3c58f} .jd-note{font-size:12px;line-height:1.6;color:#aabed5}.jd-empty{padding:24px 12px}.jd-days{display:flex;gap:8px;overflow-x:auto;padding:8px 0 16px}.jd-days button{flex-shrink:0}.jd-selected{background:#a96f36!important;color:white!important}.jd-card{border:1px solid #30435f;border-radius:16px;padding:12px;margin:12px 0;background:#101b2c}.jd-card h3{margin:0 0 8px;font-size:15px}.jd-card small{float:right;color:#9eb4cf}.jd-card svg{width:100%;display:block;color:#aabed5}.jd-card svg text{fill:currentColor;font:11px sans-serif}.jd-legend{display:flex;gap:14px;font-size:11px;flex-wrap:wrap}.jd-table{overflow-x:auto;font-size:12px}.jd-hour-grid{min-width:680px}.jd-hour-row{display:grid;grid-template-columns:65px repeat(6,minmax(95px,1fr));border-bottom:1px solid #30435f}.jd-hour-row>div{padding:10px 8px;text-align:right;white-space:nowrap}.jd-hour-head{color:#aabed5;font-weight:bold;background:#101b2c}.jd-hour-row>[role=rowheader]{text-align:left;color:#aabed5}.jd-table table{border-collapse:collapse;white-space:nowrap;width:100%}.jd-table th,.jd-table td{padding:10px 8px;border-bottom:1px solid #30435f;text-align:right}.jd-caution{color:#ffd27a}.jd-risk{color:#ff8585}html.night #jupiterForecastDashboard,html.night .jd-card{background:#160707;color:#e58888;border-color:#592525}html.night #jupiterForecastDashboard h2,html.night .jd-note,html.night .jd-card small,html.night .jd-card svg{color:#d57878}`;document.head.appendChild(style);
  const root=document.createElement('section');root.id='jupiterForecastDashboard';parent.appendChild(root);
  new ResizeObserver(()=>root.querySelectorAll('canvas').forEach(c=>c._forecastDraw?.())).observe(root);
  const body=document.getElementById('wxBody');if(body)new MutationObserver(schedule).observe(body,{childList:true,subtree:true});schedule();
 });
})();
