/* Scrolls in the original Tonight document; calculation stays in MarsCalendar. */
(() => {
 document.addEventListener('DOMContentLoaded',()=>{
  const panel=document.getElementById('mnPanel');if(!panel)return;
  const tr=(en,el,fr,es)=>({en,el,fr,es})[LANG]||en;
  const card=document.createElement('section');card.id='marsDateCard';card.setAttribute('aria-label',tr('Mars now','Ο Άρης τώρα','Mars maintenant','Marte ahora'));
  const style=document.createElement('style');style.textContent=`
   #marsDateCard{position:static;margin:0 0 18px;padding:16px;border:1px solid var(--border,#26335a);border-radius:16px;background:var(--panel,#121a31);font-family:inherit;color:var(--text,#e6ebf7)}
   #marsDateCard h3{margin:0 0 10px;font-size:15px;color:var(--accent,#5aa9ff)}
   #marsDateCard .marsDates{display:grid;grid-template-columns:1fr 1fr;gap:12px}
   #marsDateCard .marsDates span{display:block;font-size:13px}
   #marsDateCard .marsDates strong{display:block;font-size:28px;line-height:1.35;color:var(--hi,#ffd27a)}
   #marsDateCard .marsSeasons{display:flex;flex-wrap:wrap;gap:6px 20px;margin-top:8px;color:var(--accent,#5aa9ff)}
   #marsDateCard small{display:block;margin-top:8px;color:var(--muted,#9aa7c7);font-size:11px}
  `;document.head.appendChild(style);
  card.innerHTML='<h3></h3><div class="marsDates"><div><span></span><strong id="marsSol"></strong></div><div><span></span><strong id="marsYear"></strong></div></div><div class="marsSeasons"><span id="marsNorth"></span><span id="marsSouth"></span></div><small></small>';
  card.querySelector('h3').textContent=card.getAttribute('aria-label');
  const labels=card.querySelectorAll('.marsDates span');labels[0].textContent=tr('Martian day · Sol','Αρειανή ημέρα · Sol','Jour martien · Sol','Día marciano · Sol');labels[1].textContent=tr('Martian year','Αρειανό έτος','Année martienne','Año marciano');
  const names={Spring:tr('Spring','Άνοιξη','Printemps','Primavera'),Summer:tr('Summer','Καλοκαίρι','Été','Verano'),Autumn:tr('Autumn','Φθινόπωρο','Automne','Otoño'),Winter:tr('Winter','Χειμώνας','Hiver','Invierno')};
  function update(){
   if(document.hidden)return;
   let d={};try{d=JSON.parse(LocalExport.martianDate());}catch(_){}
   document.getElementById('marsSol').textContent=d.sol??'—';document.getElementById('marsYear').textContent=d.year??'—';
   document.getElementById('marsNorth').textContent=tr('North','Βορράς','Nord','Norte')+' · '+(names[d.north]||'—');document.getElementById('marsSouth').textContent=tr('South','Νότος','Sud','Sur')+' · '+(names[d.south]||'—');
   card.querySelector('small').textContent=d.year?tr('Sol 1 starts at northern spring equinox.','Το Sol 1 αρχίζει στην εαρινή ισημερία του βορρά.','Le sol 1 commence à l’équinoxe de printemps boréal.','El sol 1 comienza en el equinoccio de primavera boreal.'):tr('Date outside calendar coverage','Η ημερομηνία είναι εκτός κάλυψης','Date hors couverture du calendrier','Fecha fuera de la cobertura del calendario');
  }
  panel.prepend(card);update();setInterval(update,10000);document.addEventListener('visibilitychange',update);
 });
})();
