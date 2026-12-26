import {tools} from './catalog.mjs';
import {safeStorage,getFavorites,saveFavorites,getHistory,saveHistory,makeFragment,format} from './state.mjs';
const $=s=>document.querySelector(s),storage=safeStorage();
const node=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const toolById=id=>tools.find(t=>t.id===id);
const feedback=$('#saved-status');
function row(t,detail,href,remove,label){
 const r=node('div','saved-row'),a=node('a','saved-link');a.href=href;
 a.append(node('strong','',t.title),node('small','',detail));const b=node('button','saved-remove','Remove');b.type='button';b.setAttribute('aria-label',label+' '+t.title);b.addEventListener('click',remove);r.append(a,b);return r;
}
function draw(){
 const fav=$('#favorite-list'),hist=$('#history-list'),ids=getFavorites(storage,tools),rows=getHistory(storage,tools);
 fav.replaceChildren();hist.replaceChildren();
 for(const id of ids){const t=toolById(id);fav.append(row(t,t.category,'tools/'+t.id+'/',()=>{if(saveFavorites(storage,getFavorites(storage,tools).filter(x=>x!==id))){draw();feedback.textContent='Favorite removed.';}else feedback.textContent='Local storage unavailable.'},'Remove favorite'))}
 for(const entry of rows){const t=toolById(entry.tool),out=t.calculate(entry.values),desc=format(out.value,out.digits)+(out.unit?' '+out.unit:'')+' · '+new Date(entry.date).toLocaleString();
 hist.append(row(t,desc,'tools/'+t.id+'/'+makeFragment(t,entry.values),()=>{if(saveHistory(storage,getHistory(storage,tools).filter(x=>x.id!==entry.id))){draw();feedback.textContent='Calculation removed.'}else feedback.textContent='Local storage unavailable.'},'Remove calculation'))}
 if(!ids.length)fav.append(node('p','empty-saved','No favorites yet. Open a calculator and select Favorite.'));
 if(!rows.length)hist.append(node('p','empty-saved','No history yet. Select Calculate on any tool to save its inputs and result.'));
 $('#clear-favorites').disabled=!ids.length;$('#clear-history').disabled=!rows.length;
}
$('#clear-favorites').addEventListener('click',()=>{if(saveFavorites(storage,[])){draw();feedback.textContent='Favorites cleared.'}else feedback.textContent='Local storage unavailable.'});
$('#clear-history').addEventListener('click',()=>{if(saveHistory(storage,[])){draw();feedback.textContent='History cleared.'}else feedback.textContent='Local storage unavailable.'});
window.addEventListener('storage',draw);draw();
