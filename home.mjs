const search=document.querySelector('#search'),cards=[...document.querySelectorAll('#catalog .tool-card')],buttons=[...document.querySelectorAll('.filter')];
let category=new URLSearchParams(location.search).get('category')||'all';
if(!buttons.some(b=>b.dataset.filter===category))category='all';
const queryBox=document.querySelector('#catalog-query'),queryLabel=document.querySelector('#query-label');
function update(){
 const query=search.value.toLowerCase().trim();let count=0;
 for(const card of cards){const match=(category==='all'||card.dataset.category===category)&&query.split(/\s+/).every(q=>card.dataset.search.includes(q));card.hidden=!match;if(match)count++}
 for(const b of buttons){const active=b.dataset.filter===category;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))}
 document.querySelector('#count').textContent=count+' '+(count===1?'tool':'tools');
 document.querySelector('#empty').hidden=count!==0;queryBox.hidden=!query;
 queryLabel.textContent=query?'Search: “'+search.value.trim()+'”':'';
}
function scrollCatalog(){document.querySelector('#calculators').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
for(const b of buttons)b.addEventListener('click',()=>{category=b.dataset.filter;update()});
for(const link of document.querySelectorAll('[data-select-category]'))link.addEventListener('click',e=>{e.preventDefault();category=link.dataset.selectCategory;search.value='';update();scrollCatalog()});
search.addEventListener('input',()=>{category='all';update()});
document.querySelector('#search-form').addEventListener('submit',e=>{e.preventDefault();category='all';update();scrollCatalog()});
document.querySelector('#clear-search').addEventListener('click',()=>{search.value='';update();search.focus()});
document.querySelector('#reset-filter').addEventListener('click',()=>{search.value='';category='all';update()});
const area=document.querySelector('#demo-area'),depth=document.querySelector('#demo-depth');
function demo(){const a=Number(area.value),d=Number(depth.value),valid=area.value!==''&&depth.value!==''&&a>=0&&d>=0&&Number.isFinite(a*d);document.querySelector('#demo-result').textContent=valid?new Intl.NumberFormat('en-US',{maximumFractionDigits:4}).format(a*d/100):'—';document.querySelector('#demo-formula').textContent=valid?area.value+' m² × '+depth.value+' cm':'Enter valid non-negative values.'}
area.addEventListener('input',demo);depth.addEventListener('input',demo);
update();demo();
