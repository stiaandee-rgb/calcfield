import {tools,runningDistances,runningToolIds,runningSummary} from './catalog.mjs';
import {format,safeStorage,getFavorites,saveFavorites,recordHistory,makeFragment,parseFragment,sanitizeValues} from './state.mjs';
import {renderScenarios} from './visuals.mjs';
const $=s=>document.querySelector(s),root=$('[data-tool]');
const t=tools.find(x=>x.id===root.dataset.tool),embedded=root.dataset.embed==='true';
const form=$('#calc-form'),result=$('#result'),unit=$('#result-unit'),error=$('#error'),extra=$('#extra'),copy=$('#copy'),status=$('#copy-status'),mobile=$('#mobile-value');
const share=$('#share'),print=$('#print-result'),favorite=$('#favorite'),shareBox=$('#share-box'),shareInput=$('#share-url'),fullLink=$('#full-tool');
const storage=embedded?null:safeStorage();
let latest='',latestValues=null;
const race=runningToolIds.includes(t.id),racePreset=$('#race-distance'),raceSection=$('#race-splits'),raceInterval=$('#race-interval');
const raceClock=seconds=>{const n=Math.round(seconds);return Math.floor(n/3600)+':'+String(Math.floor(n%3600/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')};
const racePace=seconds=>{const n=Math.round(seconds);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')};
const raceLabel=(km,step)=>km<1?format(km*1000,2)+' m':step===1.609344?format(km/1.609344,4)+' mi':format(km,4)+' km';
function renderRace(values){
 if(!race)return;
 if(racePreset){const match=runningDistances.find(([,km])=>Math.abs(km-values.distance)<1e-8);racePreset.value=match?String(match[1]):''}
 const data=runningSummary(t.id,values,Number(raceInterval?.value)||0);
 const metrics=[['Pace / km',racePace(data.perKm)],['Pace / mile',racePace(data.perMile)],['Average speed',format(data.speed,2)+' km/h'],['Finish time',raceClock(data.seconds)]];
 if(!raceSection)return;
 raceSection.hidden=false;
 const stats=$('#race-stats'),rows=$('#race-rows'),note=$('#race-split-note');
 stats.replaceChildren();rows.replaceChildren();
 for(const [label,value] of metrics){const box=document.createElement('div'),l=document.createElement('span'),v=document.createElement('strong');l.textContent=label;v.textContent=value;box.append(l,v);stats.append(box)}
 for(const [i,r] of data.rows.entries()){const tr=document.createElement('tr'),label=document.createElement('th'),v=document.createElement('td');label.setAttribute('scope','row');label.textContent=raceLabel(r.km,data.step)+(i===data.rows.length-1?' · Finish':'');v.textContent=raceClock(r.seconds);tr.append(label,v);rows.append(tr)}
 note.hidden=!data.truncated;note.textContent='First 200 splits and the exact finish are shown. Choose a larger interval for the entire race.';
 latest+='\n'+metrics.map(([a,b])=>a+': '+b).join('\n');
}
if(racePreset)racePreset.addEventListener('change',()=>{if(racePreset.value){form.elements.distance.value=racePreset.value;calc()}else form.elements.distance.focus()});
if(raceInterval)raceInterval.addEventListener('change',()=>calc());
function isUsed(key){
 if(t.id==='time-duration'){
  const convert=form.elements.mode.value==='Convert hours and minutes';
  if(['startH','startM','endH','endM','break'].includes(key))return !convert;
  if(['hours','mins'].includes(key))return convert;
 }
 if(t.id==='aquarium-volume'&&key==='w')return form.elements.shape.value==='Rectangle';
 if(t.id==='volume'){
  if(key==='b')return form.elements.shape.value==='Rectangular prism';
  if(key==='h')return form.elements.shape.value!=='Sphere';
 }
 return true;
}
function setAvailable(valid){
 for(const b of [copy,share,print])if(b)b.disabled=!valid;
}
function updatePrint(values){
 const box=$('#print-inputs');if(!box)return;box.replaceChildren();
 for(const f of t.fields){if(!isUsed(f.key))continue;const line=document.createElement('div'),label=document.createElement('dt'),val=document.createElement('dd');label.textContent=f.label;val.textContent=String(values[f.key])+(f.unit?' '+f.unit:'');line.append(label,val);box.append(line)}
}
function fullURL(values){
 const u=new URL('/tools/'+t.id+'/',location.origin);u.hash=makeFragment(t,values);return u.href;
}
function calc(){
 for(const f of t.fields){const el=form.elements[f.key];el.removeAttribute('aria-invalid');el.removeAttribute('aria-errormessage');const used=isUsed(f.key);el.disabled=!used;el.closest('.field').hidden=!used}
 if(shareBox)shareBox.hidden=true;
 try{
 const values={};
 for(const f of t.fields){const el=form.elements[f.key];if(el.disabled){values[f.key]=f.initial;continue}if(!el.validity.valid||!el.value){el.setAttribute('aria-invalid','true');el.setAttribute('aria-errormessage','error');throw Error('Enter a valid value for '+f.label.toLowerCase()+'.')}values[f.key]=f.type==='number'?Number(el.value):el.value}
 if(!sanitizeValues(t,values))throw Error('Enter valid values.');
 const out=t.calculate(values);
 if(typeof out.value==='number'&&!Number.isFinite(out.value))throw Error('The result is outside the supported range.');
 if(out.extra?.some(x=>!Number.isFinite(x[1])))throw Error('The result is outside the supported range.');
 result.textContent=format(out.value,out.digits);unit.textContent=out.unit||'';extra.replaceChildren();latest=result.textContent+(out.unit?' '+out.unit:'');if(mobile)mobile.textContent=latest;
 for(const [label,val,suffix] of out.extra||[]){const line=document.createElement('div'),l=document.createElement('span'),r=document.createElement('strong');line.className='extra-row';l.textContent=label;r.textContent=format(val,4)+(suffix?' '+suffix:'');line.append(l,r);extra.append(line);latest+='\n'+label+': '+r.textContent}
 latestValues=values;error.hidden=true;setAvailable(true);status.textContent='';
 if(fullLink)fullLink.href=fullURL(values);
 updatePrint(values);
 renderRace(values);
 renderScenarios($('#scenario-chart'),t,values,(key,x)=>{form.elements[key].value=String(x);calc();form.elements[key].focus()},format);
 return true;
 }catch(e){if(raceSection)raceSection.hidden=true;error.textContent=e.message;error.hidden=false;result.textContent='—';unit.textContent='';extra.replaceChildren();latest='';latestValues=null;if(mobile)mobile.textContent='—';setAvailable(false);status.textContent='';if(fullLink)fullLink.href='/tools/'+t.id+'/';const chart=$('#scenario-chart');if(chart){chart.hidden=true;chart.replaceChildren()}$('#print-inputs')?.replaceChildren();return false}
}
function restore(){
 const restored=parseFragment(t,location.hash);
 if(restored){for(const f of t.fields)form.elements[f.key].value=String(restored[f.key])}
 else if(location.hash.startsWith('#cf=')){status.textContent='Shared values were invalid. Defaults are shown.'}
 return !!restored;
}
form.addEventListener('submit',e=>{e.preventDefault();if(!calc()){const invalid=form.querySelector('[aria-invalid="true"]');(invalid||error).focus?.();return}
 if(!embedded){status.textContent=recordHistory(storage,tools,t,latestValues)?'Saved to history on this device.':'Result calculated. Local history unavailable.'}
 if(!embedded&&window.matchMedia('(max-width: 760px)').matches){$('#results').focus({preventScroll:true});$('#results').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}
});
const inputChanged=e=>{if(racePreset&&e?.target===racePreset)return;calc()};
form.addEventListener('input',inputChanged);form.addEventListener('change',inputChanged);
$('#reset').addEventListener('click',()=>{form.reset();calc();if(location.hash.startsWith('#cf=')){try{history.replaceState(null,'',location.pathname+location.search)}catch{}}});
copy.addEventListener('click',async()=>{const text=latest;try{await navigator.clipboard.writeText(text);status.textContent='Copied!'}catch{status.textContent='Copy unavailable. Select the result manually.'}});
if(share)share.addEventListener('click',async()=>{
 if(!latestValues)return;const url=fullURL(latestValues);shareInput.value=url;shareBox.hidden=false;
 try{await navigator.clipboard.writeText(url);status.textContent='Share link copied. Anyone with it can see these inputs.'}
 catch{shareInput.focus();shareInput.select();status.textContent='Select and copy the share link.'}
});
if(print)print.addEventListener('click',()=>{if(latestValues)window.print()});
if(favorite){
 const sync=()=>{const on=getFavorites(storage,tools).includes(t.id);favorite.setAttribute('aria-pressed',String(on));favorite.textContent=on?'★ Saved':'☆ Favorite';favorite.setAttribute('aria-label',on?'Remove from favorites':'Add to favorites')};
 sync();favorite.addEventListener('click',()=>{const ids=getFavorites(storage,tools),next=ids.includes(t.id)?ids.filter(id=>id!==t.id):[t.id,...ids];if(saveFavorites(storage,next)){sync();status.textContent=next.includes(t.id)?'Added to favorites.':'Removed from favorites.'}else status.textContent='Local storage unavailable.'});
 window.addEventListener('storage',sync);
}
const hadShare=location.hash.startsWith('#cf='),restored=restore();calc();
if(hadShare&&!restored)status.textContent='Shared values were invalid. Defaults are shown.';
window.addEventListener('hashchange',()=>{if(restore())calc()});
