/* Local language extension. The original source asset is preserved unchanged. */
window.jupiterPrepareLanguage=()=>{
 const node=document.getElementById('i18n'),messages=JSON.parse(node.textContent);
 messages.el=window.jupiterGreek;node.textContent=JSON.stringify(messages); const mn=document.getElementById('mi18n'),mm=JSON.parse(mn.textContent);mm.el=window.marsGreek;mn.textContent=JSON.stringify(mm);
};
window.jupiterText=text=>typeof LANG!=='undefined'&&LANG==='el'?(window.jupiterGreekText[text]||text):text;
