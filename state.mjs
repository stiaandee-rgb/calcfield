// All persisted data lives in the browser. No user identifiers or server calls.
export const FAVORITES='calcfield-favorites-v1', HISTORY='calcfield-history-v1';
const LIMIT=30;
export function sanitizeValues(tool,source){
 if(!source||typeof source!=='object')return null;
 const values={};
 for(const f of tool.fields){
  const raw=source[f.key]; if(raw===undefined||raw===null||typeof raw==='object')return null;
  const str=String(raw);
  if(f.type==='select'){if(!f.options.includes(str))return null;values[f.key]=str;}
  else if(f.type==='number'){
   if(str.length>80||str.trim()===''||!/^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?$/.test(str))return null;
   const n=Number(str);
   if(!Number.isFinite(n)||n<f.min||(f.max!==undefined&&n>f.max)||f.step==='1'&&!Number.isInteger(n))return null;
   values[f.key]=n;
  } else if(f.type==='date'){
   if(!/^\d{4}-\d{2}-\d{2}$/.test(str))return null;
   const d=new Date(str+'T00:00:00Z');
   if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==str)return null;
   values[f.key]=str;
  } else return null;
 }
 return values;
}
export function makeFragment(tool,values){
 const clean=sanitizeValues(tool,values);if(!clean)return '';
 const p=new URLSearchParams({cf:'1'});
 for(const f of tool.fields)p.set('v.'+f.key,String(clean[f.key]));
 return '#'+p.toString();
}
export function parseFragment(tool,fragment){
 if(typeof fragment!=='string'||fragment.length>4096)return null;
 const p=new URLSearchParams(fragment.replace(/^#/,''));if(p.get('cf')!=='1')return null;
 const values={};for(const f of tool.fields){if(p.getAll('v.'+f.key).length!==1)return null;values[f.key]=p.get('v.'+f.key)}
 return sanitizeValues(tool,values);
}
export function getFavorites(storage,tools){
 try{const data=JSON.parse(storage.getItem(FAVORITES)||'[]');if(!Array.isArray(data))return [];const ids=new Set(tools.map(t=>t.id));return [...new Set(data.filter(id=>typeof id==='string'&&ids.has(id)))];}catch{return []}
}
export function saveFavorites(storage,ids){
 try{storage.setItem(FAVORITES,JSON.stringify(ids));return true}catch{return false}
}
export function getHistory(storage,tools){
 try{
  const rows=JSON.parse(storage.getItem(HISTORY)||'[]');if(!Array.isArray(rows))return [];
  const out=[];for(const row of rows.slice(0,LIMIT)){
   const t=tools.find(t=>t.id===row?.tool);
   if(!t||typeof row.id!=='string'||row.id.length>100||typeof row.date!=='number'||!Number.isFinite(row.date)||Math.abs(row.date)>8.64e15)continue;
   const values=sanitizeValues(t,row.values);if(!values)continue;
   let r;try{r=t.calculate(values)}catch{continue}
   if(!['number','string'].includes(typeof r.value)||typeof r.value==='number'&&!Number.isFinite(r.value)||r.extra?.some(x=>!Number.isFinite(x[1])))continue;
   out.push({id:row.id,tool:t.id,values,date:row.date});
  }
  return out;
 }catch{return []}
}
export function saveHistory(storage,rows){try{storage.setItem(HISTORY,JSON.stringify(rows.slice(0,LIMIT)));return true}catch{return false}}
export function recordHistory(storage,tools,tool,values,date=Date.now()){
 const clean=sanitizeValues(tool,values);if(!clean)return false;
 const fragment=makeFragment(tool,clean),prior=getHistory(storage,tools).filter(r=>r.tool!==tool.id||makeFragment(tool,r.values)!==fragment);
 const id=String(date)+'-'+Math.random().toString(36).slice(2,10);
 return saveHistory(storage,[{id,tool:tool.id,date,values:clean},...prior]);
}
export const format=(v,d=2)=>typeof v==='number'?new Intl.NumberFormat('en-US',{maximumFractionDigits:d}).format(v):String(v);
export function safeStorage(){try{return globalThis.localStorage}catch{return null}}
