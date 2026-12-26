(function(){
  const root=document.documentElement;
  let selected='auto';
  try{let value=localStorage.getItem('calcfield-theme');if(['light','dark','auto'].includes(value))selected=value;}catch{}
  const media=window.matchMedia('(prefers-color-scheme: dark)');
  function resolved(){return selected==='auto'?(media.matches?'dark':'light'):selected}
  function apply(){root.dataset.theme=resolved();const btn=document.getElementById('theme-toggle');if(btn){btn.setAttribute('aria-label',resolved()==='dark'?'Switch to light theme':'Switch to dark theme');btn.setAttribute('aria-pressed',String(resolved()==='dark'));btn.querySelector('span').textContent=resolved()==='dark'?'☀':'☾'}}
  apply();
  document.addEventListener('DOMContentLoaded',()=>{const btn=document.getElementById('theme-toggle');if(btn)btn.addEventListener('click',()=>{selected=resolved()==='dark'?'light':'dark';try{localStorage.setItem('calcfield-theme',selected)}catch{}apply()});apply()});
  if(media.addEventListener)media.addEventListener('change',()=>{if(selected==='auto')apply()});
})();
