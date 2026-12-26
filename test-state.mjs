import assert from 'node:assert/strict';
import {tools} from '../assets/catalog.mjs';
import {makeFragment,parseFragment,getFavorites,saveFavorites,getHistory,saveHistory,recordHistory,FAVORITES,HISTORY,sanitizeValues} from '../assets/state.mjs';
import {chartFields,scenarios} from '../assets/visuals.mjs';
const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
const tool=id=>tools.find(t=>t.id===id);
const defaults=t=>Object.fromEntries(t.fields.map(f=>[f.key,f.initial]));
for(const t of tools){let v=defaults(t),link=makeFragment(t,v);assert.ok(link.startsWith('#cf=1&'),t.id);assert.deepEqual(parseFragment(t,link),v,t.id);assert.equal(parseFragment(t,link+'&v.'+t.fields[0].key+'=1'),null,t.id+' duplicate');}
const g=tool('gravel'),value=defaults(g),fragment=makeFragment(g,value);
const url=new URL('https://example.invalid/tools/gravel/');url.hash=fragment;assert.deepEqual(parseFragment(g,url.hash),value);assert.equal(url.search,'');
assert.equal(parseFragment(g,'#cf=1&v.area=1'),null);
assert.equal(parseFragment(g,fragment.replace('v.area=25','v.area=-5')),null);
assert.equal(parseFragment(g,fragment.replace('v.area=25','v.area=NaN')),null);
assert.equal(parseFragment(g,fragment.replace('v.system=Metric','v.system=evil')),null);
assert.equal(parseFragment(g,'#'+'x'.repeat(5000)),null);
const dates=tool('date-difference');assert.equal(sanitizeValues(dates,{...defaults(dates),start:'2026-02-31'}),null);
assert.equal(getFavorites(storage,tools).length,0);
assert.ok(saveFavorites(storage,['gravel','gravel','not-known','sand']));
assert.deepEqual(getFavorites(storage,tools),['gravel','sand']);
storage.setItem(FAVORITES,'not json');assert.deepEqual(getFavorites(storage,tools),[]);
assert.ok(recordHistory(storage,tools,g,value,1));
assert.ok(recordHistory(storage,tools,g,value,2));assert.equal(getHistory(storage,tools).length,1);assert.equal(getHistory(storage,tools)[0].date,2);
for(let i=1;i<=35;i++)assert.ok(recordHistory(storage,tools,g,{...value,area:i},i+10));
assert.equal(getHistory(storage,tools).length,30);assert.equal(getHistory(storage,tools)[0].values.area,35);
assert.ok(saveHistory(storage,[]));assert.deepEqual(getHistory(storage,tools),[]);
storage.setItem(HISTORY,JSON.stringify([{id:'bad',tool:'gravel',date:42,values:{area:-1}}]));assert.deepEqual(getHistory(storage,tools),[]);
const blocked={getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}};
assert.deepEqual(getFavorites(blocked,tools),[]);assert.equal(saveFavorites(blocked,[]),false);assert.equal(recordHistory(blocked,tools,g,value),false);
let chartCount=0;
for(const t of tools){const values=defaults(t),chart=scenarios(t,values);if(!chartFields[t.id]){assert.equal(chart,null);continue}
 assert.ok(chart,t.id+' default chart');chartCount++;
 assert.ok(chart.rows.some(r=>r.current),t.id+' current row');
 for(const r of chart.rows){assert.equal(t.calculate({...values,[chart.key]:r.x}).value,r.y,t.id);assert.ok(r.width>=0&&r.width<=100.000001&&r.start>=0&&r.start<=100.000001&&Number.isFinite(r.zero),t.id+' graph geometry');}
}
const neg=scenarios(tool('percentage-change'),{old:100,next:80});assert.ok(neg.rows.some(r=>r.y<0));assert.ok(neg.rows.some(r=>r.y>0));
console.log('60 share round trips; invalid/duplicate values, history limits/deduplication, favorites, blocked storage, '+chartCount+' scenario charts verified.');
