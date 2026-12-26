import {tools} from './catalog.mjs';
const $=s=>document.querySelector(s),sel=$('#embed-tool'),height=$('#embed-height'),preview=$('#embed-preview'),code=$('#embed-code'),status=$('#embed-status');
const params=new URLSearchParams(location.search);if(tools.some(t=>t.id===params.get('tool')))sel.value=params.get('tool');
const esc=s=>s.replace(/[&"<>]/g,c=>({'&':'&amp;','"':'&quot;','<':'&lt;','>':'&gt;'}[c]));
function update(){
 const t=tools.find(t=>t.id===sel.value);if(!t)return;
 const h=Math.max(420,Math.min(1800,Number(height.value)||760));
 const url=new URL('/embed/'+t.id+'/',location.origin).href,full=new URL('/tools/'+t.id+'/',location.origin).href;
 if(preview.src!==url)preview.src=url;
 preview.title=t.title+' preview';preview.height=String(h);
 code.value='<iframe src="'+esc(url)+'" title="'+esc(t.title)+'" width="100%" height="'+h+'" loading="lazy" referrerpolicy="no-referrer" style="border:0;max-width:100%"></iframe>\n<a href="'+esc(full)+'">'+esc(t.title)+' by Calcfield</a>';
 status.textContent=location.protocol==='https:'?'':'Preview uses the current local address. Publish on HTTPS before copying the final snippet.';
}
sel.addEventListener('change',update);height.addEventListener('change',update);
$('#copy-embed').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(code.value);status.textContent='Embed code copied.'}catch{code.focus();code.select();status.textContent='Select and copy the code.'}});
update();
