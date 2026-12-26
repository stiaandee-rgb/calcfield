// Sensitivity chart: actual formula recomputed for five discrete scenarios.
// Only calculators with a meaningful numeric comparison are included.
export const chartFields={
 percentage:'base','percentage-change':'next',discount:'off',ratio:'total',average:'n1','fraction-to-decimal':'a',
 paint:'area',flooring:'length',tiles:'area',concrete:'l',gravel:'area',wallpaper:'width',soil:'l','room-area':'l','box-volume':'l',
 'unit-price':'price','split-bill':'people','fuel-cost':'distance','recipe-scale':'target','length-converter':'v','weight-converter':'v','temperature-converter':'v','speed-converter':'v','watts-per-kg':'power','cycling-gear':'front',
 'square-footage':'l','cubic-yard':'l',mulch:'l','board-foot':'pieces',drywall:'l',paver:'l','deck-board':'w',fence:'length',asphalt:'l',sand:'l',brick:'l','pool-volume':'l','cubic-feet':'l','3d-printing-cost':'grams','aquarium-volume':'h','roof-pitch':'rise',roofing:'l',insulation:'l','electricity-cost':'hours',sod:'l','epoxy-resin':'l','dimensional-weight':'l','tire-size':'w2','board-and-batten':'wall','stair-geometry':'rise',volume:'a','ev-charging-cost':'rate','fuel-economy':'distance',carpet:'l','volume-converter':'v'
};
export function scenarios(tool,values){
 const key=chartFields[tool.id],field=tool.fields.find(f=>f.key===key);
 if(!field||typeof values[key]!=='number')return null;
 const current=values[key];let baseline;
 try{baseline=tool.calculate(values)}catch{return null}
 if(typeof baseline.value!=='number'||!Number.isFinite(baseline.value))return null;
 const interval=Math.abs(current)*.25||(field.step==='1'?1:1);
 let xs=[-2,-1,0,1,2].map(x=>current+x*interval).map(x=>Math.max(field.min,Math.min(field.max??Infinity,x))).filter(Number.isFinite).map(x=>field.step==='1'?Math.round(x):Number(x.toPrecision(10)));
 xs=[...new Set([...xs,current])].sort((a,b)=>a-b);
 const rows=[];
 for(const x of xs){try{const out=tool.calculate({...values,[key]:x});if(typeof out.value==='number'&&Number.isFinite(out.value)&&out.unit===baseline.unit)rows.push({x,y:out.value,current:x===current})}catch{}}
 if(rows.length<2)return null;
 const min=Math.min(0,...rows.map(r=>r.y)),max=Math.max(0,...rows.map(r=>r.y)),range=max-min;
 // Normalization handles very large finite outputs without overflow.
 const mag=Math.max(1,Math.abs(min),Math.abs(max)),low=min/mag,high=max/mag,span=high-low;
 return {key,field,unit:baseline.unit||'',digits:baseline.digits??2,rows:rows.map(r=>({...r,zero:span?(-low/span)*100:0,start:span?(Math.min(0,r.y)/mag-low)/span*100:0,width:span?Math.abs(r.y/mag)/span*100:0}))};
}
const ns='http://www.w3.org/2000/svg';
const node=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
export function renderScenarios(container,tool,values,select,format){
 if(!container)return;
 const chart=scenarios(tool,values);container.replaceChildren();container.hidden=!chart;if(!chart)return;
 const h=node('h2','','Compare scenarios'),p=node('p','scenario-intro','Change '+chart.field.label.toLowerCase()+' while keeping all other inputs fixed. Choose a row to use that value.');
 container.append(h,p);
 const rows=node('div','scenario-rows');
 for(const r of chart.rows){
  const b=node('button','scenario-row'+(r.current?' current':''));
  b.type='button';b.setAttribute('aria-pressed',String(r.current));b.setAttribute('aria-label',chart.field.label+': '+format(r.x,6)+(chart.field.unit?' '+chart.field.unit:'')+', result: '+format(r.y,chart.digits)+' '+chart.unit+(r.current?', current value':''));
  const left=node('span','scenario-x',format(r.x,6)+(chart.field.unit?' '+chart.field.unit:'')+(r.current?' · Current':''));
  const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 100 7');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');
  const rect=document.createElementNS(ns,'rect');rect.setAttribute('x',String(r.start));rect.setAttribute('y','1');rect.setAttribute('width',String(r.width));rect.setAttribute('height','5');rect.setAttribute('rx','1');rect.setAttribute('class','scenario-bar');
  const line=document.createElementNS(ns,'line');line.setAttribute('x1',String(r.zero));line.setAttribute('x2',String(r.zero));line.setAttribute('y1','0');line.setAttribute('y2','7');line.setAttribute('class','scenario-zero');svg.append(rect,line);
  b.append(left,svg,node('strong','scenario-y',format(r.y,chart.digits)+(chart.unit?' '+chart.unit:'')));b.addEventListener('click',()=>select(chart.key,r.x));rows.append(b);
 }
 container.append(rows);
}
