(function(){
 const $=id=>document.getElementById(id),api=globalThis.CalcfieldConfig,form=$('config-form'),status=$('config-status');
 const keys=Object.keys(api.defaults()),fields=()=>Object.fromEntries(keys.map(k=>[k,form.elements[k].type==='checkbox'?form.elements[k].checked:form.elements[k].value]));
 function assign(config){for(const k of keys){const el=form.elements[k];if(el.type==='checkbox')el.checked=config[k];else el.value=config[k]}}
 function refresh(){
  try{const c=api.validate(fields());$('analytics-status').textContent=c.analyticsEnabled?'Planlagt':'Av';$('analytics-detail').textContent=c.analyticsEnabled?'Aktiveres først ved nytt bygg':'Ingen beacon i denne konfigurasjonen';const a=$('sitemap-link');a.hidden=!c.siteUrl;if(c.siteUrl)a.href=c.siteUrl+'/sitemap.xml';else a.removeAttribute('href');return c}
  catch(e){$('analytics-status').textContent='Sjekk';$('analytics-detail').textContent='Konfigurasjon ikke gyldig ennå';$('sitemap-link').hidden=true;return null}
 }
 form.addEventListener('input',()=>{refresh();status.textContent=''});form.addEventListener('change',refresh);
 form.addEventListener('submit',e=>{e.preventDefault();try{
  const c=api.validate(fields());assign(c);const blob=new Blob([JSON.stringify(c,null,2)+'\n'],{type:'application/json'}),u=URL.createObjectURL(blob),link=document.createElement('a');link.href=u;link.download='site-config.json';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);status.textContent='Konfigurasjon generert. Ingen kontoer eller annonser er endret.';
 }catch(e){status.textContent=e.message}});
 $('reset-config').addEventListener('click',()=>{assign(api.defaults());refresh();status.textContent='Nullstilt lokalt. Eksisterende GitHub-fil er uendret.'});
 $('import-config').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>65536)throw Error('Konfigurasjonsfilen er for stor.');assign(api.validate(JSON.parse(await file.text())));refresh();status.textContent='Konfigurasjonsfil importert.'}catch(err){status.textContent=err.message}finally{e.target.value=''}});
 const fmt=new Intl.NumberFormat('nb-NO',{style:'currency',currency:'NOK',maximumFractionDigits:0});
 function revenue(){const v=$('views'),r=$('rpm');const valid=v.value!==''&&r.value!==''&&v.validity.valid&&r.validity.valid&&Number.isFinite(+v.value*+r.value);$('revenue').textContent=valid?fmt.format(+v.value*+r.value/1000):'—'}
 $('views').addEventListener('input',revenue);$('rpm').addEventListener('input',revenue);revenue();
 const checks=[...document.querySelectorAll('[data-task]')],key='calcfield-owner-check-v1';
 try{const saved=JSON.parse(localStorage.getItem(key)||'{}');for(const box of checks)box.checked=saved[box.dataset.task]===true}catch{}
 function progress(save=false){const done=checks.filter(c=>c.checked).length;$('progress').value=done;$('check-progress').textContent=done+' / '+checks.length;if(save)try{localStorage.setItem(key,JSON.stringify(Object.fromEntries(checks.map(c=>[c.dataset.task,c.checked]))));$('check-status').textContent='Sjekklisten er lagret i denne nettleseren.'}catch{$('check-status').textContent='Nettleseren tillater ikke lokal lagring. Sjekklisten varer bare i denne økten.'}}
 for(const c of checks)c.addEventListener('change',()=>progress(true));progress();assign(api.defaults());refresh();
})();
